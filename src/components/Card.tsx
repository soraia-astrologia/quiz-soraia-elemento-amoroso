export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-[28px] border border-line bg-gradient-to-b from-card to-black ${className}`}>
      {children}
    </div>
  );
}
