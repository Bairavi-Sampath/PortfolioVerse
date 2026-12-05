import { motion, useReducedMotion, type Variants } from 'motion/react';
import { ANIMATION_EASE } from '../lib/animations';

export type AnimatedTextTag = 'h1' | 'h2' | 'h3' | 'p' | 'span';
export type AnimatedTextMode = 'words' | 'chars';

interface AnimatedTextProps {
  text: string;
  as?: AnimatedTextTag;
  mode?: AnimatedTextMode;
  delay?: number;
  className?: string;
}

/**
 * Stagger speeds for word and character reveal modes.
 * Adjust these values to speed up or slow down text entrance animations.
 */
export const TEXT_STAGGER = {
  words: 0.06,
  chars: 0.03,
} as const;

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: ANIMATION_EASE,
    },
  },
};

export function AnimatedText({
  text,
  as = 'h2',
  mode = 'words',
  delay = 0,
  className = '',
}: AnimatedTextProps) {
  const prefersReducedMotion = useReducedMotion();
  const Tag = as;

  if (prefersReducedMotion) {
    return <Tag className={className}>{text}</Tag>;
  }

  const words = text.split(' ');
  const stagger = mode === 'chars' ? TEXT_STAGGER.chars : TEXT_STAGGER.words;

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: stagger,
        delayChildren: delay,
      },
    },
  };

  return (
    <Tag aria-label={text} className={className}>
      <motion.span
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        className="inline"
      >
        {words.map((word, wordIndex) => (
          <span key={`${word}-${wordIndex}`} aria-hidden="true">
            {mode === 'words' ? (
              <motion.span variants={itemVariants} className="inline-block">
                {word}
              </motion.span>
            ) : (
              <span className="inline-block whitespace-nowrap">
                {Array.from(word).map((char, charIndex) => (
                  <motion.span
                    key={`${char}-${charIndex}`}
                    variants={itemVariants}
                    className="inline-block"
                  >
                    {char}
                  </motion.span>
                ))}
              </span>
            )}
            {wordIndex < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}
