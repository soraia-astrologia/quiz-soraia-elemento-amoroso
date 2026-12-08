import { useRef, useState } from 'react';
import { CAPTURE, QUESTION_UI } from '../content/quiz';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Check, Field } from '../components/Form';
import { isValidEmail, isValidFirstName, isValidHandle, LIMITS } from '../lib/validation';

export interface CaptureValues {
  firstName: string;
  instagram: string;
  email: string;
  isAdult: boolean;
  privacy: boolean;
  marketing: boolean;
}

type Errors = Partial<Record<keyof CaptureValues, string>>;

interface Props {
  initial?: Partial<CaptureValues>;
  onSubmit: (v: CaptureValues) => void;
  onOpenPrivacy: () => void;
  onBack: () => void;
}

const ORDER: (keyof CaptureValues)[] = ['firstName', 'instagram', 'email', 'isAdult', 'privacy'];
const ID: Record<string, string> = {
  firstName: 'f-name',
  instagram: 'f-ig',
  email: 'f-email',
  isAdult: 'f-adult',
  privacy: 'f-privacy',
};

function validate(v: CaptureValues): Errors {
  const e: Errors = {};
  if (!isValidFirstName(v.firstName)) e.firstName = CAPTURE.errors.firstName;
  if (!isValidHandle(v.instagram)) e.instagram = CAPTURE.errors.instagram;
  if (!isValidEmail(v.email)) e.email = CAPTURE.errors.email;
  if (!v.isAdult) e.isAdult = CAPTURE.errors.adult;
  if (!v.privacy) e.privacy = CAPTURE.errors.privacy;
  return e;
}

export function Capture({ initial, onSubmit, onOpenPrivacy, onBack }: Props) {
  const [v, setV] = useState<CaptureValues>({
    firstName: initial?.firstName ?? '',
    instagram: initial?.instagram ?? '',
    email: initial?.email ?? '',
    isAdult: false,
    privacy: false,
    marketing: false,
  });
  const [errors, setErrors] = useState<Errors>({});
  const submitted = useRef(false);

  const set = <K extends keyof CaptureValues>(k: K, val: CaptureValues[K]) => {
    const next = { ...v, [k]: val };
    setV(next);
    // Depois da primeira tentativa, revalida enquanto a pessoa corrige.
    if (submitted.current) setErrors(validate(next));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    submitted.current = true;
    const errs = validate(v);
    setErrors(errs);
    const first = ORDER.find((k) => errs[k]);
    if (first) {
      document.getElementById(ID[first])?.focus();
      return;
    }
    onSubmit(v);
  };

  return (
    <section>
      <Card>
        <div className="px-5 pb-7 pt-8 sm:px-8">
          <h2 id="screen-title" tabIndex={-1} className="text-center text-[26px] font-light leading-tight text-ink focus:outline-none">
            {CAPTURE.title}
          </h2>
          <p className="mt-2 text-center text-[15px] text-muted">{CAPTURE.subtitle}</p>

          <form noValidate onSubmit={submit} className="mt-7 flex flex-col gap-4">
            <Field
              id={ID.firstName}
              label={CAPTURE.fields.firstName.label}
              placeholder={CAPTURE.fields.firstName.placeholder}
              autoComplete="given-name"
              autoCapitalize="words"
              maxLength={LIMITS.firstName}
              required
              value={v.firstName}
              onChange={(e) => set('firstName', e.target.value)}
              error={errors.firstName}
            />
            <Field
              id={ID.instagram}
              label={CAPTURE.fields.instagram.label}
              placeholder={CAPTURE.fields.instagram.placeholder}
              prefix="@"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              inputMode="text"
              maxLength={80}
              required
              value={v.instagram}
              onChange={(e) => set('instagram', e.target.value)}
              error={errors.instagram}
            />
            <Field
              id={ID.email}
              type="email"
              label={CAPTURE.fields.email.label}
              placeholder={CAPTURE.fields.email.placeholder}
              autoComplete="email"
              autoCapitalize="none"
              inputMode="email"
              maxLength={LIMITS.email}
              required
              value={v.email}
              onChange={(e) => set('email', e.target.value)}
              error={errors.email}
            />

            <div className="mt-2 flex flex-col gap-3.5">
              <Check id={ID.isAdult} checked={v.isAdult} onChange={(c) => set('isAdult', c)} error={errors.isAdult} required>
                {CAPTURE.adult}
              </Check>
              <Check id={ID.privacy} checked={v.privacy} onChange={(c) => set('privacy', c)} error={errors.privacy} required>
                {CAPTURE.privacyBefore}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenPrivacy();
                  }}
                  className="font-semibold text-white underline decoration-gold underline-offset-2 focus-visible:outline-2 focus-visible:outline-gold"
                >
                  {CAPTURE.privacyLink}
                </button>
                {CAPTURE.privacyAfter}
              </Check>
              <Check id="f-marketing" checked={v.marketing} onChange={(c) => set('marketing', c)}>
                {CAPTURE.marketing}
              </Check>
            </div>

            <Button type="submit" full className="mt-4">
              {CAPTURE.cta}
            </Button>
            <p className="text-center text-[12px] leading-snug text-muted">{CAPTURE.footnote}</p>
          </form>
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
