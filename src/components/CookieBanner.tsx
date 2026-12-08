import { useState } from 'react';
import { COOKIES } from '../content/quiz';
import { getConsent, pixelEnabled, setConsent } from '../lib/pixel';

/** Só aparece se o Meta Pixel estiver configurado e a pessoa ainda não escolheu. */
export function CookieBanner() {
  const [visible, setVisible] = useState(() => pixelEnabled && getConsent() === null);
  if (!visible) return null;

  const choose = (v: 'accepted' | 'rejected') => {
    setConsent(v);
    setVisible(false);
  };

  return (
    <div role="region" aria-label="Cookies" className="fixed inset-x-0 bottom-0 z-40 p-3">
      <div className="mx-auto flex max-w-[640px] flex-col gap-3 rounded-2xl border border-line bg-[#0d0603]/95 p-4 backdrop-blur sm:flex-row sm:items-center">
        <p className="flex-1 text-[13px] leading-snug text-muted">{COOKIES.text}</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => choose('rejected')}
            className="min-h-10 flex-1 rounded-full border border-white/40 px-4 text-[12px] font-semibold uppercase text-ink focus-visible:outline-2 focus-visible:outline-gold sm:flex-none"
          >
            {COOKIES.reject}
          </button>
          <button
            type="button"
            onClick={() => choose('accepted')}
            className="min-h-10 flex-1 rounded-full bg-white px-4 text-[12px] font-bold uppercase text-[#0A0A0A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:flex-none"
          >
            {COOKIES.accept}
          </button>
        </div>
      </div>
    </div>
  );
}
