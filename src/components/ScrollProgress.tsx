import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';

/**
 * Thin scroll progress indicator pinned to the top edge of the viewport.
 * Uses GPU-accelerated scaleX transform and respects prefers-reduced-motion.
 */
export function ScrollProgress() {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] origin-left bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 dark:from-amber-400 dark:via-yellow-400 dark:to-yellow-300"
    />
  );
}
