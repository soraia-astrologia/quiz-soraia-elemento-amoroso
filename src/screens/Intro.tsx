import { INTRO, type Element } from '../content/quiz';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { ElementSymbol } from '../components/ElementSymbol';

const ORDER: Element[] = ['fogo', 'terra', 'ar', 'agua'];

export function Intro({ onStart }: { onStart: () => void }) {
  return (
    <section className="flex flex-col items-center pt-6 text-center">
      <Badge>{INTRO.badge}</Badge>
      <h1
        id="screen-title"
        tabIndex={-1}
        className="mt-7 text-[34px] font-light leading-[1.18] text-ink focus:outline-none sm:text-[46px]"
      >
        {INTRO.title}
      </h1>
      <p className="mt-5 max-w-[30rem] text-[15px] leading-relaxed text-muted sm:text-[16px]">{INTRO.subtitle}</p>

      <ul className="mt-9 flex items-center justify-center gap-7 sm:gap-10" aria-hidden="true">
        {ORDER.map((el) => (
          <li key={el}>
            <ElementSymbol element={el} size={40} />
          </li>
        ))}
      </ul>

      <Button className="mt-10 w-full max-w-[340px]" onClick={onStart}>
        {INTRO.cta}
      </Button>

      <p className="mt-8 text-[12px] leading-snug text-muted">{INTRO.footer}</p>
    </section>
  );
}
