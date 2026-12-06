import { PORTFOLIO_CONFIG } from '../config/portfolioConfig';
import {
  ABOUT_HIGHLIGHTS,
  ABOUT_STATS,
  CERTIFICATIONS,
  EDUCATION_ITEMS,
  EXPERIENCE_ITEMS,
  NAV_ITEMS,
  PROJECTS,
  RESEARCH_HIGHLIGHT,
  SKILL_CATEGORIES,
  type ProjectItem,
} from './portfolioData';

/**
 * Represents the 5 states of the voice-only portfolio assistant.
 */
export type VoiceAssistantState =
  | 'idle'
  | 'listening'
  | 'processing'
  | 'speaking'
  | 'error';

/**
 * Supported question and command categories.
 */
export type VoiceIntentType =
  | 'greeting'
  | 'about'
  | 'skills'
  | 'projects_all'
  | 'projects_aiml'
  | 'projects_fullstack'
  | 'project_detail'
  | 'experience'
  | 'education'
  | 'research'
  | 'certifications'
  | 'contact'
  | 'navigate'
  | 'help'
  | 'unknown';

export const VOICE_MESSAGES = {
  greeting:
    "Hi! I'm Doraemi, your personal AI assistant. It's lovely to meet you! How can I help you explore Bairavi's portfolio today?",
  voicePreview:
    "Hello! I'm Doraemi, your personal AI portfolio assistant. How can I help you today?",
  permissionNote:
    'Microphone access is only requested when you click Listen. Some browsers use online speech recognition services to process audio.',
  unsupportedBrowser:
    'Speech recognition is not supported in this browser. Please try a Chromium-based browser like Chrome or Edge.',
  permissionDenied:
    'Microphone permission was denied. Please allow microphone access in your browser settings and try again.',
  noSpeechDetected:
    "I didn't catch anything. Please click the microphone and speak again.",
  recognitionError:
    'Something went wrong with speech recognition. Please try clicking the microphone again.',
  unavailableInfo:
    "I'm sorry, that information is not available in Bairavi's verified portfolio data. You can ask about her skills, projects, experience, research, education, or contact details.",
  help:
    "I'm Doraemi. You can ask: Who is Bairavi, What are her AI/ML projects, Tell me about Formiva, What is her experience, or say Navigate to Contact.",
} as const;

/**
 * Maps spoken navigation phrases to existing section IDs in NAV_ITEMS.
 */
export const NAVIGATION_TARGETS: ReadonlyArray<{
  sectionId: (typeof NAV_ITEMS)[number]['id'] | 'resume';
  label: string;
  keywords: readonly string[];
}> = [
  { sectionId: 'home', label: 'Home', keywords: ['home', 'top', 'beginning', 'start'] },
  { sectionId: 'about', label: 'About', keywords: ['about', 'bio', 'introduction'] },
  { sectionId: 'skills', label: 'Skills', keywords: ['skill', 'skills', 'tech stack', 'technologies'] },
  { sectionId: 'projects', label: 'Projects', keywords: ['project', 'projects', 'work'] },
  { sectionId: 'experience', label: 'Experience', keywords: ['experience', 'internship', 'internships'] },
  { sectionId: 'research', label: 'Research', keywords: ['research', 'paper', 'publication', 'certificates', 'certifications'] },
  { sectionId: 'education', label: 'Education', keywords: ['education', 'college', 'school', 'degree', 'academic'] },
  { sectionId: 'resume', label: 'Resume', keywords: ['resume', 'cv'] },
  { sectionId: 'contact', label: 'Contact', keywords: ['contact', 'email', 'reach', 'social'] },
];

/**
 * Lightweight adapter functions that turn verified portfolioData.ts & portfolioConfig.ts
 * entries into concise, natural-sounding spoken responses without duplicating data.
 */
export const PORTFOLIO_VOICE_ADAPTER = {
  getAboutSummary(): string {
    const kpr = EDUCATION_ITEMS[0];
    const focusTitles = ABOUT_HIGHLIGHTS.map((item) => item.title).join(', ');
    const statCount = ABOUT_STATS[0]?.value ?? String(PROJECTS.length);
    return `Bairavi S is a B.E. Computer Science and Engineering student specializing in Artificial Intelligence and Machine Learning at ${kpr.institution}. She focuses on ${focusTitles}, and has built ${statCount} featured AI/ML and full-stack projects.`;
  },

  getSkillsSummary(): string {
    const core = SKILL_CATEGORIES.slice(0, 4)
      .map((cat) => `${cat.title}, including ${cat.items.slice(0, 4).join(', ')}`)
      .join('. ');
    return `Here are Bairavi's core skills. ${core}. She also works with PostgreSQL, PostGIS, Docker, and Git.`;
  },

  getProjectsSummary(categoryFilter?: 'AI/ML' | 'Full Stack'): string {
    const filtered = categoryFilter
      ? PROJECTS.filter((p) => p.categories.includes(categoryFilter))
      : PROJECTS;
    const names = filtered.map((p) => p.shortTitle).join(', ');
    const prefix = categoryFilter
      ? `Bairavi has ${filtered.length} ${categoryFilter} projects`
      : `Bairavi has ${filtered.length} featured projects`;
    return `${prefix}: ${names}. You can ask me for details or technologies used in any of them.`;
  },

  getProjectDetail(project: ProjectItem): string {
    const topTech = project.technologies.slice(0, 5).join(', ');
    return `${project.title}. ${project.description} Key technologies include ${topTech}.`;
  },

  getProjectTechnologies(project: ProjectItem): string {
    return `${project.shortTitle} is built using ${project.technologies.join(', ')}.`;
  },

  getExperienceSummary(): string {
    const item = EXPERIENCE_ITEMS[0];
    if (!item) return VOICE_MESSAGES.unavailableInfo;
    return `Bairavi worked as a ${item.role} at ${item.company} from ${item.period}. She built responsive web projects using ${item.technologies.join(', ')}.`;
  },

  getEducationSummary(): string {
    const entries = EDUCATION_ITEMS.map(
      (edu) => `${edu.degree} at ${edu.institution} (${edu.scoreLabel})`,
    );
    return `Bairavi's academic background includes: ${entries.join('; ')}.`;
  },

  getResearchSummary(): string {
    return `${RESEARCH_HIGHLIGHT.title}. ${RESEARCH_HIGHLIGHT.summary} She also holds ${CERTIFICATIONS.length} verified certifications, participation certificates, and research credentials.`;
  },

  getCertificationsSummary(): string {
    const featured = CERTIFICATIONS.filter((c) => c.isFeatured)
      .slice(0, 4)
      .map((c) => `${c.title} from ${c.issuer}`)
      .join(', ');
    return `Bairavi has ${CERTIFICATIONS.length} credentials, including ${featured}.`;
  },

  getContactSummary(): string {
    const { social } = PORTFOLIO_CONFIG;
    return `You can reach Bairavi by email at ${social.email}. She is based in ${social.location}, and her LinkedIn, GitHub, LeetCode, SkillRack, and CodeChef profiles are linked in the Contact section.`;
  },
} as const;
