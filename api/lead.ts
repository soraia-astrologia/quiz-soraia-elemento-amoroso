/**
 * POST  /api/lead  → cria o lead. Resposta: { id }
 * PATCH /api/lead  → atualiza pelo id (nascimento, clique no Direct, compartilhamento).
 *
 * A chave service role do Supabase só existe aqui, no servidor.
 */
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { calculateElement, getMainPain } from '../src/lib/scoring';
import { clientIp, rateLimit } from './_lib/rateLimit';
import { consentTimestamp, createSchema, patchSchema } from './_lib/schema';

let client: SupabaseClient | null = null;
function db(): SupabaseClient {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY não configuradas');
  client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

function parseBody(req: VercelRequest): unknown {
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  return req.body ?? null;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST' && req.method !== 'PATCH') {
    res.setHeader('Allow', 'POST, PATCH');
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  const limit = rateLimit(clientIp(req.headers));
  if (!limit.ok) {
    res.setHeader('Retry-After', String(limit.retryAfter));
    return res.status(429).json({ error: 'too_many_requests' });
  }

  const body = parseBody(req);
  if (JSON.stringify(body ?? '').length > 10_000) return res.status(413).json({ error: 'payload_too_large' });

  try {
    if (req.method === 'POST') {
      const parsed = createSchema.safeParse(body);
      if (!parsed.success) return res.status(400).json({ error: 'invalid', issues: parsed.error.issues.map((i) => i.message) });
      const d = parsed.data;

      // Nunca confiar no resultado vindo do navegador: recalcula aqui.
      const { element, scores } = calculateElement(d.answers);

      const row = {
        id: d.id,
        first_name: d.firstName,
        instagram_handle: d.instagram,
        email: d.email,
        element,
        scores,
        answers: d.answers,
        main_pain: getMainPain(d.answers),
        is_adult: true,
        consent_privacy_at: consentTimestamp(d.consentPrivacyAt),
        consent_privacy_version: d.consentPrivacyVersion,
        consent_marketing: d.consentMarketing,
        utm_source: d.utm_source,
        utm_medium: d.utm_medium,
        utm_campaign: d.utm_campaign,
        utm_content: d.utm_content,
        utm_term: d.utm_term,
        kw: d.kw,
        user_agent: String(req.headers['user-agent'] ?? '').slice(0, 500),
      };

      // id gerado no navegador: reenvio (nova tentativa) não duplica.
      const { error } = await db().from('leads').upsert(row, { onConflict: 'id', ignoreDuplicates: true });
      if (error) throw error;
      return res.status(201).json({ id: d.id });
    }

    // PATCH
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) return res.status(400).json({ error: 'invalid', issues: parsed.error.issues.map((i) => i.message) });
    const d = parsed.data;
    const now = new Date().toISOString();
    const supa = db();

    const fields: Record<string, unknown> = {};
    if (d.birthDate !== undefined) fields.birth_date = d.birthDate;
    if (d.birthTime !== undefined) fields.birth_time = d.birthTime;
    if (d.birthTimeUnknown !== undefined) fields.birth_time_unknown = d.birthTimeUnknown;
    if (d.birthCity !== undefined) fields.birth_city = d.birthCity || null;
    if (d.birthTimeUnknown === true) fields.birth_time = null;

    if (Object.keys(fields).length) {
      const { data, error } = await supa.from('leads').update({ ...fields, updated_at: now }).eq('id', d.id).select('id');
      if (error) throw error;
      if (!data?.length) return res.status(404).json({ error: 'not_found' });
    }
    // Só o PRIMEIRO clique/compartilhamento é gravado.
    if (d.clickedDirect) {
      const { error } = await supa
        .from('leads')
        .update({ clicked_direct_at: now, updated_at: now })
        .eq('id', d.id)
        .is('clicked_direct_at', null);
      if (error) throw error;
    }
    if (d.sharedResult) {
      const { error } = await supa
        .from('leads')
        .update({ shared_result_at: now, updated_at: now })
        .eq('id', d.id)
        .is('shared_result_at', null);
      if (error) throw error;
    }
    return res.status(200).json({ id: d.id });
  } catch (err) {
    console.error('[api/lead]', err);
    return res.status(500).json({ error: 'server_error' });
  }
}
