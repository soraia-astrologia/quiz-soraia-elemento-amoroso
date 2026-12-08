import { BRAND } from '../content/quiz';
import { CRESCENT_PATH } from '../lib/symbols';

export function MoonMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false">
      <circle cx="24" cy="24" r="21" stroke="var(--color-gold)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      <path fill="var(--color-gold)" d={CRESCENT_PATH} />
    </svg>
  );
}

export function Brand() {
  return (
    <div className="flex flex-col items-center gap-1.5 select-none" aria-label={BRAND.fullName} role="img">
      <span className="text-[11px] font-semibold tracking-[0.42em] text-ink pl-[0.42em]">{BRAND.name}</span>
      <MoonMark size={26} />
      <span className="text-[9px] font-normal tracking-[0.34em] text-muted pl-[0.34em]">{BRAND.tagline}</span>
    </div>
  );
}
