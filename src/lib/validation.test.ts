import { describe, expect, it } from 'vitest';
import { ageOn, isValidEmail, isValidHandle, maskDate, maskTime, normalizeHandle, parseBrDate } from './validation';

describe('validation', () => {
  it('normaliza e valida o @', () => {
    expect(normalizeHandle('@Camila.Souza_')).toBe('camila.souza_');
    expect(normalizeHandle('  camila ')).toBe('camila');
    expect(normalizeHandle('https://www.instagram.com/Camila/?hl=pt')).toBe('camila');
    expect(isValidHandle('@camila')).toBe(true);
    expect(isValidHandle('cami la')).toBe(false);
    expect(isValidHandle('@')).toBe(false);
    expect(isValidHandle('a'.repeat(31))).toBe(false);
  });

  it('valida e-mail', () => {
    expect(isValidEmail(' Ana@Email.com ')).toBe(true);
    expect(isValidEmail('ana@email')).toBe(false);
    expect(isValidEmail('ana email@x.com')).toBe(false);
  });

  it('lê datas DD/MM/AAAA reais', () => {
    expect(parseBrDate('29/02/2000')).toBe('2000-02-29');
    expect(parseBrDate('29/02/2001')).toBeNull();
    expect(parseBrDate('31/04/1990')).toBeNull();
    expect(parseBrDate('1/1/1990')).toBeNull();
  });

  it('calcula idade', () => {
    const ref = new Date(2026, 11, 8); // 08/12/2026
    expect(ageOn('2008-12-08', ref)).toBe(18);
    expect(ageOn('2008-12-09', ref)).toBe(17);
  });

  it('aplica máscaras', () => {
    expect(maskDate('12031990')).toBe('12/03/1990');
    expect(maskDate('12a03')).toBe('12/03');
    expect(maskTime('0930')).toBe('09:30');
  });
});
