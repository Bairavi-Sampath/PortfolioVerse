import { PROJECTS, type ProjectItem } from '../data/portfolioData';
import {
  NAVIGATION_TARGETS,
  PORTFOLIO_VOICE_ADAPTER,
  VOICE_MESSAGES,
  type VoiceIntentType,
} from '../data/voiceAssistantData';
import {
  updateConversationContext,
  type ConversationContext,
} from './conversationManager';

/**
 * Result returned by the deterministic voice intent engine.
 */
export interface VoiceIntentResult {
  intent: VoiceIntentType;
  responseText: string;
  navigateToSectionId?: string;
  nextContext: ConversationContext;
}

const NAVIGATION_VERBS = [
  'go to',
  'go back to',
  'navigate to',
  'open',
  'scroll to',
  'jump to',
  'take me to',
  'show me',
  'show my',
] as const;

const FOLLOW_UP_PHRASES = [
  'tell me more',
  'more details',
  'more about it',
  'that project',
  'this project',
  'those technologies',
  'what about it',
  'how does it work',
  'its tech',
  'its technologies',
] as const;

const TECH_QUESTION_WORDS = [
  'technology',
  'technologies',
  'tech stack',
  'stack',
  'tools',
  'built with',
  'framework',
  'frameworks',
  'languages',
] as const;

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^\w\s/-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function includesAny(text: string, terms: readonly string[]): boolean {
  return terms.some((term) => text.includes(term));
}

/**
 * Matches a spoken query against PROJECTS dynamically without hardcoding descriptions.
 */
function findMatchingProject(normalized: string): ProjectItem | undefined {
  return PROJECTS.find((project) => {
    const idTokens = project.id.replace(/-/g, ' ');
    const shortLower = project.shortTitle.toLowerCase();
    const titleLower = project.title.toLowerCase();

    if (
      normalized.includes(idTokens) ||
      normalized.includes(shortLower) ||
      normalized.includes(titleLower)
    ) {
      return true;
    }

    // Match distinctive significant words (>= 4 chars) from shortTitle or id
    const candidateWords = `${idTokens} ${shortLower}`
      .split(/\s+/)
      .filter((word) => word.length >= 4 && !['smart', 'model', 'system', 'project'].includes(word));

    return candidateWords.some((word) => normalized.includes(word));
  });
}

function findNavigationTarget(normalized: string): { sectionId: string; label: string } | undefined {
  const hasNavVerb = includesAny(normalized, NAVIGATION_VERBS);
  if (!hasNavVerb) return undefined;

  const target = NAVIGATION_TARGETS.find((entry) =>
    includesAny(normalized, entry.keywords),
  );
  return target ? { sectionId: target.sectionId, label: target.label } : undefined;
}

/**
 * Processes a spoken English transcript against verified portfolio data and conversation context.
 */
export function resolveVoiceIntent(
  rawTranscript: string,
  context: ConversationContext,
): VoiceIntentResult {
  const normalized = normalizeText(rawTranscript);

  if (!normalized) {
    return {
      intent: 'unknown',
      responseText: VOICE_MESSAGES.noSpeechDetected,
      nextContext: context,
    };
  }

  // 1. Navigation commands (uses existing NAV_ITEMS section IDs)
  const navTarget = findNavigationTarget(normalized);
  if (navTarget) {
    return {
      intent: 'navigate',
      responseText: `Navigating to the ${navTarget.label} section.`,
      navigateToSectionId: navTarget.sectionId,
      nextContext: updateConversationContext(context, {
        lastIntent: 'navigate',
        lastTopic: navTarget.label.toLowerCase(),
        lastSectionId: navTarget.sectionId,
      }),
    };
  }

  // 2. Greetings & Help
  if (
    includesAny(normalized, ['hello', 'hi ', 'hey', 'good morning', 'good afternoon', 'good evening']) ||
    normalized === 'hi'
  ) {
    return {
      intent: 'greeting',
      responseText: VOICE_MESSAGES.greeting,
      nextContext: updateConversationContext(context, {
        lastIntent: 'greeting',
        lastTopic: 'greeting',
      }),
    };
  }

  if (includesAny(normalized, ['help', 'what can i ask', 'what can you do', 'commands'])) {
    return {
      intent: 'help',
      responseText: VOICE_MESSAGES.help,
      nextContext: updateConversationContext(context, {
        lastIntent: 'help',
        lastTopic: 'help',
      }),
    };
  }

  // 3. Specific project match (by name/keywords in PROJECTS)
  const matchedProject = findMatchingProject(normalized);
  const asksAboutTech = includesAny(normalized, TECH_QUESTION_WORDS);

  if (matchedProject) {
    const responseText = asksAboutTech
      ? PORTFOLIO_VOICE_ADAPTER.getProjectTechnologies(matchedProject)
      : PORTFOLIO_VOICE_ADAPTER.getProjectDetail(matchedProject);

    return {
      intent: 'project_detail',
      responseText,
      nextContext: updateConversationContext(context, {
        lastIntent: 'project_detail',
        lastTopic: 'projects',
        lastProject: matchedProject,
      }),
    };
  }

  // 4. Follow-up questions referencing previous context ("it", "that project", "tell me more")
  const isFollowUp =
    includesAny(normalized, FOLLOW_UP_PHRASES) ||
    /\b(it|its|that|those)\b/.test(normalized);

  if (isFollowUp && context.lastProjectId) {
    const previousProject = PROJECTS.find((p) => p.id === context.lastProjectId);
    if (previousProject) {
      const responseText = asksAboutTech
        ? PORTFOLIO_VOICE_ADAPTER.getProjectTechnologies(previousProject)
        : `${previousProject.shortTitle} addresses this problem: ${previousProject.problemAddressed} Key contributions include ${previousProject.contributions.slice(0, 2).join(' ')}`;

      return {
        intent: 'project_detail',
        responseText,
        nextContext: updateConversationContext(context, {
          lastIntent: 'project_detail',
          lastTopic: 'projects',
          lastProject: previousProject,
        }),
      };
    }
  }

  // 5. Project category or general project questions
  if (includesAny(normalized, ['ai ml', 'ai/ml', 'machine learning', 'artificial intelligence']) && normalized.includes('project')) {
    return {
      intent: 'projects_aiml',
      responseText: PORTFOLIO_VOICE_ADAPTER.getProjectsSummary('AI/ML'),
      nextContext: updateConversationContext(context, {
        lastIntent: 'projects_aiml',
        lastTopic: 'projects',
      }),
    };
  }

  if (includesAny(normalized, ['full stack', 'fullstack', 'web project']) && normalized.includes('project')) {
    return {
      intent: 'projects_fullstack',
      responseText: PORTFOLIO_VOICE_ADAPTER.getProjectsSummary('Full Stack'),
      nextContext: updateConversationContext(context, {
        lastIntent: 'projects_fullstack',
        lastTopic: 'projects',
      }),
    };
  }

  if (includesAny(normalized, ['project', 'projects', 'built', 'portfolio work'])) {
    return {
      intent: 'projects_all',
      responseText: PORTFOLIO_VOICE_ADAPTER.getProjectsSummary(),
      nextContext: updateConversationContext(context, {
        lastIntent: 'projects_all',
        lastTopic: 'projects',
      }),
    };
  }

  // 6. About Bairavi
  if (includesAny(normalized, ['who is', 'about', 'bairavi', 'introduce', 'background', 'yourself'])) {
    return {
      intent: 'about',
      responseText: PORTFOLIO_VOICE_ADAPTER.getAboutSummary(),
      nextContext: updateConversationContext(context, {
        lastIntent: 'about',
        lastTopic: 'about',
      }),
    };
  }

  // 7. Skills & technologies
  if (includesAny(normalized, ['skill', 'skills', ...TECH_QUESTION_WORDS])) {
    return {
      intent: 'skills',
      responseText: PORTFOLIO_VOICE_ADAPTER.getSkillsSummary(),
      nextContext: updateConversationContext(context, {
        lastIntent: 'skills',
        lastTopic: 'skills',
      }),
    };
  }

  // 8. Experience / Internship
  if (includesAny(normalized, ['experience', 'intern', 'internship', 'novitech', 'work history'])) {
    return {
      intent: 'experience',
      responseText: PORTFOLIO_VOICE_ADAPTER.getExperienceSummary(),
      nextContext: updateConversationContext(context, {
        lastIntent: 'experience',
        lastTopic: 'experience',
      }),
    };
  }

  // 9. Research & Publications
  if (includesAny(normalized, ['research', 'paper', 'publication', 'springer', 'cicps', 'scopus'])) {
    return {
      intent: 'research',
      responseText: PORTFOLIO_VOICE_ADAPTER.getResearchSummary(),
      nextContext: updateConversationContext(context, {
        lastIntent: 'research',
        lastTopic: 'research',
      }),
    };
  }

  // 10. Certifications
  if (includesAny(normalized, ['certificate', 'certificates', 'certification', 'certifications', 'badge', 'nptel'])) {
    return {
      intent: 'certifications',
      responseText: PORTFOLIO_VOICE_ADAPTER.getCertificationsSummary(),
      nextContext: updateConversationContext(context, {
        lastIntent: 'certifications',
        lastTopic: 'certifications',
      }),
    };
  }

  // 11. Education
  if (includesAny(normalized, ['education', 'college', 'degree', 'cgpa', 'school', 'sslc', 'hsc', 'study'])) {
    return {
      intent: 'education',
      responseText: PORTFOLIO_VOICE_ADAPTER.getEducationSummary(),
      nextContext: updateConversationContext(context, {
        lastIntent: 'education',
        lastTopic: 'education',
      }),
    };
  }

  // 12. Contact & Social Links
  if (includesAny(normalized, ['contact', 'email', 'reach', 'linkedin', 'github', 'leetcode', 'codechef', 'location'])) {
    return {
      intent: 'contact',
      responseText: PORTFOLIO_VOICE_ADAPTER.getContactSummary(),
      nextContext: updateConversationContext(context, {
        lastIntent: 'contact',
        lastTopic: 'contact',
      }),
    };
  }

  // 13. Fallback for unsupported or unclear questions
  return {
    intent: 'unknown',
    responseText: VOICE_MESSAGES.unavailableInfo,
    nextContext: updateConversationContext(context, {
      lastIntent: 'unknown',
    }),
  };
}
