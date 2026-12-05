import {
  Activity,
  AlertCircle,
  ArrowRight,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  Cpu,
  Database,
  ExternalLink,
  FileText,
  Github,
  Layers,
  Settings,
  Shield,
  Sparkles,
  Video,
  Wrench,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { PROJECTS, type ProjectCategory, type ProjectItem } from '../data/portfolioData';
import { fadeUp, staggerContainer, VIEWPORT_CONFIG } from '../lib/animations';
import { AnimatedText } from './AnimatedText';
import { ProjectDiagram } from './ProjectDiagram';
import { ProjectModal } from './ProjectModal';

type FilterOption = 'All' | ProjectCategory;

const FILTER_OPTIONS: FilterOption[] = ['All', 'AI/ML', 'Full Stack'];

function HighlightIcon({ name, className = 'h-3.5 w-3.5' }: { name: string; className?: string }) {
  switch (name) {
    case 'Shield':
      return <Shield className={className} aria-hidden="true" />;
    case 'Bell':
      return <Bell className={className} aria-hidden="true" />;
    case 'Sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'Video':
      return <Video className={className} aria-hidden="true" />;
    case 'Database':
      return <Database className={className} aria-hidden="true" />;
    case 'FileText':
      return <FileText className={className} aria-hidden="true" />;
    case 'BrainCircuit':
      return <BrainCircuit className={className} aria-hidden="true" />;
    case 'Layers':
      return <Layers className={className} aria-hidden="true" />;
    case 'BookOpen':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'Cpu':
      return <Cpu className={className} aria-hidden="true" />;
    case 'Activity':
      return <Activity className={className} aria-hidden="true" />;
    case 'Wrench':
      return <Wrench className={className} aria-hidden="true" />;
    case 'Award':
      return <Award className={className} aria-hidden="true" />;
    case 'AlertCircle':
      return <AlertCircle className={className} aria-hidden="true" />;
    case 'BarChart3':
      return <BarChart3 className={className} aria-hidden="true" />;
    default:
      return <CheckCircle2 className={className} aria-hidden="true" />;
  }
}

function ProjectThumbnail({
  imageUrl,
  title,
  diagramId,
}: {
  imageUrl?: string;
  title: string;
  diagramId: ProjectItem['diagramId'];
}) {
  const [hasError, setHasError] = useState(false);

  if (imageUrl && !hasError) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#07070A]">
        <img
          src={imageUrl}
          alt={`${title} preview`}
          className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
          loading="lazy"
          draggable={false}
          onError={() => setHasError(true)}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      </div>
    );
  }

  return (
    <ProjectDiagram
      diagramId={diagramId}
      compact={true}
      className="h-full w-full"
    />
  );
}

export function Projects() {
  const [selectedFilter, setSelectedFilter] = useState<FilterOption>('All');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const filteredProjects =
    selectedFilter === 'All'
      ? PROJECTS
      : PROJECTS.filter((project) =>
          project.categories.includes(selectedFilter as ProjectCategory)
        );

  return (
    <section id="projects" className="border-b border-[var(--border-section)] bg-[var(--bg-tertiary)] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_CONFIG}
          className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
        >
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-wider text-amber-600 dark:text-amber-400">
              PROJECTS
            </p>
            <AnimatedText
              as="h2"
              mode="words"
              text="My Projects"
              className="mt-3 font-display text-3xl font-bold tracking-tight text-[var(--text-heading)] sm:text-4xl lg:text-5xl"
            />
            <p className="mt-3 text-base text-[var(--text-muted)] sm:text-lg">
              Innovative solutions, creative ideas and real-world applications.
            </p>
          </div>

          {/* Filter Controls */}
          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-[var(--border-card)] bg-[var(--bg-surface)] p-1 shadow-xs dark:shadow-none sm:rounded-full"
            role="group"
            aria-label="Filter projects by category"
          >
            {FILTER_OPTIONS.map((option) => {
              const isSelected = selectedFilter === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedFilter(option)}
                  className={`relative min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                    isSelected
                      ? 'text-zinc-950'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-alt)] hover:text-[var(--text-heading)]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="project-filter-pill"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-400 shadow-[0_0_16px_rgba(245,158,11,0.3)]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{option}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Compact Project Cards */}
        <motion.div
          key={selectedFilter}
          layout
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_CONFIG}
          className="mt-10 space-y-4 sm:space-y-5"
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project) => {
              const hasGithubUrl = Boolean(project.githubUrl && project.githubUrl.trim().length > 0);
              const hasLiveUrl = Boolean(project.liveUrl && project.liveUrl.trim().length > 0);

              return (
                <motion.article
                  key={project.id}
                  layout
                  variants={fadeUp}
                  exit={{ opacity: 0, scale: 0.98 }}
                  whileHover={{ y: -8, transition: { duration: 0.2 } }}
                  className="group relative overflow-hidden rounded-2xl border border-amber-500/35 dark:border-amber-500/30 bg-[var(--bg-surface)] dark:bg-[#0B0B0E]/95 shadow-[0_4px_20px_rgba(245,158,11,0.08)] dark:shadow-[0_0_20px_rgba(245,158,11,0.08)] transition-all duration-300 hover:border-amber-500/70 dark:hover:border-amber-400/60 hover:shadow-[0_14px_34px_rgba(245,158,11,0.22)] dark:hover:shadow-[0_14px_34px_rgba(245,158,11,0.22)]"
                >
                {/* Inner layout: image left, content right */}
                <div className="flex flex-col sm:flex-row sm:items-stretch">
                  {/* Visual Panel — real image with smooth hover transition, fallback to diagram */}
                  <div className="relative w-full overflow-hidden border-b border-amber-500/20 bg-[#07070A] sm:w-[220px] sm:shrink-0 sm:border-b-0 sm:border-r md:w-[260px]">
                    <div className="h-[180px] sm:h-full">
                      <ProjectThumbnail
                        imageUrl={project.imageUrl}
                        title={project.title}
                        diagramId={project.diagramId}
                      />
                    </div>
                  </div>

                  {/* Content Panel */}
                  <div className="flex flex-1 flex-col justify-between gap-3 p-4 sm:p-5">
                    {/* Top: badge + title + description */}
                    <div>
                      {/* Category Badge */}
                      <div className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                        <Settings className="h-2.5 w-2.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                        <span>{project.categoryDisplay || project.categories.join(' / ')}</span>
                      </div>

                      {/* Title */}
                      <h3 className="mt-2 text-sm font-bold leading-snug tracking-tight text-[var(--text-heading)] sm:text-base md:text-[1rem] line-clamp-2">
                        {project.title}
                      </h3>

                      {/* Description */}
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)] line-clamp-2 sm:text-[13px]">
                        {project.description}
                      </p>
                    </div>

                    {/* Middle: Highlights + Tech tags */}
                    <div className="space-y-2.5">
                      {/* Feature Highlights */}
                      {project.featuredHighlights && project.featuredHighlights.length > 0 && (
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                          {project.featuredHighlights.slice(0, 3).map((highlight, hIdx) => (
                            <div
                              key={hIdx}
                              className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)]"
                            >
                              <HighlightIcon
                                name={highlight.icon}
                                className="h-3 w-3 text-amber-600 dark:text-amber-400 shrink-0"
                              />
                              <span>{highlight.label}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Tech Tags */}
                      <div className="flex flex-wrap gap-1.5">
                        {project.technologies.slice(0, 6).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-[var(--border-card)] bg-[var(--bg-surface-alt)] dark:bg-[#131317] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--text-muted)]"
                          >
                            {tech}
                          </span>
                        ))}
                        {project.technologies.length > 6 && (
                          <span className="rounded-md border border-[var(--border-card)] bg-[var(--bg-surface-alt)] dark:bg-[#131317] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--text-subtle)]">
                            +{project.technologies.length - 6} more
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Bottom: Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2">
                      {/* View Details */}
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setActiveProject(project)}
                        className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-400 px-4 py-1.5 text-xs font-bold text-zinc-950 shadow-[0_0_14px_rgba(245,158,11,0.28)] transition-all duration-150 hover:brightness-110 hover:shadow-[0_0_22px_rgba(245,158,11,0.42)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
                      >
                        <span>View Details</span>
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </motion.button>

                      {/* GitHub */}
                      {hasGithubUrl && (
                        <motion.a
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.97 }}
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`View ${project.title} source code on GitHub`}
                          className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-zinc-300 dark:border-zinc-700 bg-transparent px-4 py-1.5 text-xs font-semibold text-[var(--text-heading)] transition-all duration-150 hover:border-amber-500 dark:hover:border-amber-400 hover:text-amber-700 dark:hover:text-amber-300 hover:bg-amber-500/10 dark:hover:bg-amber-400/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
                        >
                          <Github className="h-3 w-3" aria-hidden="true" />
                          <span>GitHub</span>
                        </motion.a>
                      )}

                      {/* Live Demo */}
                      {hasLiveUrl && (
                        <motion.a
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.97 }}
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${project.title} live deployment`}
                          className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-surface-alt)] dark:bg-zinc-900/60 px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-zinc-400 dark:hover:border-zinc-600 hover:text-[var(--text-heading)]"
                        >
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          <span>Demo</span>
                        </motion.a>
                      )}
                    </div>
                  </div>
                </div>
              </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Reusable Project Details Modal */}
      <ProjectModal project={activeProject} onClose={() => setActiveProject(null)} />
    </section>
  );
}
