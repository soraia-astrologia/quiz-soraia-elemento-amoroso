import { useCallback, useEffect, useRef, useState } from 'react';
import { LEGAL, QUESTIONS, RESULT_UI, directMessage } from './content/quiz';
import { Brand } from './components/Brand';
import { CookieBanner } from './components/CookieBanner';
import { PrivacyModal } from './components/PrivacyModal';
import { Toast } from './components/Toast';
import { copyText, DIRECT_URL, INSTAGRAM_HANDLE, isInAppBrowser, openDirect } from './lib/direct';
import { createLead, patchLead, resetLeadSync, startLeadSync } from './lib/leadSync';
import { loadPixel, track } from './lib/pixel';
import { uuid } from './lib/random';
import { calculateElement, getMainPain, isComplete } from './lib/scoring';
import { initialState, loadState, saveState, type BirthInfo, type QuizState, type Screen } from './lib/session';
import { prepareShareFile, shareOrDownload } from './lib/shareImage';
import { hasAttribution, readAttribution } from './lib/utm';
import { normalizeEmail, normalizeFirstName, normalizeHandle, parseBrDate } from './lib/validation';
import { Birth } from './screens/Birth';
import { Capture, type CaptureValues } from './screens/Capture';
import { Intro } from './screens/Intro';
import { Question } from './screens/Question';
import { Result } from './screens/Result';
import { Thanks } from './screens/Thanks';

const TOAST_MS = 1500;

export default function App() {
  const [state, setState] = useState<QuizState>(() => {
    const s = loadState();
    // UTMs da URL atual têm prioridade; senão, mantém as da sessão.
    const fromUrl = readAttribution(window.location.search);
    if (hasAttribution(fromUrl) || !s.attribution) s.attribution = fromUrl;
    return s;
  });
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean | null>(null);
  const [sharing, setSharing] = useState(false);
  const shareFile = useRef<Promise<File> | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const firstRender = useRef(true);
  // A primeira tela aparece sem animação (não atrasa o LCP).
  const [animate, setAnimate] = useState(false);

  useEffect(() => saveState(state), [state]);

  useEffect(() => {
    startLeadSync();
    loadPixel();
  }, []);

  // Troca de tela: volta ao topo e leva o foco ao título (leitores de tela e teclado).
  const viewKey = `${state.screen}-${state.qIndex}`;
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setAnimate(true);
    window.scrollTo({ top: 0 });
    document.getElementById('screen-title')?.focus({ preventScroll: true });
  }, [viewKey]);

  const go = useCallback((patch: Partial<QuizState>) => setState((s) => ({ ...s, ...patch })), []);

  const showToast = (msg: string) => {
    clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(null), TOAST_MS);
  };

  const element = state.result?.element ?? null;
  const message = element && state.lead ? directMessage(element, state.lead.firstName) : '';

  // Pré-gera a imagem dos stories assim que o resultado aparece.
  useEffect(() => {
    if (state.screen !== 'result' || !element || shareFile.current) return;
    const run = () => {
      shareFile.current = prepareShareFile(element, INSTAGRAM_HANDLE);
      shareFile.current.catch(() => (shareFile.current = null));
    };
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    if (ric) ric(run);
    else setTimeout(run, 300);
  }, [state.screen, element]);

  /* --------------------------- ações --------------------------- */

  const start = () => {
    track('ViewContent');
    go({ screen: 'question', qIndex: 0 });
  };

  const answer = (optionId: string) => {
    setState((s) => {
      const q = QUESTIONS[s.qIndex];
      const answers = { ...s.answers, [q.id]: optionId };
      const last = s.qIndex >= QUESTIONS.length - 1;
      return last ? { ...s, answers, screen: 'capture' } : { ...s, answers, qIndex: s.qIndex + 1 };
    });
  };

  const back = () => {
    setState((s) => (s.qIndex === 0 ? { ...s, screen: 'intro' } : { ...s, qIndex: s.qIndex - 1 }));
  };

  const submitCapture = (v: CaptureValues) => {
    if (!isComplete(state.answers)) {
      // Não deveria acontecer; volta para a primeira pergunta sem resposta.
      const idx = QUESTIONS.findIndex((q) => !state.answers[q.id]);
      go({ screen: 'question', qIndex: Math.max(0, idx) });
      return;
    }
    const { element, scores } = calculateElement(state.answers);
    const lead = {
      firstName: normalizeFirstName(v.firstName),
      instagram: normalizeHandle(v.instagram),
      email: normalizeEmail(v.email),
      consentMarketing: v.marketing,
    };
    const id = uuid();
    const attr = state.attribution ?? readAttribution('');
    createLead({
      id,
      firstName: lead.firstName,
      instagram: lead.instagram,
      email: lead.email,
      isAdult: true,
      consentPrivacy: true,
      consentPrivacyVersion: LEGAL.privacyVersion,
      consentPrivacyAt: new Date().toISOString(),
      consentMarketing: v.marketing,
      answers: state.answers,
      ...attr,
    });
    track('Lead', { content_name: element, main_pain: getMainPain(state.answers) });
    shareFile.current = null;
    go({ lead, leadId: id, result: { element, scores }, screen: 'result' });
  };

  const goDirect = async () => {
    if (!message) return;
    const ok = await copyText(message);
    setCopied(ok);
    patchLead({ clickedDirect: true }, { keepalive: true });
    track('Contact');
    go({ screen: 'thanks' });
    if (ok) {
      showToast(RESULT_UI.copiedToast);
      setTimeout(openDirect, TOAST_MS);
    }
  };

  const copyAgain = async () => {
    const ok = await copyText(message);
    if (ok) {
      setCopied(true);
      showToast(RESULT_UI.copiedToast);
    }
  };

  const openDirectFromLink = (e: React.MouseEvent) => {
    patchLead({ clickedDirect: true }, { keepalive: true });
    if (isInAppBrowser()) {
      e.preventDefault();
      window.location.href = DIRECT_URL;
    }
  };

  const share = async () => {
    if (!element || sharing) return;
    setSharing(true);
    try {
      const file = await (shareFile.current ?? (shareFile.current = prepareShareFile(element, INSTAGRAM_HANDLE)));
      const res = await shareOrDownload(file);
      if (res !== 'cancelled') patchLead({ sharedResult: true });
    } catch (e) {
      console.warn('[share]', e);
      shareFile.current = null;
    } finally {
      setSharing(false);
    }
  };

  const submitBirth = (b: BirthInfo) => {
    patchLead({
      birthDate: parseBrDate(b.date),
      birthTime: b.timeUnknown ? null : b.time || null,
      birthTimeUnknown: b.timeUnknown,
      birthCity: b.city,
    });
    go({ birth: b });
    void goDirect();
  };

  const restart = () => {
    resetLeadSync();
    shareFile.current = null;
    setCopied(null);
    setState({ ...initialState(), attribution: state.attribution });
  };

  /* --------------------------- telas --------------------------- */

  let view: React.ReactNode;
  const screen: Screen = state.screen;
  if (screen === 'intro') view = <Intro onStart={start} />;
  else if (screen === 'question') {
    const q = QUESTIONS[state.qIndex];
    view = (
      <Question
        question={q}
        index={state.qIndex}
        total={QUESTIONS.length}
        order={state.optionOrder[q.id] ?? q.options.map((o) => o.id)}
        selected={state.answers[q.id]}
        onAnswer={answer}
        onBack={back}
      />
    );
  } else if (screen === 'capture')
    view = (
      <Capture
        initial={state.lead ?? undefined}
        onSubmit={submitCapture}
        onOpenPrivacy={() => setPrivacyOpen(true)}
        onBack={() => go({ screen: 'question', qIndex: QUESTIONS.length - 1 })}
      />
    );
  else if (screen === 'result' && element)
    view = (
      <Result
        element={element}
        onDirect={() => void goDirect()}
        onBirth={() => go({ screen: 'birth' })}
        onShare={() => void share()}
        sharing={sharing}
        onRestart={restart}
      />
    );
  else if (screen === 'birth') view = <Birth initial={state.birth} onSubmit={submitBirth} onBack={() => go({ screen: 'result' })} />;
  else if (screen === 'thanks')
    view = (
      <Thanks
        message={message}
        copied={copied}
        onCopy={() => void copyAgain()}
        onOpenDirect={openDirectFromLink}
        onBack={() => go({ screen: 'result' })}
      />
    );

  return (
    <>
      <div className="hero-bg" aria-hidden="true" />
      <div className="stars" aria-hidden="true" />
      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[640px] flex-col px-5 pb-16 pt-7 sm:px-6">
        <header className="flex justify-center">
          <Brand />
        </header>
        <main className="mt-8 flex-1">
          <div key={viewKey} className={animate ? 'animate-enter' : undefined}>
            {view}
          </div>
        </main>
      </div>
      <PrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
      <Toast message={toast} />
      <CookieBanner />
    </>
  );
}
