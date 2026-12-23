import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

type Level = 'h1' | 'h2' | 'h3';
const MOTION = { h1: motion.h1, h2: motion.h2, h3: motion.h3 };

interface Props {
  as?: Level;
  children: ReactNode;
  className?: string;
  id?: string;
}

/**
 * A signwriter's heading: Teko capitals that brush in left-to-right the first
 * time they scroll into view. Fully visible without motion.
 */
export default function Lettering({ as = 'h2', children, className = '', id }: Props) {
  const reduce = useReducedMotion();
  const Tag = MOTION[as];
  return (
    <Tag
      id={id}
      className={`letter ${className}`}
      initial={reduce ? false : { clipPath: 'inset(0 100% 0 0)' }}
      whileInView={{ clipPath: 'inset(0 0% 0 0)' }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </Tag>
  );
}
