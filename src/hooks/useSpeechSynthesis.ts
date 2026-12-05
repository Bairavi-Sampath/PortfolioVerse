import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export interface UseSpeechSynthesisOptions {
  lang?: string;
  rate?: number;
  pitch?: number;
  volume?: number;
}

export interface UseSpeechSynthesisReturn {
  isSupported: boolean;
  isSpeaking: boolean;
  availableVoices: SpeechSynthesisVoice[];
  selectedVoice: SpeechSynthesisVoice | null;
  hasFemaleIndianVoice: boolean;
  isNaturalVoiceSelected: boolean;
  selectVoice: (voiceURI: string) => void;
  speak: (text: string, onEnd?: () => void) => void;
  stopSpeaking: () => void;
}

const VOICE_STORAGE_KEY = 'portfolio-voice-uri';
const SENTENCE_PAUSE_MS = 180;

/**
 * Clear, comfortable, natural speaking defaults for Indian English.
 */
export const DEFAULT_SPEECH_SETTINGS = {
  lang: 'en-IN',
  rate: 0.95,
  pitch: 1.0,
  volume: 1.0,
} as const;

const NATURAL_VOICE_PATTERN = /\b(natural|online|neural)\b/i;

const LIKELY_MALE_VOICE_PATTERN =
  /\b(male|man|boy|ravi|prabhat|hemant|madhav|david|mark|george|daniel|alex|fred|thomas|oliver|ryan|james|christopher|eric|guy|roger|steffan|andrew|brian)\b/i;

const KNOWN_FEMALE_VOICE_PATTERN =
  /\b(neerja|heer|swara|kavya|ananya|isha|veena|lekha|priya|aditi|raveena|kalpana|aria|jenny|ava|emma|sonia|libby|maisie|clara|samantha|karen|moira|serena|zira|female|woman)\b/i;

function checkSynthesisSupport(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

function getVoiceText(voice: SpeechSynthesisVoice): string {
  return `${voice.name} ${voice.voiceURI}`;
}

function isNaturalVoice(voice: SpeechSynthesisVoice): boolean {
  return NATURAL_VOICE_PATTERN.test(getVoiceText(voice));
}

function isLikelyMaleVoice(voice: SpeechSynthesisVoice): boolean {
  return LIKELY_MALE_VOICE_PATTERN.test(getVoiceText(voice));
}

function isKnownFemaleVoice(voice: SpeechSynthesisVoice): boolean {
  if (isLikelyMaleVoice(voice)) return false;
  return KNOWN_FEMALE_VOICE_PATTERN.test(getVoiceText(voice));
}

function isIndianEnglish(voice: SpeechSynthesisVoice): boolean {
  return voice.lang.toLowerCase().startsWith('en-in');
}

function isEnglish(voice: SpeechSynthesisVoice): boolean {
  return voice.lang.toLowerCase().startsWith('en');
}

/**
 * Formats text for natural spoken output:
 * - Removes markdown, URLs, and distracting symbols
 * - Expands technical abbreviations so they pronounce clearly in en-IN
 */
export function formatTextForSpeech(rawText: string): string {
  return rawText
    // Replace markdown links [label](url) with label
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Remove raw URLs
    .replace(/https?:\/\/\S+/gi, '')
    // Make email addresses easy to follow
    .replace(/([a-zA-Z0-9._-]+)@([a-zA-Z0-9.-]+)\.([a-zA-Z]{2,})/g, '$1 at $2 dot $3')
    // Strip markdown symbols
    .replace(/[*_`#>~]/g, '')
    // Convert separators into natural pauses
    .replace(/[•·|]/g, ', ')
    .replace(/\s*[–—]\s*/g, ', ')
    .replace(/;\s*/g, '. ')
    // Expand technical terms and abbreviations carefully
    .replace(/\bAI\/ML\b/gi, 'A I and M L')
    .replace(/\bUI\/UX\b/gi, 'U I and U X')
    .replace(/\bAI\b/g, 'A I')
    .replace(/\bML\b/g, 'M L')
    .replace(/\bB\.E\.\b/gi, 'B E')
    .replace(/\bCSE\b/g, 'Computer Science and Engineering')
    .replace(/\bLLMs\b/g, 'Large Language Models')
    .replace(/\bLLM\b/g, 'Large Language Model')
    .replace(/\bIoT\b/g, 'I o T')
    .replace(/\bAPIs\b/g, 'A P I s')
    .replace(/\bAPI\b/g, 'A P I')
    .replace(/\bSQL\b/g, 'S Q L')
    .replace(/\bTF-IDF\b/gi, 'T F I D F')
    .replace(/\bDOCX\b/gi, 'Word document')
    .replace(/\bKYC\b/g, 'K Y C')
    .replace(/\bSOS\b/g, 'S O S')
    .replace(/\bCGPA\b/g, 'C G P A')
    .replace(/\bSSLC\b/g, 'S S L C')
    .replace(/\bHSC\b/g, 'H S C')
    .replace(/\bLNNS\b/g, 'Lecture Notes in Networks and Systems')
    .replace(/\bCICPS'?26\b/gi, 'C I C P S 2026')
    .replace(/\bA-FDIR\b/gi, 'A F D I R')
    .replace(/\bNPTEL\b/g, 'N P T E L')
    // Remove leftover slashes/parentheses that sound awkward when read aloud
    .replace(/\s*\/\s*/g, ' and ')
    .replace(/[()]/g, ', ')
    // Clean up repeated punctuation and whitespace
    .replace(/,\s*,+/g, ',')
    .replace(/\.\s*\.+/g, '.')
    .replace(/,\s*\./g, '.')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Splits formatted speech into short, natural sentence chunks for clear pacing.
 */
function splitIntoSpeechChunks(text: string): string[] {
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  return sentences.length > 0 ? sentences : [text];
}

/**
 * Automatic voice selection priority:
 * 1. Female Indian English natural/neural voice
 * 2. Microsoft Neerja natural voice, if available
 * 3. Another female Indian English voice
 * 4. Another suitable natural female English voice
 * 5. Browser default voice as last fallback
 */
export function selectPreferredVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;

  const indianVoices = voices.filter(isIndianEnglish);

  const naturalFemaleIndian = indianVoices.find(
    (v) => isNaturalVoice(v) && isKnownFemaleVoice(v),
  );
  if (naturalFemaleIndian) return naturalFemaleIndian;

  const neerjaNatural = indianVoices.find(
    (v) => /\bneerja\b/i.test(getVoiceText(v)) && isNaturalVoice(v),
  );
  if (neerjaNatural) return neerjaNatural;

  const neerjaStandard = indianVoices.find((v) => /\bneerja\b/i.test(getVoiceText(v)));
  if (neerjaStandard) return neerjaStandard;

  const otherFemaleIndian = indianVoices.find(isKnownFemaleVoice);
  if (otherFemaleIndian) return otherFemaleIndian;

  const nonMaleIndian = indianVoices.find((v) => !isLikelyMaleVoice(v));
  if (nonMaleIndian) return nonMaleIndian;

  const englishVoices = voices.filter(isEnglish);
  const naturalFemaleEnglish = englishVoices.find(
    (v) => isNaturalVoice(v) && isKnownFemaleVoice(v),
  );
  if (naturalFemaleEnglish) return naturalFemaleEnglish;

  const otherFemaleEnglish = englishVoices.find(isKnownFemaleVoice);
  if (otherFemaleEnglish) return otherFemaleEnglish;

  const defaultEnglish = englishVoices.find((v) => v.default);
  if (defaultEnglish) return defaultEnglish;

  if (englishVoices.length > 0) return englishVoices[0];

  return voices.find((v) => v.default) ?? voices[0] ?? null;
}

function getStoredVoiceURI(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(VOICE_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function useSpeechSynthesis(
  options: UseSpeechSynthesisOptions = {},
): UseSpeechSynthesisReturn {
  const {
    lang = DEFAULT_SPEECH_SETTINGS.lang,
    rate = DEFAULT_SPEECH_SETTINGS.rate,
    pitch = DEFAULT_SPEECH_SETTINGS.pitch,
    volume = DEFAULT_SPEECH_SETTINGS.volume,
  } = options;

  const [isSupported] = useState<boolean>(() => checkSynthesisSupport());
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [storedVoiceURI, setStoredVoiceURI] = useState<string | null>(() => getStoredVoiceURI());

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const pauseTimerRef = useRef<number | null>(null);
  const speechSessionRef = useRef(0);

  const clearScheduledPause = useCallback(() => {
    if (pauseTimerRef.current !== null) {
      window.clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isSupported) return;

    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      const sorted = [...voices].sort((a, b) => {
        const aIn = isIndianEnglish(a) ? 0 : isEnglish(a) ? 1 : 2;
        const bIn = isIndianEnglish(b) ? 0 : isEnglish(b) ? 1 : 2;
        if (aIn !== bIn) return aIn - bIn;
        return a.name.localeCompare(b.name);
      });
      setAvailableVoices(sorted);
    };

    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);

    return () => {
      speechSessionRef.current += 1;
      clearScheduledPause();
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
      if (utteranceRef.current) {
        utteranceRef.current.onstart = null;
        utteranceRef.current.onend = null;
        utteranceRef.current.onerror = null;
        utteranceRef.current = null;
      }
      window.speechSynthesis.cancel();
    };
  }, [clearScheduledPause, isSupported]);

  // Explicit user choice overrides automatic selection when present in availableVoices
  const selectedVoice = useMemo(() => {
    if (availableVoices.length === 0) return null;
    if (storedVoiceURI) {
      const explicitMatch = availableVoices.find((v) => v.voiceURI === storedVoiceURI);
      if (explicitMatch) return explicitMatch;
    }
    return selectPreferredVoice(availableVoices);
  }, [availableVoices, storedVoiceURI]);

  const hasFemaleIndianVoice = useMemo(
    () =>
      availableVoices.some(
        (v) => isIndianEnglish(v) && (isKnownFemaleVoice(v) || /\bneerja\b/i.test(getVoiceText(v))),
      ),
    [availableVoices],
  );

  const isNaturalVoiceSelected = useMemo(
    () => (selectedVoice ? isNaturalVoice(selectedVoice) : false),
    [selectedVoice],
  );

  const selectVoice = useCallback((voiceURI: string) => {
    setStoredVoiceURI(voiceURI);
    try {
      window.localStorage.setItem(VOICE_STORAGE_KEY, voiceURI);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const stopSpeaking = useCallback(() => {
    if (!isSupported) return;
    speechSessionRef.current += 1;
    clearScheduledPause();
    if (utteranceRef.current) {
      utteranceRef.current.onstart = null;
      utteranceRef.current.onend = null;
      utteranceRef.current.onerror = null;
      utteranceRef.current = null;
    }
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [clearScheduledPause, isSupported]);

  const speak = useCallback(
    (text: string, onEnd?: () => void) => {
      const formatted = formatTextForSpeech(text);
      if (!isSupported || !formatted) return;

      // Cancel any ongoing speech and pause timers before starting a new session
      stopSpeaking();

      const currentSession = speechSessionRef.current;
      const chunks = splitIntoSpeechChunks(formatted);
      const voiceToUse =
        selectedVoice ?? selectPreferredVoice(window.speechSynthesis.getVoices());

      const speakChunk = (chunkIndex: number) => {
        if (speechSessionRef.current !== currentSession) return;

        const chunkText = chunks[chunkIndex];
        if (!chunkText) {
          setIsSpeaking(false);
          utteranceRef.current = null;
          onEnd?.();
          return;
        }

        const utterance = new SpeechSynthesisUtterance(chunkText);

        if (voiceToUse) {
          utterance.voice = voiceToUse;
          utterance.lang = voiceToUse.lang;
        } else {
          utterance.lang = lang;
        }

        utterance.rate = rate;
        utterance.pitch = pitch;
        utterance.volume = volume;

        utterance.onstart = () => {
          if (speechSessionRef.current === currentSession) {
            setIsSpeaking(true);
          }
        };

        utterance.onend = () => {
          if (speechSessionRef.current !== currentSession) return;
          utteranceRef.current = null;

          if (chunkIndex < chunks.length - 1) {
            pauseTimerRef.current = window.setTimeout(() => {
              pauseTimerRef.current = null;
              speakChunk(chunkIndex + 1);
            }, SENTENCE_PAUSE_MS);
          } else {
            setIsSpeaking(false);
            onEnd?.();
          }
        };

        utterance.onerror = () => {
          if (speechSessionRef.current === currentSession) {
            setIsSpeaking(false);
            utteranceRef.current = null;
          }
        };

        utteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
      };

      speakChunk(0);
    },
    [isSupported, lang, pitch, rate, selectedVoice, stopSpeaking, volume],
  );

  return {
    isSupported,
    isSpeaking,
    availableVoices,
    selectedVoice,
    hasFemaleIndianVoice,
    isNaturalVoiceSelected,
    selectVoice,
    speak,
    stopSpeaking,
  };
}
