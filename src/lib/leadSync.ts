/**
 * Envia o lead para /api/lead sem nunca travar a pessoa.
 *
 * - Tudo fica numa fila no sessionStorage, então um recarregamento não perde nada.
 * - O id do lead é gerado no navegador: reenviar o POST não duplica a linha
 *   (o servidor ignora id repetido).
 * - Falhou? Tenta de novo em segundo plano (2s, 5s, 10s, 30s, 60s...) e quando
 *   a conexão volta.
 */
import type { CreateLeadBody, PatchLeadFields } from './leadTypes';

const KEY = 'quiz-sync-v1';
const ENDPOINT = '/api/lead';
const DELAYS = [2000, 5000, 10000, 30000, 60000];

interface SyncState {
  id: string | null;
  created: boolean;
  create: CreateLeadBody | null;
  patch: PatchLeadFields | null;
}

const empty = (): SyncState => ({ id: null, created: false, create: null, patch: null });

function load(): SyncState {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? { ...empty(), ...JSON.parse(raw) } : empty();
  } catch {
    return empty();
  }
}

function save(s: SyncState) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* modo privado sem storage: segue só em memória */
  }
}

let flushing = false;
let again = false;
let attempt = 0;
let timer: ReturnType<typeof setTimeout> | undefined;

class PermanentError extends Error {}

async function send(method: 'POST' | 'PATCH', body: unknown, keepalive: boolean) {
  const res = await fetch(ENDPOINT, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    keepalive,
  });
  if (res.ok) return;
  // Dados recusados pela validação: não adianta tentar de novo.
  if (res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429) {
    throw new PermanentError(`HTTP ${res.status}`);
  }
  throw new Error(`HTTP ${res.status}`);
}

function scheduleRetry() {
  clearTimeout(timer);
  const delay = DELAYS[Math.min(attempt, DELAYS.length - 1)];
  attempt += 1;
  timer = setTimeout(() => void flush(), delay);
}

export async function flush(keepalive = false): Promise<void> {
  if (flushing) {
    again = true;
    return;
  }
  flushing = true;
  try {
    let s = load();
    if (s.create && !s.created) {
      try {
        await send('POST', s.create, keepalive);
        s = load();
        s.created = true;
        s.create = null;
        save(s);
      } catch (e) {
        if (e instanceof PermanentError) {
          console.warn('[lead] criação recusada pelo servidor', e.message);
          s = load();
          s.create = null;
          s.patch = null;
          save(s);
          return;
        }
        throw e;
      }
    }
    s = load();
    if (s.created && s.id && s.patch) {
      const sent = JSON.stringify(s.patch);
      try {
        await send('PATCH', { id: s.id, ...s.patch }, keepalive);
      } catch (e) {
        if (!(e instanceof PermanentError)) throw e;
        console.warn('[lead] atualização recusada pelo servidor', (e as Error).message);
      }
      s = load();
      // Só limpa se nada novo entrou na fila enquanto enviávamos.
      if (JSON.stringify(s.patch) === sent) {
        s.patch = null;
        save(s);
      }
    }
    attempt = 0;
  } catch {
    scheduleRetry();
  } finally {
    flushing = false;
    if (again) {
      again = false;
      void flush(keepalive);
    }
  }
}

/** Enfileira a criação do lead e tenta enviar já. */
export function createLead(body: CreateLeadBody) {
  const s = load();
  if (s.id === body.id && s.created) return;
  save({ ...s, id: body.id, created: false, create: body });
  void flush();
}

/** Enfileira uma atualização (somando com as pendentes) e tenta enviar já. */
export function patchLead(fields: PatchLeadFields, opts: { keepalive?: boolean } = {}) {
  const s = load();
  if (!s.id) return;
  s.patch = { ...(s.patch ?? {}), ...fields };
  save(s);
  void flush(opts.keepalive);
}

export function resetLeadSync() {
  clearTimeout(timer);
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

/** Retoma envios pendentes ao abrir a página e quando a conexão volta. */
export function startLeadSync() {
  const s = load();
  if ((s.create && !s.created) || s.patch) void flush();
  window.addEventListener('online', () => void flush());
}
