import { useRef, useState } from 'react';
import { BIRTH } from '../content/quiz';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Check, Field } from '../components/Form';
import type { BirthInfo } from '../lib/session';
import { isAdultBirth, LIMITS, maskDate, maskTime, parseBrDate, TIME_RE } from '../lib/validation';

type Errors = Partial<Record<'date' | 'time' | 'city', string>>;

function validate(b: BirthInfo): Errors {
  const e: Errors = {};
  const iso = parseBrDate(b.date);
  if (!iso || new Date(`${iso}T00:00:00`) > new Date()) e.date = BIRTH.errors.date;
  else if (!isAdultBirth(iso)) e.date = BIRTH.errors.underage;
  if (!b.timeUnknown && b.time && !TIME_RE.test(b.time)) e.time = BIRTH.errors.time;
  if (b.city.trim().length < 2) e.city = BIRTH.errors.city;
  return e;
}

interface Props {
  initial: BirthInfo | null;
  onSubmit: (b: BirthInfo) => void;
  onBack: () => void;
}

export function Birth({ initial, onSubmit, onBack }: Props) {
  const [b, setB] = useState<BirthInfo>(initial ?? { date: '', time: '', timeUnknown: false, city: '' });
  const [errors, setErrors] = useState<Errors>({});
  const submitted = useRef(false);

  const set = <K extends keyof BirthInfo>(k: K, val: BirthInfo[K]) => {
    const next = { ...b, [k]: val };
    if (k === 'timeUnknown' && val) next.time = '';
    setB(next);
    if (submitted.current) setErrors(validate(next));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    submitted.current = true;
    const errs = validate(b);
    setErrors(errs);
    const first = (['date', 'time', 'city'] as const).find((k) => errs[k]);
    if (first) {
      document.getElementById(`b-${first}`)?.focus();
      return;
    }
    onSubmit({ ...b, city: b.city.trim(), timeUnknown: b.timeUnknown || !b.time });
  };

  return (
    <section>
      <Card>
        <div className="px-5 pb-7 pt-8 sm:px-8">
          <h2 id="screen-title" tabIndex={-1} className="text-center text-[26px] font-light leading-tight text-ink focus:outline-none">
            {BIRTH.title}
          </h2>
          <form noValidate onSubmit={submit} className="mt-7 flex flex-col gap-4">
            <Field
              id="b-date"
              label={BIRTH.fields.date.label}
              placeholder={BIRTH.fields.date.placeholder}
              inputMode="numeric"
              autoComplete="bday"
              required
              value={b.date}
              onChange={(e) => set('date', maskDate(e.target.value))}
              error={errors.date}
            />
            <div>
              <Field
                id="b-time"
                label={BIRTH.fields.time.label}
                hint={BIRTH.fields.time.optional}
                placeholder={BIRTH.fields.time.placeholder}
                inputMode="numeric"
                autoComplete="off"
                disabled={b.timeUnknown}
                value={b.time}
                onChange={(e) => set('time', maskTime(e.target.value))}
                error={errors.time}
              />
              <div className="mt-3">
                <Check id="b-unknown" checked={b.timeUnknown} onChange={(c) => set('timeUnknown', c)}>
                  {BIRTH.fields.timeUnknown}
                </Check>
              </div>
            </div>
            <Field
              id="b-city"
              label={BIRTH.fields.city.label}
              placeholder={BIRTH.fields.city.placeholder}
              autoComplete="off"
              maxLength={LIMITS.city}
              required
              value={b.city}
              onChange={(e) => set('city', e.target.value)}
              error={errors.city}
            />
            <p className="text-[13px] leading-snug text-muted">{BIRTH.help}</p>
            <Button type="submit" full className="mt-2">
              {BIRTH.cta}
            </Button>
          </form>
        </div>
      </Card>
      <div className="mt-5 flex justify-center">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[13px] text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-gold"
        >
          <span aria-hidden="true">←</span> {BIRTH.back}
        </button>
      </div>
    </section>
  );
}
