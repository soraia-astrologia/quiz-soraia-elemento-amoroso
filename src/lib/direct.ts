/** Ida para o Direct do Instagram. ig.me não aceita mensagem pré-preenchida, então copiamos o texto. */

export const INSTAGRAM_HANDLE = (import.meta.env.VITE_INSTAGRAM_HANDLE || 'soraia_tarot').replace(/^@/, '');
export const DIRECT_URL = `https://ig.me/m/${INSTAGRAM_HANDLE}`;

/** Copia texto. Tenta a Clipboard API e cai para execCommand (navegadores internos antigos). */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* tenta o método antigo */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export const isInAppBrowser = () => /Instagram|FBAN|FBAV/i.test(navigator.userAgent);

/**
 * Abre o Direct. Dentro do app do Instagram, navega na própria aba (o app
 * entende ig.me e abre a conversa). Fora dele, tenta nova aba e, se o pop-up
 * for bloqueado, usa window.location.
 */
export function openDirect() {
  if (isInAppBrowser()) {
    window.location.href = DIRECT_URL;
    return;
  }
  let w: Window | null = null;
  try {
    w = window.open(DIRECT_URL, '_blank');
  } catch {
    w = null;
  }
  if (w) {
    try {
      w.opener = null;
    } catch {
      /* ignore */
    }
  } else {
    window.location.href = DIRECT_URL;
  }
}
