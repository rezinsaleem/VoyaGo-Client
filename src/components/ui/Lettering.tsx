import type { ReactNode } from 'react';
import { useArmedReveal } from './useArmedReveal';

type Level = 'h1' | 'h2' | 'h3';

interface Props {
  as?: Level;
  children: ReactNode;
  className?: string;
  id?: string;
}

const HIDDEN = { clipPath: 'inset(0 100% 0 0)' };
const SHOWN = { clipPath: 'inset(0 0% 0 0)' };

/**
 * A signwriter's heading: Teko capitals that brush in left-to-right the first
 * time they scroll into view. Visible by default; see useArmedReveal.
 */
export default function Lettering({ as: Tag = 'h2', children, className = '', id }: Props) {
  const ref = useArmedReveal<HTMLHeadingElement>(HIDDEN, SHOWN, { duration: 0.9 });
  return (
    <Tag ref={ref} id={id} className={`letter ${className}`}>
      {children}
    </Tag>
  );
}
