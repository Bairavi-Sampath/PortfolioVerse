import { motion, type Variants } from 'motion/react';
import type { ReactNode } from 'react';
import { ANIMATION_EASE, fadeUp, VIEWPORT_CONFIG } from '../lib/animations';

interface RevealProps {
  children: ReactNode;
  variants?: Variants;
  delay?: number;
  className?: string;
}

/**
 * Reusable scroll-triggered reveal wrapper.
 * Animates only transform and opacity once when entering the viewport.
 */
export function Reveal({
  children,
  variants = fadeUp,
  delay = 0,
  className,
}: RevealProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_CONFIG}
      variants={variants}
      transition={delay > 0 ? { delay, ease: ANIMATION_EASE } : undefined}
      className={className}
    >
      {children}
    </motion.div>
  );
}
