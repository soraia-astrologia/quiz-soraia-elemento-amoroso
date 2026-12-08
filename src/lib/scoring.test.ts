import { describe, expect, it } from 'vitest';
import { calculateElement, getMainPain, isComplete, type Answers } from './scoring';
import type { Element } from '../content/quiz';

/** Monta respostas a partir de [q1..q7] em elementos + dor da q8. */
function build(elements: Element[], pain = 'padrao_repetido'): Answers {
  const a: Answers = {};
  elements.forEach((el, i) => {
    a[`q${i + 1}`] = `q${i + 1}_${el}`;
  });
  a.q8 = `q8_${pain}`;
  return a;
}

describe('calculateElement', () => {
  it('vitória simples: o elemento com mais pontos vence', () => {
    const r = calculateElement(build(['agua', 'agua', 'agua', 'fogo', 'terra', 'agua', 'ar']));
    expect(r.element).toBe('agua');
    expect(r.scores).toEqual({ fogo: 1, terra: 1, ar: 2, agua: 4 });
    expect(r.decidedBy).toBe('score');
  });

  it('a P7 vale 2 pontos e pode decidir sem empate', () => {
    // Sem o peso: fogo 3 x terra 3 (empate). Com o peso da P7 em terra: terra 4.
    const r = calculateElement(build(['fogo', 'fogo', 'fogo', 'terra', 'terra', 'ar', 'terra']));
    expect(r.scores.terra).toBe(4);
    expect(r.scores.fogo).toBe(3);
    expect(r.element).toBe('terra');
    expect(r.decidedBy).toBe('score');
  });

  it('a soma total é sempre 8 com as 7 perguntas pontuadas respondidas', () => {
    const r = calculateElement(build(['ar', 'terra', 'fogo', 'agua', 'ar', 'terra', 'fogo']));
    const total = Object.values(r.scores).reduce((s, n) => s + n, 0);
    expect(total).toBe(8);
  });

  it('a P8 não pontua', () => {
    const a = build(['fogo', 'fogo', 'fogo', 'fogo', 'fogo', 'fogo', 'fogo'], 'termino_recente');
    const b = build(['fogo', 'fogo', 'fogo', 'fogo', 'fogo', 'fogo', 'fogo'], 'dificuldade_entrega');
    expect(calculateElement(a).scores).toEqual(calculateElement(b).scores);
  });

  it('empate resolvido pela P7', () => {
    // agua 3 (q1, q2, q3) x ar 3 (q4, q5 + ... ) → P7 em ar desempata.
    // q1 agua, q2 agua, q3 agua, q4 fogo, q5 fogo, q6 ar, q7 ar(2) → agua 3, ar 3, fogo 2
    const r = calculateElement(build(['agua', 'agua', 'agua', 'fogo', 'fogo', 'ar', 'ar']));
    expect(r.scores).toEqual({ fogo: 2, terra: 0, ar: 3, agua: 3 });
    expect(r.element).toBe('ar');
    expect(r.decidedBy).toBe('primary');
  });

  it('empate resolvido pela P1 quando o elemento da P7 não está empatado', () => {
    // q1 terra, q2 terra, q3 terra, q4 fogo, q5 fogo, q6 fogo, q7 agua(2)
    // → terra 3, fogo 3, agua 2. P7 (agua) fora do empate; P1 (terra) vence.
    const r = calculateElement(build(['terra', 'terra', 'terra', 'fogo', 'fogo', 'fogo', 'agua']));
    expect(r.scores).toEqual({ fogo: 3, terra: 3, ar: 0, agua: 2 });
    expect(r.element).toBe('terra');
    expect(r.decidedBy).toBe('secondary');
  });

  it('desempate final pela ordem fixa Água > Fogo > Terra > Ar', () => {
    // Com as 8 perguntas respondidas esse caso não acontece (a P7 sozinha já
    // soma 2 e tira o empate), então testamos com respostas parciais.
    const r1 = calculateElement({ q2: 'q2_fogo', q3: 'q3_terra', q4: 'q4_agua', q5: 'q5_ar' });
    expect(r1.element).toBe('agua');
    expect(r1.decidedBy).toBe('order');

    const r2 = calculateElement({ q2: 'q2_ar', q3: 'q3_terra', q4: 'q4_fogo' });
    expect(r2.element).toBe('fogo');

    const r3 = calculateElement({ q2: 'q2_ar', q3: 'q3_terra' });
    expect(r3.element).toBe('terra');

    // P1 respondida, mas fora do empate (fogo 2 x terra 2, ar 1) → vale a ordem.
    const r4 = calculateElement({ q1: 'q1_ar', q2: 'q2_fogo', q3: 'q3_fogo', q4: 'q4_terra', q5: 'q5_terra' });
    expect(r4.scores).toEqual({ fogo: 2, terra: 2, ar: 1, agua: 0 });
    expect(r4.element).toBe('fogo');
    expect(r4.decidedBy).toBe('order');
  });

  it('ignora IDs de opção desconhecidos', () => {
    const r = calculateElement({ q1: 'q1_hack', q2: 'q2_fogo' });
    expect(r.scores).toEqual({ fogo: 1, terra: 0, ar: 0, agua: 0 });
  });
});

describe('getMainPain / isComplete', () => {
  it('lê o código da P8', () => {
    expect(getMainPain(build(['fogo', 'fogo', 'fogo', 'fogo', 'fogo', 'fogo', 'fogo'], 'ansiedade_espera'))).toBe(
      'ansiedade_espera',
    );
    expect(getMainPain({})).toBeNull();
  });

  it('isComplete exige as 8 respostas válidas', () => {
    expect(isComplete(build(['fogo', 'fogo', 'fogo', 'fogo', 'fogo', 'fogo', 'fogo']))).toBe(true);
    expect(isComplete({ q1: 'q1_fogo' })).toBe(false);
  });
});
