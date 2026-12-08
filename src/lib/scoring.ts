import {
  QUESTIONS,
  TIEBREAK_ORDER,
  TIEBREAK_PRIMARY_QUESTION,
  TIEBREAK_SECONDARY_QUESTION,
  type Element,
  type PainCode,
  type Question,
} from '../content/quiz';

/** ID da pergunta → ID da opção escolhida. */
export type Answers = Record<string, string>;

export type Scores = Record<Element, number>;

export interface ElementResultCalc {
  element: Element;
  scores: Scores;
  /** Como o vencedor foi decidido (útil para depuração e testes). */
  decidedBy: 'score' | 'primary' | 'secondary' | 'order';
}

const emptyScores = (): Scores => ({ fogo: 0, terra: 0, ar: 0, agua: 0 });

function elementOf(questions: Question[], questionId: string, answers: Answers): Element | null {
  const q = questions.find((x) => x.id === questionId);
  if (!q || q.kind !== 'scored') return null;
  const opt = q.options.find((o) => o.id === answers[questionId]);
  return opt ? opt.element : null;
}

/**
 * Calcula o Elemento Amoroso. Função pura: mesma entrada, mesma saída.
 *
 * - Cada resposta soma `weight` pontos ao elemento da opção (P7 vale 2).
 * - P8 não pontua.
 * - Empate no topo: vence o elemento da P7; se ele não estiver entre os
 *   empatados, o da P1; se ainda empatar, a ordem fixa Água > Fogo > Terra > Ar.
 */
export function calculateElement(answers: Answers, questions: Question[] = QUESTIONS): ElementResultCalc {
  const scores = emptyScores();

  for (const q of questions) {
    if (q.kind !== 'scored') continue;
    const opt = q.options.find((o) => o.id === answers[q.id]);
    if (opt) scores[opt.element] += q.weight;
  }

  const max = Math.max(...Object.values(scores));
  const tied = (Object.keys(scores) as Element[]).filter((e) => scores[e] === max);

  if (tied.length === 1) return { element: tied[0], scores, decidedBy: 'score' };

  const primary = elementOf(questions, TIEBREAK_PRIMARY_QUESTION, answers);
  if (primary && tied.includes(primary)) return { element: primary, scores, decidedBy: 'primary' };

  const secondary = elementOf(questions, TIEBREAK_SECONDARY_QUESTION, answers);
  if (secondary && tied.includes(secondary)) return { element: secondary, scores, decidedBy: 'secondary' };

  const byOrder = TIEBREAK_ORDER.find((e) => tied.includes(e))!;
  return { element: byOrder, scores, decidedBy: 'order' };
}

/** Código da "dor principal" (P8), ou null se não respondida. */
export function getMainPain(answers: Answers, questions: Question[] = QUESTIONS): PainCode | null {
  for (const q of questions) {
    if (q.kind !== 'pain') continue;
    const opt = q.options.find((o) => o.id === answers[q.id]);
    if (opt) return opt.pain;
  }
  return null;
}

/** true quando todas as perguntas têm uma opção válida escolhida. */
export function isComplete(answers: Answers, questions: Question[] = QUESTIONS): boolean {
  return questions.every((q) => (q.options as { id: string }[]).some((o) => o.id === answers[q.id]));
}
