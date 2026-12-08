/**
 * Validações compartilhadas entre o navegador e a função /api/lead.
 * Sem dependências: o servidor importa este arquivo também.
 */

export const HANDLE_RE = /^[a-zA-Z0-9._]{1,30}$/;
// Formato simples e tolerante: algo@algo.dominio, sem espaços.
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const LIMITS = { firstName: 40, email: 254, city: 120 } as const;

/** Tira "@", espaços e o prefixo de URL do Instagram, se a pessoa colar o link do perfil. */
export function normalizeHandle(raw: string): string {
  let h = raw.trim();
  h = h.replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '');
  h = h.replace(/[/?#].*$/, '');
  h = h.replace(/^@+/, '');
  return h.toLowerCase();
}

export const isValidHandle = (raw: string) => HANDLE_RE.test(normalizeHandle(raw));

export const normalizeEmail = (raw: string) => raw.trim().toLowerCase();
export const isValidEmail = (raw: string) => {
  const e = normalizeEmail(raw);
  return e.length <= LIMITS.email && EMAIL_RE.test(e);
};

export const normalizeFirstName = (raw: string) => raw.trim().replace(/\s+/g, ' ').slice(0, LIMITS.firstName);
export const isValidFirstName = (raw: string) => {
  const n = raw.trim();
  return n.length >= 1 && n.length <= LIMITS.firstName && /\p{L}/u.test(n);
};

/** "DD/MM/AAAA" → "AAAA-MM-DD", ou null se a data não existir. */
export function parseBrDate(raw: string): string | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(raw.trim());
  if (!m) return null;
  return isoDateIfValid(Number(m[3]), Number(m[2]), Number(m[1]));
}

/** Valida "AAAA-MM-DD" (formato gravado no banco). */
export function parseIsoDate(raw: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (!m) return null;
  return isoDateIfValid(Number(m[1]), Number(m[2]), Number(m[3]));
}

function isoDateIfValid(y: number, mo: number, d: number): string | null {
  if (y < 1900 || mo < 1 || mo > 12 || d < 1) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return `${String(y).padStart(4, '0')}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/** Idade completa em anos numa data de referência. */
export function ageOn(isoBirth: string, today: Date = new Date()): number {
  const [y, m, d] = isoBirth.split('-').map(Number);
  let age = today.getFullYear() - y;
  const beforeBirthday = today.getMonth() + 1 < m || (today.getMonth() + 1 === m && today.getDate() < d);
  if (beforeBirthday) age -= 1;
  return age;
}

export const isAdultBirth = (isoBirth: string, today?: Date) => ageOn(isoBirth, today) >= 18;

/** Máscara DD/MM/AAAA enquanto a pessoa digita. */
export function maskDate(raw: string): string {
  const d = raw.replace(/\D/g, '').slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

/** Máscara HH:MM enquanto a pessoa digita. */
export function maskTime(raw: string): string {
  const d = raw.replace(/\D/g, '').slice(0, 4);
  if (d.length <= 2) return d;
  return `${d.slice(0, 2)}:${d.slice(2)}`;
}
