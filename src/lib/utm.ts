export interface Attribution {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
  kw: string | null;
}

const KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'kw'] as const;

/** Lê UTMs e ?kw= da URL. kw é guardado em MAIÚSCULAS (PADRAO, AGUA...). */
export function readAttribution(search: string): Attribution {
  const p = new URLSearchParams(search);
  const out = {} as Attribution;
  for (const k of KEYS) {
    const v = p.get(k)?.trim().slice(0, 200) || null;
    out[k] = k === 'kw' && v ? v.toUpperCase() : v;
  }
  return out;
}

export const hasAttribution = (a: Attribution) => KEYS.some((k) => a[k]);
