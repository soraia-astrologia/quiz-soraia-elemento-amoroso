import type { Attribution } from './utm';

/** Corpo do POST /api/lead. O servidor recalcula elemento e pontos a partir de `answers`. */
export interface CreateLeadBody extends Attribution {
  id: string;
  firstName: string;
  instagram: string;
  email: string;
  isAdult: true;
  consentPrivacy: true;
  consentPrivacyVersion: string;
  consentPrivacyAt: string;
  consentMarketing: boolean;
  answers: Record<string, string>;
}

/** Campos aceitos no PATCH /api/lead (todos opcionais, exceto o id). */
export interface PatchLeadFields {
  birthDate?: string | null; // AAAA-MM-DD
  birthTime?: string | null; // HH:MM
  birthTimeUnknown?: boolean;
  birthCity?: string | null;
  clickedDirect?: true;
  sharedResult?: true;
}

export interface PatchLeadBody extends PatchLeadFields {
  id: string;
}
