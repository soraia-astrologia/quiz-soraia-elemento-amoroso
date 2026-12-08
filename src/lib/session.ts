import { QUESTIONS, type Element } from '../content/quiz';
import { shuffle } from './random';
import type { Answers, Scores } from './scoring';
import type { Attribution } from './utm';

export type Screen = 'intro' | 'question' | 'capture' | 'result' | 'birth' | 'thanks';

export interface LeadInfo {
  firstName: string;
  instagram: string; // normalizado, sem @
  email: string;
  consentMarketing: boolean;
}

export interface BirthInfo {
  date: string; // DD/MM/AAAA como digitado
  time: string; // HH:MM
  timeUnknown: boolean;
  city: string;
}

export interface QuizState {
  v: 1;
  screen: Screen;
  qIndex: number;
  answers: Answers;
  /** Ordem embaralhada das opções de cada pergunta (fica fixa para a sessão). */
  optionOrder: Record<string, string[]>;
  lead: LeadInfo | null;
  leadId: string | null;
  result: { element: Element; scores: Scores } | null;
  birth: BirthInfo | null;
  attribution: Attribution | null;
}

const KEY = 'quiz-state-v1';

export function makeOptionOrder(): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const q of QUESTIONS) {
    const ids = q.options.map((o) => o.id);
    // P8 não é embaralhada.
    out[q.id] = q.kind === 'scored' ? shuffle(ids) : ids;
  }
  return out;
}

export const initialState = (): QuizState => ({
  v: 1,
  screen: 'intro',
  qIndex: 0,
  answers: {},
  optionOrder: makeOptionOrder(),
  lead: null,
  leadId: null,
  result: null,
  birth: null,
  attribution: null,
});

export function loadState(): QuizState {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return initialState();
    const s = JSON.parse(raw) as QuizState;
    if (s.v !== 1) return initialState();
    // Telas que dependem do resultado não podem abrir sem ele.
    if (['result', 'birth', 'thanks'].includes(s.screen) && (!s.result || !s.lead)) s.screen = 'capture';
    if (s.screen === 'question') s.qIndex = Math.min(Math.max(0, s.qIndex), QUESTIONS.length - 1);
    return { ...initialState(), ...s };
  } catch {
    return initialState();
  }
}

export function saveState(s: QuizState) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* sem storage: segue em memória */
  }
}
