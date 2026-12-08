import type { InputHTMLAttributes, ReactNode } from 'react';

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string | null;
  prefix?: string;
}

export function Field({ id, label, hint, error, prefix, className = '', ...rest }: FieldProps) {
  const errId = `${id}-error`;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[13px] text-ink">
        {label} {hint && <span className="text-muted">{hint}</span>}
      </label>
      <div
        className={`flex items-center rounded-xl border bg-black/60 transition focus-within:border-gold ${
          error ? 'border-[#E8836B]' : 'border-line'
        } ${rest.disabled ? 'opacity-50' : ''}`}
      >
        {prefix && <span className="pl-4 text-[15px] text-muted" aria-hidden="true">{prefix}</span>}
        <input
          id={id}
          className={`min-h-12 w-full rounded-xl bg-transparent px-4 text-[16px] text-ink placeholder:text-[#8F857B] focus:outline-none ${prefix ? 'pl-1' : ''}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errId : undefined}
          {...rest}
        />
      </div>
      {error && (
        <p id={errId} className="mt-1.5 text-[13px] text-[#F0A08C]">
          {error}
        </p>
      )}
    </div>
  );
}

interface CheckProps {
  id: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  children: ReactNode;
  error?: string | null;
  required?: boolean;
}

export function Check({ id, checked, onChange, children, error, required }: CheckProps) {
  const errId = `${id}-error`;
  return (
    <div>
      <div className="flex items-start gap-3">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errId : undefined}
          className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer appearance-none rounded-[5px] border border-white/50 bg-black transition checked:border-gold checked:bg-gold bg-center bg-no-repeat checked:bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 16 16%22><path d=%22M3.5 8.5l3 3 6-7%22 fill=%22none%22 stroke=%22black%22 stroke-width=%222%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22/></svg>')] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        />
        <label htmlFor={id} className="cursor-pointer text-[13px] leading-snug text-ink/90">
          {children}
        </label>
      </div>
      {error && (
        <p id={errId} className="ml-8 mt-1 text-[13px] text-[#F0A08C]">
          {error}
        </p>
      )}
    </div>
  );
}
