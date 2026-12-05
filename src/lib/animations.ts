import type { Variants } from 'motion/react';

/**
 * Shared animation tokens for consistent, performant motion across the portfolio.
 * Tweak durations, easing, or stagger values here to adjust global animation feel.
 */
export const ANIMATION_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const ANIMATION_DURATION = {
  fast: 0.32,
  normal: 0.5,
  slow: 0.68,
} as const;

export const ANIMATION_STAGGER = {
  tight: 0.08,
  normal: 0.1,
  relaxed: 0.14,
} as const;

export const VIEWPORT_CONFIG = {
  once: true,
  amount: 0.2,
} as const;

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: ANIMATION_DURATION.normal,
      ease: ANIMATION_EASE,
    },
  },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: ANIMATION_DURATION.normal,
      ease: ANIMATION_EASE,
    },
  },
};

export const slideInLeft: Variants = {
  hidden: { opacity: 0, x: -24 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: ANIMATION_DURATION.slow,
      ease: ANIMATION_EASE,
    },
  },
};

export const slideInRight: Variants = {
  hidden: { opacity: 0, x: 24 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: ANIMATION_DURATION.slow,
      ease: ANIMATION_EASE,
    },
  },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: ANIMATION_DURATION.normal,
      ease: ANIMATION_EASE,
    },
  },
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: ANIMATION_STAGGER.normal,
      delayChildren: 0.04,
    },
  },
};
