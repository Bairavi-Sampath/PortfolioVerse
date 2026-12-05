import { animate, useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { ANIMATION_EASE } from '../lib/animations';

interface CountUpProps {
  to: number;
  suffix?: string;
  duration?: number;
  decimals?: number;
}

/**
 * Default count-up duration in seconds.
 */
export const DEFAULT_COUNTUP_DURATION = 1.5;

export function CountUp({
  to,
  suffix = '',
  duration = DEFAULT_COUNTUP_DURATION,
  decimals = 0,
}: CountUpProps) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });
  const [displayValue, setDisplayValue] = useState<string>(
    prefersReducedMotion ? to.toFixed(decimals) : (0).toFixed(decimals),
  );

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayValue(to.toFixed(decimals));
      return;
    }

    if (!isInView) return;

    const controls = animate(0, to, {
      duration,
      ease: ANIMATION_EASE,
      onUpdate: (latest) => {
        setDisplayValue(latest.toFixed(decimals));
      },
    });

    return () => controls.stop();
  }, [isInView, to, duration, decimals, prefersReducedMotion]);

  return (
    <span ref={ref}>
      {displayValue}
      {suffix}
    </span>
  );
}
