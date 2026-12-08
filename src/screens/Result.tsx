import { ELEMENT_LABEL, RESULT_UI, RESULTS, type Element } from '../content/quiz';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ElementSymbol } from '../components/ElementSymbol';

interface Props {
  element: Element;
  onDirect: () => void;
  onBirth: () => void;
  onShare: () => void;
  sharing: boolean;
  onRestart: () => void;
}

function Block({ title, children }: { title: string; children: string }) {
  return (
    <div className="border-t border-white/10 pt-5">
      <h3 className="text-[12px] font-semibold uppercase tracking-[0.16em] text-gold">{title}</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-ink/90">{children}</p>
    </div>
  );
}

export function Result({ element, onDirect, onBirth, onShare, sharing, onRestart }: Props) {
  const r = RESULTS[element];
  const o = RESULT_UI.offer;
  return (
    <section className="flex flex-col items-center">
      <Badge>{RESULT_UI.badge}</Badge>
      <ElementSymbol element={element} size={120} strokeWidth={1.5} className="mt-8" />
      <h1 id="screen-title" tabIndex={-1} className="mt-6 text-center focus:outline-none">
        <span className="block text-[44px] font-light leading-none text-ink sm:text-[56px]">{ELEMENT_LABEL[element]}</span>
        <span className="mt-3 block text-[17px] font-normal text-gold">{r.subtitle}</span>
      </h1>

      <div className="mt-9 flex w-full flex-col gap-5">
        <Block title={RESULT_UI.sections.howYouLove}>{r.howYouLove}</Block>
        <Block title={RESULT_UI.sections.pattern}>{r.pattern}</Block>
        <Block title={RESULT_UI.sections.trap}>{r.trap}</Block>
        <Block title={RESULT_UI.sections.practice}>{r.practice}</Block>
      </div>

      <Card className="mt-10 w-full border-gold/60 shadow-[0_0_60px_-20px_rgba(212,162,74,0.45)]">
        <div className="px-5 py-7 sm:px-8">
          <p className="text-[15px] leading-relaxed text-ink/90">{r.bridge}</p>
          <div className="my-6 h-px w-16 bg-gold/60" aria-hidden="true" />
          <h2 className="text-[18px] font-semibold leading-snug text-white">
            {o.title} <span className="whitespace-nowrap text-gold">— {o.price}</span>
          </h2>
          <p className="mt-3 text-[14px] leading-relaxed text-ink/90">{o.includes}</p>
          <p className="mt-3 text-[14px] leading-relaxed text-muted">{o.format}</p>
          <p className="mt-4 text-[12px] italic leading-snug text-muted">{o.disclaimer}</p>

          <Button full className="mt-7" onClick={onDirect}>
            {RESULT_UI.primaryCta}
          </Button>
          <p className="mt-3 text-center text-[13px] leading-snug text-muted">{RESULT_UI.primaryHelp}</p>
          <div className="mt-3 text-center">
            <Button variant="link" onClick={onBirth}>
              {RESULT_UI.birthLink}
            </Button>
          </div>
        </div>
      </Card>

      <Button variant="secondary" className="mt-8 w-full max-w-[340px]" onClick={onShare} disabled={sharing} aria-busy={sharing}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {sharing ? RESULT_UI.shareWorking : RESULT_UI.shareCta}
      </Button>

      <Button variant="link" className="mt-6" onClick={onRestart}>
        {RESULT_UI.restart}
      </Button>
    </section>
  );
}
