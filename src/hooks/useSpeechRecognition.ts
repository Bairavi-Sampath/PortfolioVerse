import { useCallback, useEffect, useRef, useState } from 'react';
import { VOICE_MESSAGES } from '../data/voiceAssistantData';

/**
 * Local TypeScript definitions for the browser Web Speech Recognition API
 * so strict TypeScript compiles cleanly even when DOM lib types omit them.
 */
interface SpeechRecognitionAlternativeLike {
  readonly transcript: string;
  readonly confidence: number;
}

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly length: number;
  readonly [index: number]: SpeechRecognitionAlternativeLike | undefined;
}

interface SpeechRecognitionResultListLike {
  readonly length: number;
  readonly [index: number]: SpeechRecognitionResultLike | undefined;
}

interface SpeechRecognitionEventLike extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike extends Event {
  readonly error: string;
  readonly message?: string;
}

interface SpeechRecognitionInstance extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

interface WindowWithSpeechRecognition extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

export type SpeechRecognitionErrorKind =
  | 'unsupported'
  | 'permission-denied'
  | 'no-microphone'
  | 'no-speech'
  | 'network'
  | 'unknown';

export interface UseSpeechRecognitionOptions {
  lang?: string;
  onResult?: (transcript: string) => void;
  onError?: (message: string, kind: SpeechRecognitionErrorKind) => void;
}

export interface UseSpeechRecognitionReturn {
  isSupported: boolean;
  isListening: boolean;
  transcript: string;
  errorMessage: string | null;
  errorKind: SpeechRecognitionErrorKind | null;
  startListening: () => void;
  stopListening: () => void;
  clearError: () => void;
}

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as WindowWithSpeechRecognition;
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function useSpeechRecognition({
  lang = 'en-IN',
  onResult,
  onError,
}: UseSpeechRecognitionOptions = {}): UseSpeechRecognitionReturn {
  const [isSupported] = useState<boolean>(() => getSpeechRecognitionConstructor() !== null);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorKind, setErrorKind] = useState<SpeechRecognitionErrorKind | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const isActiveRef = useRef(false);
  const intentionalStopRef = useRef(false);
  const hasResultRef = useRef(false);

  const onResultRef = useRef(onResult);
  const onErrorRef = useRef(onError);
  onResultRef.current = onResult;
  onErrorRef.current = onError;

  const cleanupInstance = useCallback(() => {
    const instance = recognitionRef.current;
    if (instance) {
      instance.onstart = null;
      instance.onresult = null;
      instance.onerror = null;
      instance.onend = null;
      recognitionRef.current = null;
    }
    isActiveRef.current = false;
    setIsListening(false);
  }, []);

  const stopListening = useCallback(() => {
    intentionalStopRef.current = true;
    const instance = recognitionRef.current;
    if (instance && isActiveRef.current) {
      try {
        instance.abort();
      } catch {
        // Ignore abort errors if recognition already ended
      }
    }
    cleanupInstance();
  }, [cleanupInstance]);

  const clearError = useCallback(() => {
    setErrorMessage(null);
    setErrorKind(null);
  }, []);

  const startListening = useCallback(() => {
    const RecognitionCtor = getSpeechRecognitionConstructor();
    if (!RecognitionCtor) {
      setErrorKind('unsupported');
      setErrorMessage(VOICE_MESSAGES.unsupportedBrowser);
      onErrorRef.current?.(VOICE_MESSAGES.unsupportedBrowser, 'unsupported');
      return;
    }

    // Prevent starting duplicate simultaneous recognition sessions
    if (isActiveRef.current || recognitionRef.current) {
      return;
    }

    clearError();
    setTranscript('');
    intentionalStopRef.current = false;
    hasResultRef.current = false;

    const recognition = new RecognitionCtor();
    recognition.lang = lang;
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      isActiveRef.current = true;
      setIsListening(true);
    };

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      const firstResult = event.results[0];
      const alternative = firstResult?.[0];
      const recognizedText = alternative?.transcript?.trim() ?? '';

      if (recognizedText) {
        hasResultRef.current = true;
        setTranscript(recognizedText);
        onResultRef.current?.(recognizedText);
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
      if (intentionalStopRef.current && event.error === 'aborted') {
        return;
      }

      let message: string = VOICE_MESSAGES.recognitionError;
      let kind: SpeechRecognitionErrorKind = 'unknown';

      switch (event.error) {
        case 'not-allowed':
        case 'service-not-allowed':
          message = VOICE_MESSAGES.permissionDenied;
          kind = 'permission-denied';
          break;
        case 'audio-capture':
          message = 'No microphone was detected. Please connect a microphone and try again.';
          kind = 'no-microphone';
          break;
        case 'no-speech':
          message = VOICE_MESSAGES.noSpeechDetected;
          kind = 'no-speech';
          break;
        case 'network':
          message =
            'Speech recognition could not reach the browser service. Please check your internet connection and try again.';
          kind = 'network';
          break;
        default:
          break;
      }

      setErrorKind(kind);
      setErrorMessage(message);
      onErrorRef.current?.(message, kind);
    };

    recognition.onend = () => {
      cleanupInstance();
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch {
      cleanupInstance();
      setErrorKind('unknown');
      setErrorMessage(VOICE_MESSAGES.recognitionError);
      onErrorRef.current?.(VOICE_MESSAGES.recognitionError, 'unknown');
    }
  }, [clearError, cleanupInstance, lang]);

  // Clean up any active recognition session when the component unmounts
  useEffect(() => {
    return () => {
      intentionalStopRef.current = true;
      const instance = recognitionRef.current;
      if (instance) {
        try {
          instance.abort();
        } catch {
          // Ignore errors on unmount cleanup
        }
      }
      cleanupInstance();
    };
  }, [cleanupInstance]);

  return {
    isSupported,
    isListening,
    transcript,
    errorMessage,
    errorKind,
    startListening,
    stopListening,
    clearError,
  };
}
