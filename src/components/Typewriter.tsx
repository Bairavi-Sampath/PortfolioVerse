import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';

interface TypewriterProps {
  texts: readonly string[];
  typingSpeed?: number;
  deletingSpeed?: number;
  pauseDuration?: number;
  loop?: boolean;
  className?: string;
}

/**
 * Default typewriter timing configuration (in milliseconds).
 */
export const TYPEWRITER_TIMING = {
  typingSpeed: 65,
  deletingSpeed: 38,
  pauseDuration: 1800,
} as const;

export function Typewriter({
  texts,
  typingSpeed = TYPEWRITER_TIMING.typingSpeed,
  deletingSpeed = TYPEWRITER_TIMING.deletingSpeed,
  pauseDuration = TYPEWRITER_TIMING.pauseDuration,
  loop = true,
  className = '',
}: TypewriterProps) {
  const prefersReducedMotion = useReducedMotion();
  const [textIndex, setTextIndex] = useState(0);
  const [displayed, setDisplayed] = useState(prefersReducedMotion ? (texts[0] ?? '') : '');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion || texts.length === 0) {
      setDisplayed(texts[0] ?? '');
      return;
    }

    const currentFull = texts[textIndex] ?? '';

    if (!isDeleting && displayed === currentFull) {
      if (!loop && textIndex === texts.length - 1) {
        return;
      }
      const pauseTimer = window.setTimeout(() => {
        setIsDeleting(true);
      }, pauseDuration);
      return () => window.clearTimeout(pauseTimer);
    }

    if (isDeleting && displayed === '') {
      setIsDeleting(false);
      setTextIndex((prev) => (prev + 1) % texts.length);
      return;
    }

    const stepDelay = isDeleting ? deletingSpeed : typingSpeed;
    const timer = window.setTimeout(() => {
      if (isDeleting) {
        setDisplayed((prev) => prev.slice(0, -1));
      } else {
        setDisplayed(currentFull.slice(0, displayed.length + 1));
      }
    }, stepDelay);

    return () => window.clearTimeout(timer);
  }, [
    displayed,
    isDeleting,
    textIndex,
    texts,
    typingSpeed,
    deletingSpeed,
    pauseDuration,
    loop,
    prefersReducedMotion,
  ]);

  if (prefersReducedMotion) {
    return <span className={className}>{texts[0] ?? ''}</span>;
  }

  const longestText = texts.reduce(
    (longest, current) => (current.length > longest.length ? current : longest),
    texts[0] ?? '',
  );

  return (
    <span className={`grid ${className}`} aria-label={texts[textIndex] ?? ''}>
      {/* Spacer reserves exact wrapped height/width across all breakpoints in normal flow */}
      <span
        aria-hidden="true"
        className="invisible select-none break-words"
        style={{ gridArea: '1 / 1' }}
      >
        {longestText}
      </span>
      <span
        aria-hidden="true"
        className="break-words"
        style={{ gridArea: '1 / 1' }}
      >
        {displayed}
        <motion.span
          aria-hidden="true"
          animate={{ opacity: [1, 0, 1] }}
          transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
          className="ml-0.5 inline-block h-[0.9em] w-[2px] bg-current align-middle"
        />
      </span>
    </span>
  );
}
