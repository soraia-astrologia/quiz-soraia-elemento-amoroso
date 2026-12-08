import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'link';

const base =
  'inline-flex items-center justify-center gap-2 font-sans transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold disabled:opacity-60 disabled:cursor-not-allowed';

const variants: Record<Variant, string> = {
  primary:
    'rounded-full bg-white px-7 py-3.5 text-[14px] font-bold uppercase tracking-wide text-[#0A0A0A] min-h-12 hover:shadow-[0_8px_30px_-6px_rgba(212,162,74,0.55)] active:scale-[0.97]',
  secondary:
    'rounded-full border border-white/50 bg-transparent px-6 py-3 text-[13px] font-bold uppercase tracking-wide text-ink min-h-12 hover:border-gold hover:text-white active:scale-[0.97]',
  link: 'rounded-sm px-1 py-2 text-[14px] font-normal text-muted underline underline-offset-4 decoration-gold/60 hover:text-ink',
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  full?: boolean;
}

export function Button({ variant = 'primary', full, className = '', type = 'button', ...rest }: Props) {
  return <button type={type} className={`${base} ${variants[variant]} ${full ? 'w-full' : ''} ${className}`} {...rest} />;
}

/** Mesmo visual do botão, para links reais (ex.: abrir o Direct). */
export function ButtonLink({
  variant = 'primary',
  full,
  className = '',
  ...rest
}: React.AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: Variant; full?: boolean }) {
  return <a className={`${base} ${variants[variant]} ${full ? 'w-full' : ''} ${className}`} {...rest} />;
}
