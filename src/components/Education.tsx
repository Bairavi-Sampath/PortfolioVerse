import { GraduationCap } from 'lucide-react';
import { motion } from 'motion/react';
import { EDUCATION_ITEMS } from '../data/portfolioData';
import {
  ANIMATION_DURATION,
  ANIMATION_EASE,
  fadeUp,
  staggerContainer,
  VIEWPORT_CONFIG,
} from '../lib/animations';
import { AnimatedText } from './AnimatedText';

export function Education() {
  return (
    <section
      id="education"
      className="border-b border-[var(--border-section)] bg-[var(--bg-primary)] py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_CONFIG}
          className="max-w-2xl"
        >
          <p className="font-mono text-xs uppercase tracking-wider text-amber-600 dark:text-yellow-400">
            Academic Background
          </p>
          <AnimatedText
            as="h2"
            mode="words"
            text="Education timeline"
            className="mt-2 font-display text-2xl font-bold tracking-tight text-[var(--text-heading)] sm:text-3xl lg:text-4xl"
          />
        </motion.div>

        <div className="relative mt-8 sm:mt-10">
          {/* Subtle Vertical Timeline Connector */}
          <motion.div
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={VIEWPORT_CONFIG}
            transition={{ duration: ANIMATION_DURATION.slow, ease: ANIMATION_EASE }}
            className="origin-top absolute top-4 bottom-4 left-3.5 w-px bg-[var(--border-card)] sm:left-4"
            aria-hidden="true"
          />

          <motion.ol
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_CONFIG}
            className="space-y-3.5 sm:space-y-4"
          >
            {EDUCATION_ITEMS.map((edu, index) => (
              <motion.li
                key={edu.id}
                variants={fadeUp}
                className="relative pl-9 sm:pl-11"
              >
                {/* Timeline node */}
                <motion.span
                  initial={{ scale: 0.5, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={VIEWPORT_CONFIG}
                  transition={{
                    duration: ANIMATION_DURATION.fast,
                    delay: index * 0.08 + 0.1,
                    ease: ANIMATION_EASE,
                  }}
                  className={`absolute top-4 left-1.5 flex h-4 w-4 items-center justify-center rounded-full border bg-[var(--bg-primary)] sm:left-2 ${index === 0
                    ? 'border-amber-500 dark:border-yellow-400'
                    : 'border-zinc-400 dark:border-zinc-700'
                    }`}
                  aria-hidden="true"
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${index === 0 ? 'bg-amber-500 dark:bg-yellow-400' : 'bg-zinc-400 dark:bg-zinc-500'
                      }`}
                  />
                </motion.span>

                <motion.article
                  whileHover={{ y: -2, transition: { duration: 0.15 } }}
                  className="rounded-xl border border-[var(--border-card)] bg-[var(--bg-surface)] p-4 shadow-xs dark:shadow-none transition-all duration-200 hover:border-amber-500/60 dark:hover:border-yellow-400/50 hover:shadow-[0_4px_20px_rgba(245,158,11,0.1)] dark:hover:shadow-[0_4px_20px_rgba(250,204,21,0.06)] sm:p-5"
                >
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-card)] bg-[var(--bg-primary)] text-amber-600 dark:text-yellow-400">
                        <GraduationCap className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                          <h3 className="font-display text-sm font-bold text-[var(--text-heading)] sm:text-base">
                            {edu.institution}
                          </h3>
                          {edu.location && (
                            <span className="font-mono text-xs text-[var(--text-muted)]">
                              · {edu.location}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs font-medium text-[var(--text-secondary)] sm:text-sm">
                          {edu.degree}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1 border-t border-[var(--border-subtle)] sm:border-t-0 sm:pt-0 sm:flex-col sm:items-end sm:gap-1 shrink-0">
                      {edu.period && (
                        <p className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                          {edu.period}
                        </p>
                      )}
                      <p className="font-mono text-xs font-bold tabular-nums text-amber-600 dark:text-yellow-400 sm:text-sm">
                        {edu.scoreLabel}
                      </p>
                    </div>
                  </div>
                </motion.article>
              </motion.li>
            ))}
          </motion.ol>
        </div>
      </div>
    </section>
  );
}
