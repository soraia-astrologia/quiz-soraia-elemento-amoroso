import { describe, expect, it } from 'vitest';
import { consentTimestamp, createSchema, patchSchema } from './schema';
import { rateLimit } from './rateLimit';

const answers = {
  q1: 'q1_agua', q2: 'q2_agua', q3: 'q3_fogo', q4: 'q4_ar', q5: 'q5_terra', q6: 'q6_agua', q7: 'q7_agua', q8: 'q8_padrao_repetido',
};
const valid = {
  id: '6f1c2d4e-8a9b-4c3d-9e2f-1a2b3c4d5e6f',
  firstName: '  Camila ',
  instagram: '@Camila.Souza',
  email: ' Camila@Email.com ',
  isAdult: true,
  consentPrivacy: true,
  consentPrivacyVersion: '2026-12-v1',
  consentMarketing: false,
  answers,
  kw: 'agua',
};

describe('createSchema', () => {
  it('aceita e normaliza um lead válido', () => {
    const r = createSchema.parse(valid);
    expect(r.firstName).toBe('Camila');
    expect(r.instagram).toBe('camila.souza');
    expect(r.email).toBe('camila@email.com');
    expect(r.kw).toBe('AGUA');
    expect(r.utm_source).toBeNull();
  });

  it('rejeita sem os consentimentos obrigatórios', () => {
    expect(createSchema.safeParse({ ...valid, consentPrivacy: false }).success).toBe(false);
    expect(createSchema.safeParse({ ...valid, isAdult: false }).success).toBe(false);
    const { consentPrivacy: _c, ...noConsent } = valid;
    expect(createSchema.safeParse(noConsent).success).toBe(false);
  });

  it('rejeita respostas incompletas ou inventadas', () => {
    const { q8: _q8, ...partial } = answers;
    expect(createSchema.safeParse({ ...valid, answers: partial }).success).toBe(false);
    expect(createSchema.safeParse({ ...valid, answers: { ...answers, q1: 'q1_xxx' } }).success).toBe(false);
    expect(createSchema.safeParse({ ...valid, answers: { ...answers, q9: 'x' } }).success).toBe(false);
  });

  it('rejeita @ e e-mail inválidos', () => {
    expect(createSchema.safeParse({ ...valid, instagram: 'nome com espaço' }).success).toBe(false);
    expect(createSchema.safeParse({ ...valid, email: 'semarroba.com' }).success).toBe(false);
  });
});

describe('patchSchema', () => {
  it('aceita dados de nascimento válidos', () => {
    expect(patchSchema.safeParse({ id: valid.id, birthDate: '1990-03-12', birthTime: '09:30', birthCity: 'Recife, PE' }).success).toBe(true);
  });
  it('bloqueia menores de 18 e datas impossíveis', () => {
    const y = new Date().getFullYear() - 10;
    expect(patchSchema.safeParse({ id: valid.id, birthDate: `${y}-01-01` }).success).toBe(false);
    expect(patchSchema.safeParse({ id: valid.id, birthDate: '1990-02-30' }).success).toBe(false);
  });
  it('não aceita campos extras', () => {
    expect(patchSchema.safeParse({ id: valid.id, element: 'fogo' }).success).toBe(false);
  });
});

describe('consentTimestamp / rateLimit', () => {
  it('usa a hora do servidor quando a do navegador não é plausível', () => {
    const now = new Date('2026-12-08T12:00:00Z');
    expect(consentTimestamp('2026-12-08T11:59:00Z', now)).toBe('2026-12-08T11:59:00.000Z');
    expect(consentTimestamp('2020-01-01T00:00:00Z', now)).toBe(now.toISOString());
    expect(consentTimestamp(undefined, now)).toBe(now.toISOString());
  });
  it('limita 10 requisições por minuto por IP', () => {
    const t = 1_000_000;
    for (let i = 0; i < 10; i++) expect(rateLimit('1.2.3.4', 10, t + i).ok).toBe(true);
    expect(rateLimit('1.2.3.4', 10, t + 11).ok).toBe(false);
    expect(rateLimit('5.6.7.8', 10, t + 11).ok).toBe(true);
    expect(rateLimit('1.2.3.4', 10, t + 61_000).ok).toBe(true);
  });
});
