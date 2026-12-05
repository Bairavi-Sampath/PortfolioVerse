import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { VoiceAssistantState } from '../../data/voiceAssistantData';
import { ANIMATION_EASE } from '../../lib/animations';

export type LivingOrbState = 'idle' | 'listening' | 'thinking' | 'speaking';

/**
 * Orb tuning constants:
 * - ORB_BREATH_DURATION: seconds for one idle breathing cycle
 * - ORB_GLOW_COLOR: Tailwind color classes for the orb's outer glow
 */
export const ORB_BREATH_DURATION = 5;
export const ORB_GLOW_COLOR = 'bg-amber-500/25 dark:bg-yellow-400/25';

export interface VoiceOrbProps {
  state: VoiceAssistantState;
}

const STATE_ARIA_LABELS: Record<VoiceAssistantState, string> = {
  idle: 'Doraemi is idle and ready',
  listening: 'Doraemi is listening to your microphone',
  processing: 'Doraemi is thinking',
  speaking: 'Doraemi is speaking a response',
  error: 'Doraemi encountered an error',
};

function mapToOrbState(state: VoiceAssistantState): LivingOrbState {
  if (state === 'processing') return 'thinking';
  if (state === 'listening' || state === 'speaking') return state;
  return 'idle';
}

export function VoiceOrb({ state }: VoiceOrbProps) {
  const prefersReducedMotion = useReducedMotion();
  const orbState = mapToOrbState(state);
  const isError = state === 'error';

  const coreAnimate = prefersReducedMotion
    ? { opacity: orbState === 'thinking' ? 0.85 : 1 }
    : orbState === 'listening'
      ? { scale: [1, 1.05, 1], opacity: 1 }
      : orbState === 'thinking'
        ? { scale: [0.98, 1.01, 0.98], opacity: 0.84 }
        : orbState === 'speaking'
          ? { scale: [1, 1.06, 0.99, 1.05, 1], opacity: 1 }
          : { scale: [1, 1.04, 1], opacity: 1 };

  const coreTransition = prefersReducedMotion
    ? { duration: 0.2 }
    : orbState === 'idle'
      ? { duration: ORB_BREATH_DURATION, repeat: Infinity, ease: 'easeInOut' as const }
      : { duration: 1.6, repeat: Infinity, ease: 'easeInOut' as const };

  return (
    <div
      role="status"
      aria-label={STATE_ARIA_LABELS[state]}
      className="relative flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28"
    >
      {/* Ambient Soft Backdrop Glow */}
      <motion.span
        aria-hidden="true"
        animate={
          prefersReducedMotion
            ? { opacity: 0.6 }
            : {
                opacity: orbState === 'speaking' ? [0.55, 0.95, 0.55] : [0.45, 0.78, 0.45],
                scale: orbState === 'speaking' ? [0.96, 1.1, 0.96] : [0.98, 1.05, 0.98],
              }
        }
        transition={
          prefersReducedMotion
            ? { duration: 0.2 }
            : { duration: ORB_BREATH_DURATION, repeat: Infinity, ease: 'easeInOut' }
        }
        className={`pointer-events-none absolute -inset-3 rounded-full blur-xl transition-colors duration-400 ${
          isError ? 'bg-rose-500/25 dark:bg-rose-500/30' : ORB_GLOW_COLOR
        }`}
      />

      {/* Listening: Three Staggered Expanding Ring Outlines */}
      <AnimatePresence>
        {!prefersReducedMotion && orbState === 'listening' && (
          <motion.span
            key="listening-rings"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
          >
            {[0, 0.65, 1.3].map((delay) => (
              <motion.span
                key={delay}
                initial={{ scale: 0.95, opacity: 0.55 }}
                animate={{ scale: [0.95, 1.55], opacity: [0.55, 0] }}
                transition={{ duration: 1.95, delay, repeat: Infinity, ease: 'easeOut' }}
                className="absolute inset-0 rounded-full border border-amber-500/70 dark:border-yellow-400/70"
              />
            ))}
          </motion.span>
        )}
      </AnimatePresence>

      {/* Main Glowing Orb */}
      <motion.div
        animate={coreAnimate}
        transition={coreTransition}
        className={`relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border shadow-lg transition-colors duration-400 sm:h-24 sm:w-24 ${
          isError
            ? 'border-rose-500/60 bg-gradient-to-br from-rose-500/80 via-amber-600/80 to-zinc-900 shadow-[0_0_24px_rgba(244,63,94,0.3)]'
            : 'border-amber-400/70 dark:border-yellow-300/60 bg-gradient-to-br from-amber-400 via-amber-500 to-amber-700 dark:from-yellow-300 dark:via-amber-500 dark:to-amber-800 shadow-[0_0_28px_rgba(245,158,11,0.38)] dark:shadow-[0_0_32px_rgba(250,204,21,0.32)]'
        }`}
      >
        {/* Thinking: Slowly Rotating Inner Gradient Layer (6s per turn) */}
        <motion.span
          aria-hidden="true"
          animate={
            prefersReducedMotion
              ? { opacity: 0.35 }
              : orbState === 'thinking'
                ? { rotate: 360, opacity: 0.75 }
                : { rotate: 0, opacity: 0.25 }
          }
          transition={
            orbState === 'thinking' && !prefersReducedMotion
              ? {
                  rotate: { duration: 6, repeat: Infinity, ease: 'linear' },
                  opacity: { duration: 0.4 },
                }
              : { duration: 0.4, ease: ANIMATION_EASE }
          }
          className="pointer-events-none absolute -inset-2 rounded-full bg-gradient-to-tr from-transparent via-white/35 to-amber-200/45"
        />

        {/* Idle: Soft Drifting Inner Highlight */}
        <motion.span
          aria-hidden="true"
          animate={
            prefersReducedMotion || orbState !== 'idle'
              ? { x: 0, y: 0 }
              : { x: [-3, 3, -3], y: [-2, 2, -2] }
          }
          transition={
            prefersReducedMotion || orbState !== 'idle'
              ? { duration: 0.4 }
              : { duration: 6, repeat: Infinity, ease: 'easeInOut' }
          }
          className="pointer-events-none absolute inset-1.5 rounded-full bg-gradient-to-b from-white/40 via-transparent to-black/20"
        />

        {/* Speaking: 5 Thin Vertical Gold Bars in Rhythm */}
        <AnimatePresence mode="wait">
          {orbState === 'speaking' ? (
            <motion.span
              key="speaking-bars"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.4 }}
              aria-hidden="true"
              className="relative z-10 flex h-8 items-center gap-1"
            >
              {[0, 0.12, 0.24, 0.12, 0].map((delay, idx) => (
                <motion.span
                  key={idx}
                  animate={
                    prefersReducedMotion
                      ? { scaleY: 0.7 }
                      : { scaleY: [0.35, 1, 0.5, 0.95, 0.35] }
                  }
                  transition={
                    prefersReducedMotion
                      ? undefined
                      : { duration: 1.05, delay, repeat: Infinity, ease: 'easeInOut' }
                  }
                  className="h-7 w-[2.5px] origin-center rounded-full bg-amber-100 shadow-[0_0_6px_rgba(255,255,255,0.6)]"
                />
              ))}
            </motion.span>
          ) : (
            <motion.span
              key="inner-core-ring"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              aria-hidden="true"
              className="pointer-events-none relative z-10 h-8 w-8 rounded-full border border-white/40 bg-white/15 backdrop-blur-xs sm:h-10 sm:w-10"
            />
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
