import { RESULT_UI, THANKS } from '../content/quiz';
import { Button, ButtonLink } from '../components/Button';
import { Card } from '../components/Card';
import { MoonMark } from '../components/Brand';
import { DIRECT_URL } from '../lib/direct';

interface Props {
  message: string;
  /** false quando a cópia automática falhou: o texto aparece em destaque. */
  copied: boolean | null;
  onCopy: () => void;
  onOpenDirect: (e: React.MouseEvent) => void;
  onBack: () => void;
}

export function Thanks({ message, copied, onCopy, onOpenDirect, onBack }: Props) {
  const failed = copied === false;
  return (
    <section className="flex flex-col items-center text-center">
      <MoonMark size={52} />
      <h1 id="screen-title" tabIndex={-1} className="mt-6 text-[28px] font-light leading-tight text-ink focus:outline-none">
        {failed ? RESULT_UI.copyFailedTitle : THANKS.title}
      </h1>
      {!failed && <p className="mt-3 max-w-[28rem] text-[15px] leading-relaxed text-muted">{THANKS.body}</p>}

      <Card className={`mt-8 w-full ${failed ? 'border-gold' : ''}`}>
        <div className="px-5 py-6">
          <p className="text-[12px] uppercase tracking-[0.16em] text-muted">{THANKS.messageLabel}</p>
          <p className="mt-3 select-all break-words text-[22px] font-semibold text-white" translate="no">
            {message}
          </p>
          <Button variant="secondary" className="mt-5" onClick={onCopy}>
            {THANKS.copyAgain}
          </Button>
        </div>
      </Card>

      <ButtonLink href={DIRECT_URL} target="_blank" rel="noopener" full className="mt-8 max-w-[360px]" onClick={onOpenDirect}>
        {THANKS.openDirect}
      </ButtonLink>

      <Button variant="link" className="mt-6" onClick={onBack}>
        {THANKS.backToResult}
      </Button>
    </section>
  );
}
