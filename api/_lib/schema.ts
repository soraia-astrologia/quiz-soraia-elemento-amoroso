import { z } from 'zod';
import { QUESTIONS } from '../../src/content/quiz';
import {
  EMAIL_RE,
  HANDLE_RE,
  isAdultBirth,
  LIMITS,
  normalizeEmail,
  normalizeFirstName,
  normalizeHandle,
  parseIsoDate,
  TIME_RE,
} from '../../src/lib/validation';

const optText = z
  .string()
  .trim()
  .max(200)
  .nullish()
  .transform((v) => (v ? v : null));

/** Respostas: só IDs de pergunta e opção que existem no quiz. */
const answersSchema = z
  .record(z.string(), z.string())
  .refine(
    (a) =>
      QUESTIONS.every((q) => (q.options as { id: string }[]).some((o) => o.id === a[q.id])) &&
      Object.keys(a).every((k) => QUESTIONS.some((q) => q.id === k)),
    { message: 'respostas inválidas ou incompletas' },
  );

export const createSchema = z.object({
  id: z.string().uuid(),
  firstName: z
    .string()
    .transform(normalizeFirstName)
    .refine((v) => v.length >= 1 && v.length <= LIMITS.firstName && /\p{L}/u.test(v), 'nome inválido'),
  instagram: z
    .string()
    .max(100)
    .transform(normalizeHandle)
    .refine((v) => HANDLE_RE.test(v), '@ inválido'),
  email: z
    .string()
    .max(LIMITS.email)
    .transform(normalizeEmail)
    .refine((v) => EMAIL_RE.test(v), 'e-mail inválido'),
  isAdult: z.literal(true, { message: 'é preciso ter 18 anos ou mais' }),
  consentPrivacy: z.literal(true, { message: 'é preciso aceitar o Aviso de Privacidade' }),
  consentPrivacyVersion: z.string().trim().min(1).max(40),
  consentPrivacyAt: z.string().datetime().optional(),
  consentMarketing: z.boolean().default(false),
  answers: answersSchema,
  utm_source: optText,
  utm_medium: optText,
  utm_campaign: optText,
  utm_content: optText,
  utm_term: optText,
  kw: optText.transform((v) => (v ? v.toUpperCase().slice(0, 50) : null)),
});

export const patchSchema = z
  .object({
    id: z.string().uuid(),
    birthDate: z
      .string()
      .nullish()
      .refine((v) => v == null || (parseIsoDate(v) !== null && new Date(`${v}T00:00:00Z`) <= new Date()), 'data inválida')
      .refine((v) => v == null || isAdultBirth(v), 'menor de 18 anos'),
    birthTime: z
      .string()
      .nullish()
      .refine((v) => v == null || TIME_RE.test(v), 'hora inválida'),
    birthTimeUnknown: z.boolean().optional(),
    birthCity: z.string().trim().max(LIMITS.city).nullish(),
    clickedDirect: z.literal(true).optional(),
    sharedResult: z.literal(true).optional(),
  })
  .strict();

export type CreateInput = z.infer<typeof createSchema>;
export type PatchInput = z.infer<typeof patchSchema>;

/**
 * Aceita o horário de consentimento enviado pelo navegador só se for plausível
 * (até 7 dias atrás, por causa das novas tentativas). Senão, usa a hora do servidor.
 */
export function consentTimestamp(clientIso: string | undefined, now = new Date()): string {
  if (clientIso) {
    const t = Date.parse(clientIso);
    if (!Number.isNaN(t) && t <= now.getTime() + 5 * 60_000 && t >= now.getTime() - 7 * 86_400_000) {
      return new Date(t).toISOString();
    }
  }
  return now.toISOString();
}
