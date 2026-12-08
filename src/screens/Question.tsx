import { useEffect, useRef, useState } from 'react';
import { QUESTION_UI, type Question as Q } from '../content/quiz';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';

interface Props {
  question: Q;
  index: number;
  total: number;
  order: string[];
  selected: string | undefined;
  onAnswer: (optionId: string) => void;
  onBack: () => void;
}

const ADVANCE_MS = 350;

export function Question({ question, index, total, order, selected, onAnswer, onBack }: Props) {
  const [picked, setPicked] = useState<string | undefined>(selected);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const locked = useRef(false);

  useEffect(() => () => clearTimeout(timer.current), []);

  const options = order
    .map((id) => (question.options as { id: string; text: string }[]).find((o) => o.id === id))
    .filter((o): o is { id: string; text: string } => Boolean(o));

  const choose = (id: string) => {
    if (locked.current) return;
    locked.current = true;
    setPicked(id);
    timer.current = setTimeout(() => onAnswer(id), ADVANCE_MS);
  };

  return (
    <section>
      <Card>
        <ProgressBar current={index + 1} total={total} />
        <div className="px-5 pb-6 pt-5 sm:px-8 sm:pb-8">
          <h2
            id="screen-title"
            tabIndex={-1}
            className="text-center text-[21px] font-light leading-snug text-ink focus:outline-none sm:text-[24px]"
          >
            {question.title}
          </h2>
          <ul className="mt-6 flex flex-col gap-3" aria-labelledby="screen-title">
            {options.map((o) => {
              const isOn = picked === o.id;
              return (
                <li key={o.id}>
                  <button
                    type="button"
                    aria-pressed={isOn}
                    onClick={() => choose(o.id)}
                    className={`w-full rounded-xl border px-4 py-3.5 text-left text-[14px] leading-snug text-ink transition duration-150 hover:border-gold focus-visible:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:scale-[0.99] ${
                      isOn ? 'border-gold bg-gold/12' : 'border-line bg-black/30'
                    }`}
                  >
                    {o.text}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </Card>
      <div className="mt-5 flex justify-center">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[13px] text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-gold"
        >
          <span aria-hidden="true">←</span> {QUESTION_UI.back}
        </button>
      </div>
    </section>
  );
}
