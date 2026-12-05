import { BrainCircuit, Code2, Database, Layout, Server, Wrench } from 'lucide-react';
import { motion, type Variants } from 'motion/react';
import type { ReactNode } from 'react';
import { SKILL_CATEGORIES } from '../data/portfolioData';
import { ANIMATION_EASE, fadeUp, staggerContainer, VIEWPORT_CONFIG } from '../lib/animations';
import { AnimatedText } from './AnimatedText';

const skillListVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const skillItemVariants: Variants = {
  hidden: { opacity: 0, y: 6 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: ANIMATION_EASE,
    },
  },
};

const CATEGORY_ICONS: Record<string, ReactNode> = {
  languages: <Code2 className="h-5 w-5 text-amber-600 dark:text-yellow-400" aria-hidden="true" />,
  aiml: <BrainCircuit className="h-5 w-5 text-amber-600 dark:text-yellow-400" aria-hidden="true" />,
  frontend: <Layout className="h-5 w-5 text-amber-600 dark:text-yellow-400" aria-hidden="true" />,
  backend: <Server className="h-5 w-5 text-amber-600 dark:text-yellow-400" aria-hidden="true" />,
  databases: <Database className="h-5 w-5 text-amber-600 dark:text-yellow-400" aria-hidden="true" />,
  tools: <Wrench className="h-5 w-5 text-amber-600 dark:text-yellow-400" aria-hidden="true" />,
};

export function Skills() {
  return (
    <section id="skills" className="border-b border-[var(--border-section)] bg-[var(--bg-primary)] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_CONFIG}
          className="max-w-2xl"
        >
          <p className="font-mono text-xs uppercase tracking-wider text-amber-600 dark:text-yellow-400">
            Technical Capabilities
          </p>
          <AnimatedText
            as="h2"
            mode="words"
            text="Skills across AI/ML & Full Stack Engineering"
            className="mt-3 font-display text-3xl font-bold tracking-tight text-[var(--text-heading)] sm:text-4xl"
          />
          <p className="mt-3 text-base text-[var(--text-muted)]">
            Tools, frameworks, and foundational languages used to build machine learning pipelines,
            spatial databases, and responsive applications.
          </p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_CONFIG}
          className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
        >
          {SKILL_CATEGORIES.map((category) => {
            const isAiMl = category.id === 'aiml';
            return (
              <motion.article
                key={category.id}
                variants={fadeUp}
                whileHover={{ scale: 1.02, y: -4, transition: { duration: 0.2 } }}
                className={`group flex flex-col justify-between rounded-xl border bg-[var(--bg-surface)] p-6 shadow-xs dark:shadow-none transition-all duration-200 ${
                  isAiMl
                    ? 'border-amber-500/50 dark:border-yellow-400/40 hover:border-amber-500 dark:hover:border-yellow-400/80 hover:shadow-[0_8px_24px_rgba(245,158,11,0.2)] dark:hover:shadow-[0_8px_24px_rgba(250,204,21,0.16)]'
                    : 'border-[var(--border-card)] hover:border-amber-500/50 dark:hover:border-yellow-400/40 hover:shadow-[0_8px_24px_rgba(245,158,11,0.15)] dark:hover:shadow-[0_8px_24px_rgba(250,204,21,0.12)]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-[var(--text-primary)] transition-colors duration-150 group-hover:text-amber-600 dark:group-hover:text-yellow-400">
                        {category.title}
                      </h3>
                      <p className="mt-1 text-xs text-[var(--text-muted)]">{category.subtitle}</p>
                    </div>
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-card)] bg-[var(--bg-primary)] transition-all duration-200 group-hover:scale-105 group-hover:border-amber-500/50 dark:group-hover:border-yellow-400/50">
                      {CATEGORY_ICONS[category.id]}
                    </div>
                  </div>

                  <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
                    <motion.ul
                      variants={skillListVariants}
                      className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-[var(--text-secondary)]"
                    >
                      {category.items.map((skill) => (
                        <motion.li
                          key={skill}
                          variants={skillItemVariants}
                          className="truncate py-0.5 transition-colors duration-150 group-hover:text-[var(--text-primary)]"
                        >
                          <span className="mr-2 text-amber-500 dark:text-yellow-400/85" aria-hidden="true">
                            ·
                          </span>
                          {skill}
                        </motion.li>
                      ))}
                    </motion.ul>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
