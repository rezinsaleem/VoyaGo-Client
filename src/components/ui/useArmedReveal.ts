import {
  useAnimate,
  useInView,
  useReducedMotion,
  type DOMKeyframesDefinition,
} from 'framer-motion';
import { useEffect, useLayoutEffect, useRef } from 'react';

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Content is painted visible. Only an element that starts below the fold, with
 * motion allowed, is set to `hidden` before the first paint and animated to
 * `shown` once it scrolls into view. Anything already on screen, printed, or
 * captured without scrolling is never hidden by this.
 */
export function useArmedReveal<T extends Element>(
  hidden: DOMKeyframesDefinition,
  shown: DOMKeyframesDefinition,
  { duration = 0.8, delay = 0 } = {},
) {
  const reduce = useReducedMotion();
  const [scope, animate] = useAnimate<T>();
  const inView = useInView(scope, { once: true, margin: '0px 0px -8% 0px' });
  const armed = useRef(false);

  useLayoutEffect(() => {
    const el = scope.current;
    if (reduce || !el || el.getBoundingClientRect().top < window.innerHeight) return;
    armed.current = true;
    animate(el, hidden, { duration: 0 });
    // Arm once, at mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (inView && armed.current) {
      armed.current = false;
      animate(scope.current, shown, { duration, delay, ease: EASE });
    }
  }, [inView, animate, scope, shown, duration, delay]);

  return scope;
}
