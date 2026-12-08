/**
 * Rate limit simples em memória (janela deslizante por IP).
 *
 * Em serverless cada instância tem a própria memória, então o limite é
 * "por instância". Para o volume deste quiz é suficiente para barrar
 * spam óbvio; se precisar de limite global, troque por Upstash/Redis.
 */
const WINDOW_MS = 60_000;
const hits = new Map<string, number[]>();

export function rateLimit(key: string, max = 10, now = Date.now()): { ok: boolean; retryAfter: number } {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= max) {
    hits.set(key, recent);
    return { ok: false, retryAfter: Math.ceil((WINDOW_MS - (now - recent[0])) / 1000) };
  }
  recent.push(now);
  hits.set(key, recent);
  // Limpeza ocasional para não crescer sem limite.
  if (hits.size > 5000) {
    for (const [k, ts] of hits) if (!ts.some((t) => now - t < WINDOW_MS)) hits.delete(k);
  }
  return { ok: true, retryAfter: 0 };
}

export function clientIp(headers: Record<string, string | string[] | undefined>): string {
  const pick = (h: string | string[] | undefined) => (Array.isArray(h) ? h[0] : h);
  const fwd = pick(headers['x-forwarded-for']);
  return (fwd?.split(',')[0] || pick(headers['x-real-ip']) || 'unknown').trim();
}
