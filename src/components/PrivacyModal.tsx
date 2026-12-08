import { useEffect, useRef } from 'react';
import { PRIVACY } from '../content/quiz';
import { Button } from './Button';

/** Usa <dialog> nativo: foco preso no modal, ESC fecha, fundo inerte. */
export function PrivacyModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="privacy-title"
      className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-[560px] overflow-hidden rounded-[24px] border border-line bg-gradient-to-b from-card to-black p-0 text-ink backdrop:bg-black/75"
    >
      <div className="flex max-h-[85dvh] flex-col">
        <div className="overflow-y-auto px-6 pb-4 pt-7">
          <h2 id="privacy-title" className="text-[15px] font-semibold uppercase tracking-wide">
            {PRIVACY.title}
          </h2>
          <p className="mt-1 text-[12px] text-muted">{PRIVACY.version}</p>
          <div className="mt-5 space-y-4 text-[14px] leading-relaxed text-ink/90">
            {PRIVACY.sections.map((s, i) => (
              <p key={i} className="whitespace-pre-line">
                {s}
              </p>
            ))}
          </div>
        </div>
        <div className="border-t border-white/10 p-4">
          <Button full onClick={onClose} autoFocus>
            {PRIVACY.close}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
