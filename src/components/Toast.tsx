/** Região viva: leitores de tela anunciam a mensagem. */
export function Toast({ message }: { message: string | null }) {
  return (
    <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      {message && (
        <div className="animate-enter rounded-full border border-gold/70 bg-[#140904] px-5 py-3 text-center text-[14px] text-ink shadow-[0_10px_40px_-10px_rgba(212,162,74,0.5)]">
          {message}
        </div>
      )}
    </div>
  );
}
