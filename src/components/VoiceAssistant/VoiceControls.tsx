import {
  AlertCircle,
  Info,
  Mic,
  SlidersHorizontal,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { VOICE_MESSAGES, type VoiceAssistantState } from '../../data/voiceAssistantData';
import { ANIMATION_EASE } from '../../lib/animations';

/**
 * Quick-start suggestion chips displayed before a conversation begins.
 * Edit these strings to customize the suggested voice prompts.
 */
export const SUGGESTION_CHIPS = [
  'Tell me about your projects',
  'What are your skills?',
  'Tell me about your experience',
] as const;

export interface VoiceControlsProps {
  state: VoiceAssistantState;
  isSpeechSupported: boolean;
  isSynthesisSupported: boolean;
  isListening: boolean;
  isSpeaking: boolean;
  hasConversation: boolean;
  availableVoices: SpeechSynthesisVoice[];
  selectedVoice: SpeechSynthesisVoice | null;
  hasFemaleIndianVoice: boolean;
  errorMessage?: string | null;
  onStartListening: () => void;
  onStopListening: () => void;
  onStopSpeaking: () => void;
  onPreviewVoice: () => void;
  onSelectVoice: (voiceURI: string) => void;
  onSuggestionClick: (prompt: string) => void;
  onClose: () => void;
}

const STATE_STATUS_TEXT: Record<Exclude<VoiceAssistantState, 'error'>, string> = {
  idle: 'Tap the microphone to ask a question.',
  listening: 'Listening... Speak now.',
  processing: 'Understanding your question...',
  speaking: 'Speaking...',
};

export function VoiceControls({
  state,
  isSpeechSupported,
  isSynthesisSupported,
  isListening,
  isSpeaking,
  hasConversation,
  availableVoices,
  selectedVoice,
  hasFemaleIndianVoice,
  errorMessage,
  onStartListening,
  onStopListening,
  onStopSpeaking,
  onPreviewVoice,
  onSelectVoice,
  onSuggestionClick,
  onClose,
}: VoiceControlsProps) {
  const prefersReducedMotion = useReducedMotion();
  const [voiceMenuOpen, setVoiceMenuOpen] = useState(false);

  const isActive = isListening || isSpeaking;
  const isProcessing = state === 'processing';
  const isPrimaryDisabled = !isActive && (!isSpeechSupported || isProcessing);
  const canPreview = isSynthesisSupported && !isListening && !isSpeaking && !isProcessing;

  const statusText = !isSpeechSupported
    ? VOICE_MESSAGES.unsupportedBrowser
    : state === 'error'
      ? errorMessage || VOICE_MESSAGES.recognitionError
      : STATE_STATUS_TEXT[state];

  const handlePrimaryAction = () => {
    if (isListening) {
      onStopListening();
      return;
    }
    if (isSpeaking) {
      onStopSpeaking();
      return;
    }
    onStartListening();
  };

  return (
    <div className="flex w-full flex-col items-center gap-3.5 text-center">
      {/* Status Text with Smooth Crossfade */}
      <div
        role="status"
        aria-live="polite"
        className={`flex min-h-[2.5rem] items-center justify-center gap-2 px-2 text-sm font-medium ${
          state === 'error' || !isSpeechSupported
            ? 'text-rose-600 dark:text-rose-400'
            : 'text-[var(--text-primary)]'
        }`}
      >
        <AnimatePresence mode="wait">
          <motion.span
            key={statusText}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: prefersReducedMotion ? 0.12 : 0.25, ease: ANIMATION_EASE }}
            className="inline-flex items-center gap-1.5"
          >
            {(state === 'error' || !isSpeechSupported) && (
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{statusText}</span>
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Suggestion Chips (hidden once a conversation is in progress) */}
      <AnimatePresence>
        {!hasConversation && state === 'idle' && (
          <motion.div
            key="voice-suggestion-chips"
            initial="hidden"
            animate="visible"
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            variants={{
              hidden: {},
              visible: {
                transition: { staggerChildren: prefersReducedMotion ? 0 : 0.08 },
              },
            }}
            className="flex w-full flex-wrap items-center justify-center gap-1.5"
          >
            {SUGGESTION_CHIPS.map((prompt) => (
              <motion.button
                key={prompt}
                type="button"
                variants={{
                  hidden: { opacity: 0, y: 6 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.25, ease: ANIMATION_EASE },
                  },
                }}
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                onClick={() => onSuggestionClick(prompt)}
                className="rounded-full border border-[var(--border-card)] bg-[var(--bg-surface-alt)]/80 px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-amber-500/70 dark:hover:border-yellow-400/70 hover:text-[var(--text-heading)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 dark:focus-visible:outline-yellow-400"
              >
                {prompt}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action Buttons */}
      <div className="flex items-center justify-center gap-2.5">
        {/* Speak / Stop Primary Button with Diagonal Light Sweep & Icon Swap */}
        <motion.button
          type="button"
          whileHover={isPrimaryDisabled || prefersReducedMotion ? undefined : { scale: 1.04 }}
          whileTap={isPrimaryDisabled || prefersReducedMotion ? undefined : { scale: 0.95 }}
          onClick={handlePrimaryAction}
          disabled={isPrimaryDisabled}
          aria-label={
            isListening
              ? 'Stop listening'
              : isSpeaking
                ? 'Stop speaking'
                : isSpeechSupported
                  ? 'Start voice question'
                  : 'Microphone unsupported in this browser'
          }
          className="group relative inline-flex min-h-[44px] items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-400 px-5 py-2.5 text-xs font-bold text-zinc-950 shadow-[0_6px_20px_rgba(245,158,11,0.28)] dark:shadow-[0_0_20px_rgba(250,204,21,0.24)] transition-shadow duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 dark:focus-visible:outline-yellow-400 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {!prefersReducedMotion && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[350%]"
            />
          )}
          <AnimatePresence mode="wait" initial={false}>
            {isActive ? (
              <motion.span
                key="stop-icon"
                initial={{ opacity: 0, scale: 0.75 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.75 }}
                transition={{ duration: 0.18 }}
                className="relative z-10 inline-flex items-center"
              >
                <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              </motion.span>
            ) : (
              <motion.span
                key="mic-icon"
                initial={{ opacity: 0, scale: 0.75 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.75 }}
                transition={{ duration: 0.18 }}
                className="relative z-10 inline-flex items-center"
              >
                <Mic className="h-4 w-4" aria-hidden="true" />
              </motion.span>
            )}
          </AnimatePresence>
          <span className="relative z-10">{isActive ? 'Stop' : 'Speak'}</span>
        </motion.button>

        {/* Preview Voice Button */}
        {canPreview && (
          <div className="group/tip relative">
            <motion.button
              type="button"
              whileHover={prefersReducedMotion ? undefined : { y: -2 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
              onClick={onPreviewVoice}
              aria-label="Preview Doraemi voice"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-card)] bg-[var(--bg-surface-alt)] text-amber-600 dark:text-yellow-400 transition-colors hover:border-amber-500 dark:hover:border-yellow-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 dark:focus-visible:outline-yellow-400"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            </motion.button>
            <span
              role="tooltip"
              className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-[var(--border-card)] bg-[var(--bg-surface)] px-2 py-1 text-[10px] font-medium text-[var(--text-heading)] opacity-0 shadow-md transition-opacity delay-300 duration-150 group-hover/tip:opacity-100 group-focus-within/tip:opacity-100"
            >
              Preview voice
            </span>
          </div>
        )}

        {/* Voice Selector Toggle */}
        {isSynthesisSupported && availableVoices.length > 0 && (
          <div className="group/tip relative">
            <motion.button
              type="button"
              whileHover={prefersReducedMotion ? undefined : { y: -2 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
              onClick={() => setVoiceMenuOpen((prev) => !prev)}
              aria-expanded={voiceMenuOpen}
              aria-label="Select Doraemi voice"
              className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 dark:focus-visible:outline-yellow-400 ${
                voiceMenuOpen
                  ? 'border-amber-500 dark:border-yellow-400 bg-amber-500/15 dark:bg-yellow-400/15 text-amber-600 dark:text-yellow-400'
                  : 'border-[var(--border-card)] bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] hover:border-amber-500 dark:hover:border-yellow-400 hover:text-[var(--text-heading)]'
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            </motion.button>
            <span
              role="tooltip"
              className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-[var(--border-card)] bg-[var(--bg-surface)] px-2 py-1 text-[10px] font-medium text-[var(--text-heading)] opacity-0 shadow-md transition-opacity delay-300 duration-150 group-hover/tip:opacity-100 group-focus-within/tip:opacity-100"
            >
              Select voice
            </span>
          </div>
        )}

        {/* Info / Privacy Disclosure Tooltip */}
        <div className="group/tip relative">
          <motion.button
            type="button"
            whileHover={prefersReducedMotion ? undefined : { y: -2 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
            aria-label="Microphone privacy information"
            aria-describedby="voice-privacy-tooltip"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-card)] bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] transition-colors hover:border-amber-500 dark:hover:border-yellow-400 hover:text-[var(--text-heading)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 dark:focus-visible:outline-yellow-400"
          >
            <Info className="h-4 w-4" aria-hidden="true" />
          </motion.button>
          <span
            id="voice-privacy-tooltip"
            role="tooltip"
            className="pointer-events-none absolute right-0 bottom-full mb-2 w-56 rounded-xl border border-[var(--border-card)] bg-[var(--bg-surface)] p-2.5 text-left text-[11px] leading-relaxed text-[var(--text-muted)] opacity-0 shadow-xl transition-opacity delay-300 duration-150 group-hover/tip:opacity-100 group-focus-within/tip:opacity-100"
          >
            {VOICE_MESSAGES.permissionNote}
          </span>
        </div>

        {/* Close Button */}
        <div className="group/tip relative">
          <motion.button
            type="button"
            whileHover={prefersReducedMotion ? undefined : { y: -2 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
            onClick={onClose}
            aria-label="Close Doraemi"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-card)] bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] transition-colors hover:border-amber-500 dark:hover:border-yellow-400 hover:text-[var(--text-heading)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 dark:focus-visible:outline-yellow-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </motion.button>
          <span
            role="tooltip"
            className="pointer-events-none absolute right-0 bottom-full mb-2 whitespace-nowrap rounded-md border border-[var(--border-card)] bg-[var(--bg-surface)] px-2 py-1 text-[10px] font-medium text-[var(--text-heading)] opacity-0 shadow-md transition-opacity delay-300 duration-150 group-hover/tip:opacity-100 group-focus-within/tip:opacity-100"
          >
            Close
          </span>
        </div>
      </div>

      {/* Compact Voice Selector */}
      <AnimatePresence>
        {voiceMenuOpen && isSynthesisSupported && availableVoices.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="w-full overflow-hidden rounded-xl border border-[var(--border-card)] bg-[var(--bg-surface-alt)] p-3 text-left"
          >
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="voice-assistant-select"
                className="font-mono text-[10px] uppercase tracking-wider text-amber-600 dark:text-yellow-400"
              >
                Voice ({availableVoices.length} available)
              </label>
              {selectedVoice && (
                <span className="font-mono text-[10px] text-[var(--text-muted)]">
                  {selectedVoice.lang}
                </span>
              )}
            </div>

            <select
              id="voice-assistant-select"
              value={selectedVoice?.voiceURI ?? ''}
              onChange={(e) => onSelectVoice(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[var(--border-card)] bg-[var(--bg-input)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-amber-500 dark:focus:border-yellow-400 focus:outline-none"
            >
              {availableVoices.map((voice) => (
                <option key={voice.voiceURI} value={voice.voiceURI}>
                  {voice.name} ({voice.lang})
                </option>
              ))}
            </select>

            {!hasFemaleIndianVoice && (
              <p className="mt-2 text-[11px] leading-snug text-[var(--text-muted)]">
                Your browser/OS does not expose a female Indian English voice; using the best available fallback.
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
