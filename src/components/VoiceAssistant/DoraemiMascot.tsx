import { motion, useReducedMotion } from 'motion/react';
import { memo } from 'react';
import type { VoiceAssistantState } from '../../data/voiceAssistantData';
import { ANIMATION_EASE } from '../../lib/animations';

export interface DoraemiMascotProps {
  isHovered: boolean;
  state: VoiceAssistantState;
}

const STRIDE_DURATION = 0.9;
const STEP_BOUNCE_DURATION = STRIDE_DURATION / 2;

/**
 * Compact 3D-style SVG robot mascot ("Doraemi") walking in place on top of the gold orb.
 * Purely decorative (aria-hidden & pointer-events-none) so the orb remains the clickable button.
 */
export const DoraemiMascot = memo(function DoraemiMascot({
  isHovered,
  state,
}: DoraemiMascotProps) {
  const prefersReducedMotion = useReducedMotion();

  const isListening = state === 'listening';
  const isSpeaking = state === 'speaking';
  const isError = state === 'error';
  const isWalking =
    !prefersReducedMotion &&
    !isHovered &&
    !isListening &&
    !isSpeaking &&
    !isError;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -top-[46px] left-1/2 z-20 -translate-x-1/2 sm:-top-[54px]"
    >
      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : isHovered
              ? { y: -4, scale: 1.07 }
              : isWalking
                ? { y: [0, -3.5, 0], scale: 1 }
                : isSpeaking
                  ? { y: [0, -1.5, 0], scale: 1.02 }
                  : isListening
                    ? { y: -1.5, scale: 1.02 }
                    : { y: 0, scale: 1 }
        }
        transition={
          isHovered
            ? { duration: 0.25, ease: ANIMATION_EASE }
            : isWalking
              ? { duration: STEP_BOUNCE_DURATION, repeat: Infinity, ease: 'easeInOut' }
              : isSpeaking
                ? { duration: 0.8, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 0.3, ease: ANIMATION_EASE }
        }
        className="drop-shadow-[0_5px_12px_rgba(0,0,0,0.35)]"
      >
        <svg
          viewBox="0 0 72 74"
          className="h-[56px] w-[62px] sm:h-[66px] sm:w-[74px]"
          fill="none"
        >
          <defs>
            {/* 3D White/Cream Shell Shading */}
            <radialGradient id="doraemi-shell" cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="62%" stopColor="#F5F0E6" />
              <stop offset="100%" stopColor="#D3C6B0" />
            </radialGradient>

            {/* 3D Gold Trim, Antenna & Accents */}
            <radialGradient id="doraemi-gold" cx="35%" cy="30%" r="72%">
              <stop offset="0%" stopColor="#FFE98A" />
              <stop offset="50%" stopColor="#FFC400" />
              <stop offset="100%" stopColor="#C97600" />
            </radialGradient>

            {/* Glossy Dark Digital Visor */}
            <linearGradient id="doraemi-visor" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#27272A" />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>
          </defs>

          {/* Left Leg & Foot */}
          <motion.g
            style={{ transformBox: 'fill-box', transformOrigin: 'top center' }}
            animate={
              isWalking
                ? { rotate: [-24, 24, -24], y: [0, -3.5, 0] }
                : { rotate: 0, y: 0 }
            }
            transition={
              isWalking
                ? { duration: STRIDE_DURATION, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 0.25 }
            }
          >
            <rect
              x="24.5"
              y="55"
              width="7.5"
              height="9"
              rx="3.5"
              fill="url(#doraemi-shell)"
              stroke="#D8A938"
              strokeWidth="0.9"
            />
            <ellipse
              cx="28"
              cy="65.5"
              rx="6.2"
              ry="3.8"
              fill="url(#doraemi-gold)"
              stroke="#9A5B00"
              strokeWidth="0.8"
            />
          </motion.g>

          {/* Right Leg & Foot (180deg out of phase) */}
          <motion.g
            style={{ transformBox: 'fill-box', transformOrigin: 'top center' }}
            animate={
              isWalking
                ? { rotate: [24, -24, 24], y: [-3.5, 0, -3.5] }
                : { rotate: 0, y: 0 }
            }
            transition={
              isWalking
                ? { duration: STRIDE_DURATION, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 0.25 }
            }
          >
            <rect
              x="40"
              y="55"
              width="7.5"
              height="9"
              rx="3.5"
              fill="url(#doraemi-shell)"
              stroke="#D8A938"
              strokeWidth="0.9"
            />
            <ellipse
              cx="44"
              cy="65.5"
              rx="6.2"
              ry="3.8"
              fill="url(#doraemi-gold)"
              stroke="#9A5B00"
              strokeWidth="0.8"
            />
          </motion.g>

          {/* Left Arm (swings opposite to left leg) */}
          <motion.g
            style={{ transformBox: 'fill-box', transformOrigin: 'top center' }}
            animate={
              prefersReducedMotion
                ? undefined
                : isWalking
                  ? { rotate: [22, -22, 22] }
                  : isSpeaking
                    ? { rotate: [-8, 12, -8] }
                    : { rotate: 0 }
            }
            transition={
              isWalking
                ? { duration: STRIDE_DURATION, repeat: Infinity, ease: 'easeInOut' }
                : isSpeaking
                  ? { duration: 0.9, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 0.25 }
            }
          >
            <rect
              x="12.5"
              y="43"
              width="7"
              height="12"
              rx="3.5"
              fill="url(#doraemi-shell)"
              stroke="#D8A938"
              strokeWidth="0.9"
            />
            <circle cx="16" cy="55.5" r="3.4" fill="url(#doraemi-gold)" />
          </motion.g>

          {/* Right Arm (swings opposite to right leg, waves playfully on hover) */}
          <motion.g
            style={{ transformBox: 'fill-box', transformOrigin: 'top center' }}
            animate={
              prefersReducedMotion
                ? undefined
                : isHovered
                  ? { rotate: [-18, -62, -18, -62, -18] }
                  : isWalking
                    ? { rotate: [-22, 22, -22] }
                    : isSpeaking
                      ? { rotate: [10, -14, 10] }
                      : { rotate: 0 }
            }
            transition={
              isHovered
                ? { duration: 0.9, repeat: Infinity, ease: 'easeInOut' }
                : isWalking
                  ? { duration: STRIDE_DURATION, repeat: Infinity, ease: 'easeInOut' }
                  : isSpeaking
                    ? { duration: 0.9, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 0.25 }
            }
          >
            <rect
              x="52.5"
              y="43"
              width="7"
              height="12"
              rx="3.5"
              fill="url(#doraemi-shell)"
              stroke="#D8A938"
              strokeWidth="0.9"
            />
            <circle cx="56" cy="55.5" r="3.4" fill="url(#doraemi-gold)" />
          </motion.g>

          {/* Compact Rounded Torso */}
          <rect
            x="20"
            y="41.5"
            width="32"
            height="16.5"
            rx="8.2"
            fill="url(#doraemi-shell)"
            stroke="#E5B94C"
            strokeWidth="1"
          />
          <rect x="28" y="45.5" width="16" height="7" rx="3.5" fill="url(#doraemi-gold)" />
          <circle cx="36" cy="49" r="2" fill="#18181B" />

          {/* Head Group (synchronized tilt with walking cycle) */}
          <motion.g
            style={{ transformBox: 'fill-box', transformOrigin: 'bottom center' }}
            animate={
              prefersReducedMotion
                ? undefined
                : isHovered
                  ? { rotate: 6 }
                  : isWalking
                    ? { rotate: [-4, 4, -4] }
                    : isSpeaking
                      ? { rotate: [-3, 3, -3] }
                      : isListening
                        ? { rotate: -4 }
                        : { rotate: 0 }
            }
            transition={
              isWalking
                ? { duration: STRIDE_DURATION, repeat: Infinity, ease: 'easeInOut' }
                : isSpeaking
                  ? { duration: 1.0, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 0.25 }
            }
          >
            {/* Antenna Stem & Glowing Gold Tip */}
            <motion.g
              style={{ transformBox: 'fill-box', transformOrigin: 'bottom center' }}
              animate={
                prefersReducedMotion
                  ? undefined
                  : isWalking
                    ? { y: [0, -1.8, 0] }
                    : { y: 0 }
              }
              transition={
                isWalking
                  ? { duration: STEP_BOUNCE_DURATION, repeat: Infinity, ease: 'easeInOut' }
                  : undefined
              }
            >
              <line
                x1="36"
                y1="13"
                x2="36"
                y2="6"
                stroke="#C97600"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <motion.circle
                cx="36"
                cy="4.8"
                r="3.4"
                fill="url(#doraemi-gold)"
                animate={
                  prefersReducedMotion
                    ? undefined
                    : isListening
                      ? { scale: [1, 1.38, 1], opacity: [0.85, 1, 0.85] }
                      : { scale: [1, 1.12, 1], opacity: [0.78, 1, 0.78] }
                }
                transition={{
                  duration: isListening ? 0.85 : 1.8,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            </motion.g>

            {/* Gold & Black Headphone Earcups */}
            <rect x="8" y="22.5" width="6.5" height="14" rx="3.2" fill="url(#doraemi-gold)" />
            <rect x="9.8" y="25" width="3" height="9" rx="1.5" fill="#18181B" />
            <rect x="57.5" y="22.5" width="6.5" height="14" rx="3.2" fill="url(#doraemi-gold)" />
            <rect x="59.2" y="25" width="3" height="9" rx="1.5" fill="#18181B" />

            {/* Gold Headband Accent */}
            <path
              d="M19 17.5C24 12.6 48 12.6 53 17.5"
              stroke="url(#doraemi-gold)"
              strokeWidth="2.8"
              strokeLinecap="round"
            />

            {/* Main Rounded 3D Helmet */}
            <rect
              x="12.5"
              y="15"
              width="47"
              height="29.5"
              rx="14.7"
              fill="url(#doraemi-shell)"
              stroke="#E5B94C"
              strokeWidth="1.1"
            />

            {/* White Top Specular Highlight */}
            <ellipse cx="29" cy="18.5" rx="10.5" ry="2.4" fill="#FFFFFF" fillOpacity="0.68" />

            {/* Dark Digital Face Visor */}
            <rect
              x="17.5"
              y="19.8"
              width="37"
              height="20.5"
              rx="10.2"
              fill="url(#doraemi-visor)"
              stroke={isError ? '#FB7185' : '#FACC15'}
              strokeOpacity={isError ? 0.65 : 0.4}
              strokeWidth="0.9"
            />

            {/* Visor Top Reflection */}
            <path
              d="M23 22H49"
              stroke="#FFFFFF"
              strokeOpacity="0.24"
              strokeWidth="1.2"
              strokeLinecap="round"
            />

            {/* Happy Curved Gold Eyes (gentle glow when listening, natural blink otherwise) */}
            <motion.g
              style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
              animate={
                prefersReducedMotion
                  ? undefined
                  : isListening
                    ? { scale: [1, 1.1, 1], opacity: [0.85, 1, 0.85] }
                    : { scaleY: [1, 1, 0.1, 1, 1] }
              }
              transition={
                isListening
                  ? { duration: 1.1, repeat: Infinity, ease: 'easeInOut' }
                  : {
                      duration: 4.2,
                      times: [0, 0.44, 0.48, 0.52, 1],
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }
              }
            >
              <path
                d="M24 29C25 26.2 28.5 26.2 29.5 29"
                stroke={isError ? '#FDA4AF' : '#FFD54F'}
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M42.5 29C43.5 26.2 47 26.2 48 29"
                stroke={isError ? '#FDA4AF' : '#FFD54F'}
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </motion.g>

            {/* Mouth: Concerned curve on error, animated when speaking, friendly smile otherwise */}
            {isError ? (
              <path
                d="M32.5 35.2C34.2 33.4 37.8 33.4 39.5 35.2"
                stroke="#FDA4AF"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
            ) : (
              <motion.path
                d="M32.5 33.2C34 35.2 38 35.2 39.5 33.2"
                stroke="#FFD54F"
                strokeWidth="2"
                strokeLinecap="round"
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                animate={
                  prefersReducedMotion || !isSpeaking
                    ? { scaleY: 1 }
                    : { scaleY: [0.6, 1.5, 0.7, 1.4, 0.6] }
                }
                transition={
                  isSpeaking && !prefersReducedMotion
                    ? { duration: 0.6, repeat: Infinity, ease: 'easeInOut' }
                    : undefined
                }
              />
            )}
          </motion.g>
        </svg>
      </motion.div>
    </div>
  );
});
