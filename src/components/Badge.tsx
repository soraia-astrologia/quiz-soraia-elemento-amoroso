export function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/60 py-1.5 pl-3.5 pr-2 text-[11px] font-normal tracking-wide text-ink">
      {children}
      <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full border border-gold bg-gold/30" />
    </span>
  );
}
