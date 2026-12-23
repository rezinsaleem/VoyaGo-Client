import type { ReactNode } from 'react';
import { useArmedReveal } from './useArmedReveal';

const HIDDEN = { opacity: 0, transform: 'translateY(28px)' };
const SHOWN = { opacity: 1, transform: 'translateY(0px)' };

/** A panel settling onto the board as it scrolls into view (visible by default). */
export default function Reveal({
  children,
  className = '',
  delay = 0,
  as: Tag = 'div',
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: 'div' | 'li' | 'section';
}) {
  const ref = useArmedReveal<HTMLElement>(HIDDEN, SHOWN, { duration: 0.7, delay });
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} className={className}>
      {children}
    </Tag>
  );
}
