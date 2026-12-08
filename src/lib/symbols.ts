import type { Element } from '../content/quiz';

/**
 * Símbolos alquímicos numa grade 48 x 48.
 * Fogo ▲ · Água ▼ · Ar ▲ com traço · Terra ▼ com traço.
 * Cada símbolo é uma lista de polilinhas (pontos [x, y]); `closed` fecha o triângulo.
 */
export interface Stroke {
  points: [number, number][];
  closed?: boolean;
}

const UP: Stroke = { points: [[24, 6], [44, 40], [4, 40]], closed: true };
const DOWN: Stroke = { points: [[4, 8], [44, 8], [24, 42]], closed: true };

export const SYMBOLS: Record<Element, Stroke[]> = {
  fogo: [UP],
  agua: [DOWN],
  ar: [UP, { points: [[8, 28], [40, 28]] }],
  terra: [DOWN, { points: [[8, 21], [40, 21]] }],
};

export const strokeToPath = (s: Stroke) =>
  s.points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ') + (s.closed ? ' Z' : '');

/** Lua crescente (grade 48 x 48): disco r=12 em (24,24) menos disco r=10 em (29.5,20.5). */
export const CRESCENT_PATH = 'M24.23 12A12 12 0 1 0 34.97 28.87A10 10 0 1 1 24.23 12Z';
