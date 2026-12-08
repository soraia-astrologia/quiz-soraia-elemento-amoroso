import { QUESTION_UI } from '../content/quiz';

export function ProgressBar({ current, total }: { current: number; total: number }) {
  const pct = Math.round((current / total) * 100);
  return (
    <div>
      <div
        className="h-[3px] w-full bg-white/10"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
        aria-label={QUESTION_UI.progress(current, total)}
      >
        <div className="h-full bg-gold transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-4 text-center text-[12px] tracking-wide text-muted">{QUESTION_UI.progress(current, total)}</p>
    </div>
  );
}
