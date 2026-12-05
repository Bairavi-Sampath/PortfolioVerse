import type { ProjectItem } from '../data/portfolioData';
import type { VoiceIntentType } from '../data/voiceAssistantData';

/**
 * Lightweight in-memory snapshot of the current voice conversation.
 * Cleared whenever the assistant is closed.
 */
export interface ConversationContext {
  lastIntent: VoiceIntentType | null;
  lastTopic: string | null;
  lastProjectId: string | null;
  lastSectionId: string | null;
  turnCount: number;
}

export interface ConversationContextUpdate {
  lastIntent?: VoiceIntentType | null;
  lastTopic?: string | null;
  lastProject?: ProjectItem | null;
  lastProjectId?: string | null;
  lastSectionId?: string | null;
}

const INITIAL_CONTEXT: ConversationContext = {
  lastIntent: null,
  lastTopic: null,
  lastProjectId: null,
  lastSectionId: null,
  turnCount: 0,
};

/**
 * Creates a fresh, empty conversation context.
 */
export function createConversationContext(): ConversationContext {
  return { ...INITIAL_CONTEXT };
}

/**
 * Returns an updated copy of the conversation context after a voice turn.
 * Pure function so React state updates stay predictable.
 */
export function updateConversationContext(
  current: ConversationContext,
  update: ConversationContextUpdate,
): ConversationContext {
  const nextProjectId =
    update.lastProject !== undefined
      ? (update.lastProject?.id ?? null)
      : update.lastProjectId !== undefined
        ? update.lastProjectId
        : current.lastProjectId;

  return {
    lastIntent: update.lastIntent !== undefined ? update.lastIntent : current.lastIntent,
    lastTopic: update.lastTopic !== undefined ? update.lastTopic : current.lastTopic,
    lastProjectId: nextProjectId,
    lastSectionId:
      update.lastSectionId !== undefined ? update.lastSectionId : current.lastSectionId,
    turnCount: current.turnCount + 1,
  };
}

/**
 * Resets the conversation context back to its initial state (used on assistant close).
 */
export function resetConversationContext(): ConversationContext {
  return { ...INITIAL_CONTEXT };
}
