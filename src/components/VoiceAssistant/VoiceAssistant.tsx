import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { VOICE_MESSAGES, type VoiceAssistantState } from '../../data/voiceAssistantData';
import {
  useSpeechRecognition,
  type SpeechRecognitionErrorKind,
} from '../../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis';
import { ANIMATION_EASE } from '../../lib/animations';
import {
  createConversationContext,
  resetConversationContext,
  type ConversationContext,
} from '../../services/conversationManager';
import { resolveVoiceIntent } from '../../services/voiceIntentEngine';
import { DoraemiMascot } from './DoraemiMascot';
import { VoiceControls } from './VoiceControls';
import { VoiceOrb } from './VoiceOrb';

/**
 * Floating launcher tuning constants:
 * - LAUNCHER_SIZE_CLASSES: responsive orb diameter (60px mobile, 68px desktop)
 * - LAUNCHER_FLOAT_DURATION: seconds per vertical floating cycle
 * - LAUNCHER_LABEL: text shown inside the hover/focus/nudge pill
 */
export const LAUNCHER_SIZE_CLASSES = 'h-[60px] w-[60px] sm:h-[68px] sm:w-[68px]';
export const LAUNCHER_FLOAT_DURATION = 4;
export const LAUNCHER_LABEL = 'Ask me about Bairavi';

const NUDGE_STORAGE_KEY = 'portfolio-voice-nudge-shown';

const WAVEFORM_BARS = [
  { x: 6, y1: 12, y2: 20, delay: 0 },
  { x: 11, y1: 8, y2: 24, delay: 0.12 },
  { x: 16, y1: 5, y2: 27, delay: 0.24 },
  { x: 21, y1: 9, y2: 23, delay: 0.36 },
  { x: 26, y1: 13, y2: 19, delay: 0.48 },
] as const;

export function VoiceAssistant() {
  const prefersReducedMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpenedOnce, setHasOpenedOnce] = useState(false);
  const [showNudge, setShowNudge] = useState(false);
  const [isLauncherHovered, setIsLauncherHovered] = useState(false);
  const [isLauncherFocused, setIsLauncherFocused] = useState(false);
  const [assistantState, setAssistantState] = useState<VoiceAssistantState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasConversation, setHasConversation] = useState(false);
  const [canHover, setCanHover] = useState(false);

  const contextRef = useRef<ConversationContext>(createConversationContext());
  const isClosedRef = useRef(true);
  const isProcessingRef = useRef(false);
  const nudgeTriggeredRef = useRef(false);

  // Magnetic pull for desktop launcher (max 6px)
  const magX = useMotionValue(0);
  const magY = useMotionValue(0);
  const springMagX = useSpring(magX, { stiffness: 260, damping: 20 });
  const springMagY = useSpring(magY, { stiffness: 260, damping: 20 });

  // Cursor radial spotlight inside the glass panel
  const spotX = useMotionValue(160);
  const spotY = useMotionValue(160);
  const springSpotX = useSpring(spotX, { stiffness: 220, damping: 26 });
  const springSpotY = useSpring(spotY, { stiffness: 220, damping: 26 });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(hover: hover)');
    setCanHover(media.matches);
    const onChange = (event: MediaQueryListEvent) => setCanHover(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const {
    isSupported: isSynthesisSupported,
    isSpeaking,
    availableVoices,
    selectedVoice,
    hasFemaleIndianVoice,
    selectVoice,
    speak,
    stopSpeaking,
  } = useSpeechSynthesis();

  const scrollToPortfolioSection = useCallback(
    (sectionId: string) => {
      const target = document.getElementById(sectionId);
      if (!target) return;
      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    },
    [prefersReducedMotion],
  );

  const stopRecognitionRef = useRef<() => void>(() => {});

  const handleRecognizedText = useCallback(
    (recognizedText: string) => {
      if (isClosedRef.current || isProcessingRef.current) return;
      isProcessingRef.current = true;
      setHasConversation(true);

      stopRecognitionRef.current();
      setAssistantState('processing');
      setErrorMessage(null);

      const result = resolveVoiceIntent(recognizedText, contextRef.current);
      contextRef.current = result.nextContext;

      if (result.navigateToSectionId) {
        scrollToPortfolioSection(result.navigateToSectionId);
      }

      if (isSynthesisSupported) {
        setAssistantState('speaking');
        speak(result.responseText, () => {
          isProcessingRef.current = false;
          if (!isClosedRef.current) {
            setAssistantState('idle');
          }
        });
      } else {
        isProcessingRef.current = false;
        if (!isClosedRef.current) {
          setAssistantState('idle');
        }
      }
    },
    [isSynthesisSupported, scrollToPortfolioSection, speak],
  );

  const handleRecognitionError = useCallback(
    (message: string, _kind: SpeechRecognitionErrorKind) => {
      if (isClosedRef.current) return;
      isProcessingRef.current = false;
      setErrorMessage(message);
      setAssistantState('error');
    },
    [],
  );

  const {
    isSupported: isRecognitionSupported,
    isListening,
    startListening,
    stopListening,
    clearError,
  } = useSpeechRecognition({
    lang: 'en-IN',
    onResult: handleRecognizedText,
    onError: handleRecognitionError,
  });

  stopRecognitionRef.current = stopListening;

  useEffect(() => {
    if (
      assistantState === 'listening' &&
      !isListening &&
      !isProcessingRef.current &&
      !errorMessage
    ) {
      setAssistantState('idle');
    }
  }, [assistantState, isListening, errorMessage]);

  const handleOpen = useCallback(() => {
    const isFirstOpen = !hasOpenedOnce;
    isClosedRef.current = false;
    isProcessingRef.current = false;
    magX.set(0);
    magY.set(0);
    setHasOpenedOnce(true);
    setShowNudge(false);
    setIsLauncherHovered(false);
    setIsLauncherFocused(false);
    setErrorMessage(null);
    setIsOpen(true);

    if (isFirstOpen && isSynthesisSupported) {
      setAssistantState('speaking');
      speak(VOICE_MESSAGES.greeting, () => {
        if (!isClosedRef.current) {
          setAssistantState('idle');
        }
      });
    } else {
      setAssistantState('idle');
    }
  }, [hasOpenedOnce, isSynthesisSupported, magX, magY, speak]);

  const handleClose = useCallback(() => {
    isClosedRef.current = true;
    isProcessingRef.current = false;
    stopListening();
    stopSpeaking();
    clearError();
    contextRef.current = resetConversationContext();
    setHasConversation(false);
    setErrorMessage(null);
    setAssistantState('idle');
    setIsOpen(false);
  }, [clearError, stopListening, stopSpeaking]);

  const handleStartListening = useCallback(() => {
    if (isClosedRef.current) return;
    if (isListening || isSpeaking || assistantState === 'processing' || isProcessingRef.current) {
      return;
    }
    stopSpeaking();
    clearError();
    setErrorMessage(null);
    setAssistantState('listening');
    startListening();
  }, [assistantState, clearError, isListening, isSpeaking, startListening, stopSpeaking]);

  const handleStopListening = useCallback(() => {
    stopListening();
    isProcessingRef.current = false;
    setErrorMessage(null);
    setAssistantState('idle');
  }, [stopListening]);

  const handleStopSpeaking = useCallback(() => {
    stopSpeaking();
    isProcessingRef.current = false;
    setAssistantState('idle');
  }, [stopSpeaking]);

  const handlePreviewVoice = useCallback(() => {
    if (isClosedRef.current || !isSynthesisSupported) return;
    if (isListening || isSpeaking || assistantState === 'processing' || isProcessingRef.current) {
      return;
    }
    setErrorMessage(null);
    setAssistantState('speaking');
    speak(VOICE_MESSAGES.voicePreview, () => {
      if (!isClosedRef.current) {
        setAssistantState('idle');
      }
    });
  }, [assistantState, isListening, isSpeaking, isSynthesisSupported, speak]);

  const handleLauncherMouseMove = (event: MouseEvent<HTMLButtonElement>) => {
    if (!canHover || prefersReducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    magX.set(Math.max(-1, Math.min(1, dx)) * 6);
    magY.set(Math.max(-1, Math.min(1, dy)) * 6);
  };

  const handleLauncherMouseLeave = () => {
    setIsLauncherHovered(false);
    magX.set(0);
    magY.set(0);
  };

  // Intro nudge: 4s after load, show label once for 4s (unless reduced motion or already opened)
  useEffect(() => {
    if (prefersReducedMotion || hasOpenedOnce || nudgeTriggeredRef.current) return;

    let alreadyShown = false;
    try {
      alreadyShown = window.sessionStorage.getItem(NUDGE_STORAGE_KEY) === '1';
    } catch {
      alreadyShown = false;
    }
    if (alreadyShown) return;

    let hideTimer: number | null = null;
    const showTimer = window.setTimeout(() => {
      if (nudgeTriggeredRef.current || hasOpenedOnce) return;
      nudgeTriggeredRef.current = true;
      try {
        window.sessionStorage.setItem(NUDGE_STORAGE_KEY, '1');
      } catch {
        // Ignore storage errors
      }
      setShowNudge(true);
      hideTimer = window.setTimeout(() => {
        setShowNudge(false);
      }, 4000);
    }, 4000);

    return () => {
      window.clearTimeout(showTimer);
      if (hideTimer !== null) {
        window.clearTimeout(hideTimer);
      }
    };
  }, [hasOpenedOnce, prefersReducedMotion]);

  const handlePanelMouseMove = (event: MouseEvent<HTMLElement>) => {
    if (!canHover || prefersReducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    spotX.set(event.clientX - rect.left - 112);
    spotY.set(event.clientY - rect.top - 112);
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleClose]);

  useEffect(() => {
    return () => {
      isClosedRef.current = true;
      isProcessingRef.current = false;
      stopListening();
      stopSpeaking();
    };
  }, [stopListening, stopSpeaking]);

  return (
    <>
      {/* Floating Solid Gold Voice Orb Launcher (z-30: below Navbar z-40 and Modals z-50) */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="voice-assistant-launcher"
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.85, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.85, y: 12 }}
            transition={{ duration: 0.25, ease: ANIMATION_EASE }}
            className="fixed right-5 bottom-[calc(20px+env(safe-area-inset-bottom))] z-30 flex items-center sm:right-6 sm:bottom-[calc(24px+env(safe-area-inset-bottom))]"
          >
            {/* Slide-out Label Pill (hover, focus, or one-time intro nudge) */}
            <AnimatePresence>
              {(isLauncherHovered || isLauncherFocused || showNudge) && (
                <motion.span
                  key="voice-launcher-label"
                  role="tooltip"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 10 }}
                  transition={{ duration: 0.22, ease: ANIMATION_EASE }}
                  className="pointer-events-none mr-3 hidden whitespace-nowrap rounded-full border border-amber-400/55 bg-zinc-950/90 px-3.5 py-1.5 text-[14px] font-semibold text-[#F4EFE6] shadow-lg backdrop-blur-md sm:inline-flex"
                >
                  {LAUNCHER_LABEL}
                </motion.span>
              )}
            </AnimatePresence>

            {/* Floating Orb + Synced Elliptical Shadow */}
            <div className="relative flex flex-col items-center">
              {/* Attention / Active Expanding Ring */}
              {!prefersReducedMotion &&
                (!hasOpenedOnce ||
                  assistantState === 'listening' ||
                  assistantState === 'speaking') && (
                  <motion.span
                    aria-hidden="true"
                    initial={{ scale: 1, opacity: 0.6 }}
                    animate={{ scale: [1, 1.7], opacity: [0.6, 0] }}
                    transition={
                      assistantState === 'listening' || assistantState === 'speaking'
                        ? { duration: 1.5, repeat: Infinity, ease: 'easeOut' }
                        : {
                            duration: 1.8,
                            repeat: Infinity,
                            repeatDelay: 4.2,
                            ease: 'easeOut',
                          }
                    }
                    className="pointer-events-none absolute inset-0 rounded-full border border-amber-500/80 dark:border-amber-400/80"
                  />
                )}

              <motion.div
                animate={
                  prefersReducedMotion
                    ? undefined
                    : {
                        y: [0, -8, 0],
                      }
                }
                transition={{
                  duration: LAUNCHER_FLOAT_DURATION,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="relative"
              >
                <DoraemiMascot isHovered={isLauncherHovered} state={assistantState} />
                <motion.button
                  type="button"
                  style={
                    canHover && !prefersReducedMotion
                      ? {
                          x: springMagX,
                          y: springMagY,
                          background:
                            'radial-gradient(circle at 35% 30%, #FFE27A 0%, #FFC400 40%, #E08A00 80%)',
                        }
                      : {
                          background:
                            'radial-gradient(circle at 35% 30%, #FFE27A 0%, #FFC400 40%, #E08A00 80%)',
                        }
                  }
                  onMouseEnter={() => {
                    if (canHover) setIsLauncherHovered(true);
                  }}
                  onMouseMove={handleLauncherMouseMove}
                  onMouseLeave={handleLauncherMouseLeave}
                  onFocus={() => setIsLauncherFocused(true)}
                  onBlur={() => setIsLauncherFocused(false)}
                  whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                  transition={{ duration: 0.2, ease: ANIMATION_EASE }}
                  onClick={handleOpen}
                  aria-label="Open voice assistant"
                  className={`relative inline-flex items-center justify-center rounded-full shadow-[0_10px_24px_rgba(120,60,0,0.34),0_0_32px_rgba(255,170,0,0.45),inset_0_-6px_14px_rgba(120,60,0,0.4)] dark:shadow-[0_0_32px_rgba(255,170,0,0.5),inset_0_-6px_14px_rgba(120,60,0,0.4)] hover:shadow-[0_14px_30px_rgba(120,60,0,0.4),0_0_42px_rgba(255,170,0,0.7),inset_0_-6px_14px_rgba(120,60,0,0.4)] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-amber-500 after:pointer-events-none after:absolute after:inset-0 after:rounded-full after:bg-[radial-gradient(circle_at_28%_24%,rgba(255,255,255,0.55)_0%,transparent_52%)] ${LAUNCHER_SIZE_CLASSES}`}
                >
                  {/* Inline SVG 5-Bar Waveform + 4-Point Sparkle */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 32 32"
                    className="relative z-10 h-7 w-7 sm:h-8 sm:w-8"
                    fill="none"
                  >
                    {WAVEFORM_BARS.map((bar) => {
                      const fastLoop =
                        isLauncherHovered ||
                        assistantState === 'listening' ||
                        assistantState === 'speaking';
                      const barDuration = fastLoop ? 0.7 : 1.6;

                      return (
                        <motion.line
                          key={bar.x}
                          x1={bar.x}
                          y1={bar.y1}
                          x2={bar.x}
                          y2={bar.y2}
                          stroke="#1a1300"
                          strokeWidth="3"
                          strokeLinecap="round"
                          style={{ transformOrigin: 'center' }}
                          animate={
                            prefersReducedMotion
                              ? undefined
                              : { scaleY: [0.55, 1, 0.55] }
                          }
                          transition={
                            prefersReducedMotion
                              ? undefined
                              : {
                                  duration: barDuration,
                                  delay: bar.delay,
                                  repeat: Infinity,
                                  ease: 'easeInOut',
                                }
                          }
                        />
                      );
                    })}

                    {/* Small 4-Point Sparkle at Top Right */}
                    <path
                      d="M25.5 3.5L26.3 5.7L28.5 6.5L26.3 7.3L25.5 9.5L24.7 7.3L22.5 6.5L24.7 5.7Z"
                      fill="#1a1300"
                    />
                  </svg>
                </motion.button>
              </motion.div>

              {/* Soft Elliptical Ground Shadow Synced with Float */}
              <motion.span
                aria-hidden="true"
                animate={
                  prefersReducedMotion
                    ? undefined
                    : {
                        scale: [1, 0.85, 1],
                        opacity: [0.55, 0.28, 0.55],
                      }
                }
                transition={{
                  duration: LAUNCHER_FLOAT_DURATION,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="pointer-events-none mt-1.5 h-2.5 w-[60%] rounded-full bg-amber-900/60 dark:bg-amber-950/80 blur-sm"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Glass Panel (z-40: above page content, below Modals z-50) */}
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            key="voice-assistant-panel"
            aria-label="Doraemi — Your Personal AI Portfolio Assistant"
            style={{ transformOrigin: 'bottom right' }}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.15 }
                : { type: 'spring', stiffness: 260, damping: 24 }
            }
            onMouseMove={handlePanelMouseMove}
            className="fixed right-4 bottom-4 z-40 w-[calc(100vw-2rem)] max-w-[320px] rounded-3xl bg-gradient-to-br from-amber-500/60 via-yellow-400/25 to-transparent p-[1px] shadow-[0_24px_64px_-12px_rgba(0,0,0,0.28),0_0_40px_rgba(245,158,11,0.12)] dark:shadow-[0_24px_64px_-12px_rgba(0,0,0,0.75),0_0_40px_rgba(250,204,21,0.1)] sm:right-6 sm:bottom-6"
          >
            <div className="relative overflow-hidden rounded-[23px] bg-white/85 dark:bg-zinc-950/80 p-6 backdrop-blur-xl">
              {/* Cursor-Following Radial Amber Spotlight (8% opacity) */}
              {canHover && !prefersReducedMotion && (
                <motion.span
                  aria-hidden="true"
                  style={{ x: springSpotX, y: springSpotY }}
                  className="pointer-events-none absolute top-0 left-0 h-56 w-56 rounded-full"
                  initial={false}
                >
                  <span
                    className="block h-full w-full rounded-full"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(245, 158, 11, 0.08) 0%, transparent 70%)',
                    }}
                  />
                </motion.span>
              )}

              {/* Staggered Panel Children */}
              <motion.div
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: {},
                  visible: {
                    transition: { staggerChildren: prefersReducedMotion ? 0 : 0.06 },
                  },
                }}
                className="relative z-10 flex flex-col items-center gap-5"
              >
                <motion.div
                  variants={{
                    hidden: { opacity: 0, y: 6 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.25 } },
                  }}
                  className="text-center"
                >
                  <h2 className="font-display text-lg font-bold text-[var(--text-heading)]">
                    Doraemi
                  </h2>
                  <p className="mt-0.5 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-yellow-400">
                    Your Personal AI Portfolio Assistant
                  </p>
                </motion.div>

                <motion.div
                  variants={{
                    hidden: { opacity: 0, scale: 0.94 },
                    visible: { opacity: 1, scale: 1, transition: { duration: 0.25 } },
                  }}
                >
                  <VoiceOrb state={assistantState} />
                </motion.div>

                <motion.div
                  variants={{
                    hidden: { opacity: 0, y: 6 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.25 } },
                  }}
                  className="w-full"
                >
                  <VoiceControls
                    state={assistantState}
                    isSpeechSupported={isRecognitionSupported}
                    isSynthesisSupported={isSynthesisSupported}
                    isListening={isListening}
                    isSpeaking={isSpeaking}
                    hasConversation={hasConversation}
                    availableVoices={availableVoices}
                    selectedVoice={selectedVoice}
                    hasFemaleIndianVoice={hasFemaleIndianVoice}
                    errorMessage={errorMessage}
                    onStartListening={handleStartListening}
                    onStopListening={handleStopListening}
                    onStopSpeaking={handleStopSpeaking}
                    onPreviewVoice={handlePreviewVoice}
                    onSelectVoice={selectVoice}
                    onSuggestionClick={handleRecognizedText}
                    onClose={handleClose}
                  />
                </motion.div>
              </motion.div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
