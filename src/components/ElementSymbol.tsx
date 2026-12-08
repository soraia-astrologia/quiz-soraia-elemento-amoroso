import { ELEMENT_LABEL, type Element } from '../content/quiz';
import { SYMBOLS, strokeToPath } from '../lib/symbols';

interface Props {
  element: Element;
  size?: number;
  strokeWidth?: number;
  className?: string;
  /** Sem rótulo, o símbolo é decorativo (aria-hidden). */
  label?: boolean;
}

export function ElementSymbol({ element, size = 40, strokeWidth = 1.5, className, label = false }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label ? ELEMENT_LABEL[element] : undefined}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {SYMBOLS[element].map((s, i) => (
        <path
          key={i}
          d={strokeToPath(s)}
          stroke="var(--color-gold)"
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}
