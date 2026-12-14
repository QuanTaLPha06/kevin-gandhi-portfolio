import React, { useEffect, useRef } from 'react';
import { ArrowDownRight, ArrowUpRight, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ABOUT,
  EXPERIENCE,
  ModalId,
  PROJECTS,
  SITE_META,
  SKILLS,
} from '../data/portfolio';
import { DecryptedText, SpotlightRow } from './MotionPrimitives';
import { soundEngine } from '../utils/soundEngine';

interface DialogProps {
  modalId: ModalId | null;
  returnFocusTo: HTMLElement | null;
  onClose: () => void;
}

interface ModalMeta {
  kicker: string;
  title: string;
  countLabel: string;
  sectionHref: string;
  sectionLabel: string;
}

const MODAL_META: Record<ModalId, ModalMeta> = {
  projects: {
    kicker: 'P / PROJECTS',
    title: 'Selected projects',
    countLabel: `${String(PROJECTS.length).padStart(2, '0')} entries`,
    sectionHref: '#projects',
    sectionLabel: 'View on page',
  },
  featured: {
    kicker: 'F / FEATURED BUILD',
    title: 'Astral_Quant',
    countLabel: '01 spotlight',
    sectionHref: '#projects',
    sectionLabel: 'View on page',
  },
  about: {
    kicker: 'O / ABOUT ME',
    title: 'About Kevin',
    countLabel: 'Profile',
    sectionHref: '#about',
    sectionLabel: 'View on page',
  },
  education: {
    kicker: 'O / EDUCATION',
    title: 'Still learning',
    countLabel: `${String(ABOUT.education.length).padStart(2, '0')} institutions`,
    sectionHref: '#about',
    sectionLabel: 'View on page',
  },
  experience: {
    kicker: 'R / EXPERIENCE',
    title: 'Where I lead',
    countLabel: `${String(EXPERIENCE.length).padStart(2, '0')} roles`,
    sectionHref: '#experience',
    sectionLabel: 'View on page',
  },
  leadership: {
    kicker: 'L / LEADERSHIP',
    title: 'Behind the fests',
    countLabel: `${String(EXPERIENCE.length).padStart(2, '0')} roles`,
    sectionHref: '#experience',
    sectionLabel: 'View on page',
  },
  skills: {
    kicker: 'T / TOOLKIT',
    title: 'My toolkit',
    countLabel: '03 stacks',
    sectionHref: '#skills',
    sectionLabel: 'View on page',
  },
  interests: {
    kicker: 'I / INTERESTS',
    title: 'Markets and code',
    countLabel: `${String(SKILLS.interests.length).padStart(2, '0')} areas`,
    sectionHref: '#skills',
    sectionLabel: 'View on page',
  },
};

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selectors = [
    'a[href]',
    'button:not([disabled])',
    'textarea:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(',');
  return Array.from(container.querySelectorAll<HTMLElement>(selectors)).filter(
    (el) => !el.hasAttribute('aria-hidden') && el.offsetParent !== null,
  );
}

export const Dialog: React.FC<DialogProps> = ({ modalId, returnFocusTo, onClose }) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!modalId) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusFrame = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && panelRef.current) {
        const focusables = getFocusableElements(panelRef.current);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (
            document.activeElement === first ||
            !panelRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !panelRef.current.contains(document.activeElement)
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      if (returnFocusTo && document.body.contains(returnFocusTo)) {
        returnFocusTo.focus();
      }
    };
  }, [modalId, onClose, returnFocusTo]);

  const meta = modalId ? MODAL_META[modalId] : null;
  const astral = PROJECTS.find((p) => p.id === 'astral-quant') ?? PROJECTS[0];

  const handleViewOnPage = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!meta) return;
    e.preventDefault();
    soundEngine.playUiClick();
    const targetId = meta.sectionHref.replace('#', '');
    onClose();
    window.requestAnimationFrame(() => {
      const target = document.getElementById(targetId);
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const itemMotion = (index: number) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.34,
            delay: 0.06 + index * 0.045,
            ease: [0.16, 1, 0.3, 1] as const,
          },
        };

  return (
    <AnimatePresence>
      {modalId && meta && (
        <motion.div
          key="console-modal-backdrop"
          data-testid="console-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReduced ? 0.05 : 0.22, ease: 'easeOut' }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 sm:p-6 backdrop-blur-md"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              onClose();
            }
          }}
        >
          <motion.div
            key={modalId}
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="console-dialog-title"
            aria-describedby="console-dialog-body"
            data-testid={`modal-${modalId}`}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 18 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.975, y: 10 }}
            transition={
              prefersReduced
                ? { duration: 0.05 }
                : { type: 'spring', stiffness: 360, damping: 32, mass: 0.85 }
            }
            className="relative flex max-h-[84svh] w-full max-w-3xl flex-col overflow-hidden rounded-lg bg-[#141417] text-[#F5F5F7] border border-white/14 shadow-[0_32px_90px_rgba(0,0,0,0.88)]"
          >
            {/* Top hardware hairline accent */}
            <div
              aria-hidden="true"
              className="h-[2px] w-full shrink-0 bg-gradient-to-r from-[#F8A91F] via-[#FDE3CF]/55 to-transparent"
            />

            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 bg-[#18181C]/90 px-6 sm:px-8 py-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <p className="font-ui-mono text-[11px] uppercase tracking-[0.18em] text-[#F8A91F]">
                    <DecryptedText text={meta.kicker} speedMs={24} />
                  </p>
                  <span aria-hidden="true" className="text-white/20 text-[11px]">
                    /
                  </span>
                  <span className="font-ui-mono text-[11px] uppercase tracking-[0.14em] text-[#9CA3AF]">
                    {meta.countLabel}
                  </span>
                </div>
                <h2
                  id="console-dialog-title"
                  className="mt-1.5 font-display text-3xl sm:text-[2.6rem] font-black uppercase leading-[0.95] tracking-wide text-[#FDE3CF]"
                >
                  {meta.title}
                </h2>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onClose();
                }}
                aria-label="Close dialog"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded border border-white/18 bg-white/[0.03] px-3.5 py-1.5 font-ui-mono text-xs uppercase tracking-[0.12em] text-[#FDE3CF] hover:bg-[#FDE3CF] hover:text-[#0A0A0A] hover:border-[#FDE3CF] transition-colors cursor-pointer focus-ring-dark shrink-0"
              >
                <span>Close</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Body with Custom Dark Scrollbar */}
            <div
              id="console-dialog-body"
              className="console-modal-scroll overflow-y-auto px-6 sm:px-8 py-6 space-y-6 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8]"
            >
              {modalId === 'projects' && (
                <div className="divide-y divide-white/10">
                  {PROJECTS.map((project, idx) => (
                    <motion.article
                      key={project.id}
                      {...itemMotion(idx)}
                      className="py-2 first:pt-0 last:pb-0"
                    >
                      <SpotlightRow
                        className="rounded-md px-4 py-4 -mx-4 transition-colors hover:bg-white/[0.025]"
                        spotlightColor="rgba(248, 169, 31, 0.08)"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1.5">
                          <div className="flex items-baseline gap-3">
                            <span className="font-ui-mono tabular-nums text-xs font-bold text-[#F8A91F]">
                              {project.number}
                            </span>
                            <h3 className="text-lg sm:text-[1.15rem] font-semibold tracking-tight text-white">
                              {project.title}
                            </h3>
                          </div>
                          <span className="font-ui-mono text-[11px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                            {project.category}
                          </span>
                        </div>
                        <p className="mt-2 font-ui-mono text-xs text-[#FDE3CF]/80">
                          {project.stack.join(' · ')}
                        </p>
                        <p className="mt-2.5 text-[#D4D4D8] leading-[1.68]">{project.description}</p>
                        <div className="mt-3 flex flex-wrap items-center gap-5">
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => soundEngine.playUiClick()}
                              className="group inline-flex items-center gap-1 font-ui-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#FDE3CF] hover:text-[#F8A91F] transition-colors focus-ring-dark"
                            >
                              <span>Live Demo</span>
                              <ArrowUpRight
                                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                aria-hidden="true"
                              />
                            </a>
                          )}
                          <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => soundEngine.playUiClick()}
                            className="group inline-flex items-center gap-1 font-ui-mono text-[11px] uppercase tracking-[0.14em] text-[#F8A91F] hover:text-[#FDE3CF] transition-colors focus-ring-dark"
                          >
                            <span>View Repository</span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              aria-hidden="true"
                            />
                          </a>
                        </div>
                      </SpotlightRow>
                    </motion.article>
                  ))}
                </div>
              )}

              {modalId === 'featured' && (
                <motion.div {...itemMotion(0)} className="space-y-5">
                  <div>
                    <p className="font-ui-mono text-xs uppercase tracking-[0.14em] text-[#A1A1AA]">
                      {astral.number} · {astral.category}
                    </p>
                    <p className="mt-2 font-ui-mono text-xs text-[#F8A91F]">
                      {astral.stack.join(' · ')}
                    </p>
                  </div>
                  <p className="text-base leading-[1.75] text-[#F5F5F7]">{astral.description}</p>
                  <div className="border-t border-white/10 pt-5">
                    <a
                      href={astral.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-1.5 font-ui-mono text-xs uppercase tracking-[0.12em] text-[#FDE3CF] hover:text-[#F8A91F] transition-colors focus-ring-dark"
                    >
                      <span>Open {astral.title} on GitHub</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                </motion.div>
              )}

              {modalId === 'about' && (
                <div className="space-y-6">
                  <motion.div
                    {...itemMotion(0)}
                    className="space-y-3.5 text-[15px] sm:text-base leading-[1.75] text-[#E4E4E7]"
                  >
                    {ABOUT.biographyParagraphs.map((paragraph, idx) => (
                      <p key={idx} className={idx === 0 ? 'text-white font-medium' : undefined}>
                        {paragraph}
                      </p>
                    ))}
                  </motion.div>
                  <motion.div
                    {...itemMotion(1)}
                    className="border-t border-white/12 pt-5 space-y-4"
                  >
                    <h3 className="font-ui-mono text-xs uppercase tracking-[0.16em] text-[#F8A91F]">
                      Education
                    </h3>
                    {ABOUT.education.map((edu) => (
                      <div
                        key={edu.institution}
                        className="space-y-1 rounded-md px-3 py-2.5 -mx-3 transition-colors hover:bg-white/[0.025]"
                      >
                        <p className="font-semibold text-white">{edu.institution}</p>
                        <p className="text-sm text-[#D4D4D8]">{edu.degree}</p>
                        <p className="font-ui-mono text-xs text-[#A1A1AA]">{edu.period}</p>
                      </div>
                    ))}
                  </motion.div>
                </div>
              )}

              {modalId === 'education' && (
                <div className="divide-y divide-white/10">
                  {ABOUT.education.map((edu, idx) => (
                    <motion.div
                      key={edu.institution}
                      {...itemMotion(idx)}
                      className="py-4 first:pt-0 last:pb-0 space-y-1.5"
                    >
                      <p className="font-ui-mono text-xs uppercase tracking-[0.12em] text-[#F8A91F]">
                        {edu.period}
                      </p>
                      <h3 className="text-lg font-semibold text-white">{edu.institution}</h3>
                      <p className="text-[#D4D4D8]">{edu.degree}</p>
                    </motion.div>
                  ))}
                </div>
              )}

              {(modalId === 'experience' || modalId === 'leadership') && (
                <div className="divide-y divide-white/10">
                  {EXPERIENCE.map((item, idx) => (
                    <motion.article
                      key={`${item.role}-${item.organization}`}
                      {...itemMotion(idx)}
                      className="py-2 first:pt-0 last:pb-0"
                    >
                      <SpotlightRow
                        className="rounded-md px-4 py-3.5 -mx-4 transition-colors hover:bg-white/[0.025]"
                        spotlightColor="rgba(248, 169, 31, 0.07)"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="text-base sm:text-lg font-semibold text-white">
                            {item.role}
                          </h3>
                          {item.period && (
                            <span className="font-ui-mono text-xs text-[#F8A91F]">
                              {item.period}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 font-ui-mono text-xs uppercase tracking-[0.1em] text-[#A1A1AA]">
                          {item.organization}
                        </p>
                        <p className="mt-2 text-[#D4D4D8] leading-[1.68]">{item.description}</p>
                      </SpotlightRow>
                    </motion.article>
                  ))}
                </div>
              )}

              {modalId === 'skills' && (
                <div className="space-y-6">
                  <motion.div {...itemMotion(0)}>
                    <h3 className="font-ui-mono text-xs uppercase tracking-[0.16em] text-[#F8A91F]">
                      Languages
                    </h3>
                    <p className="mt-2 text-base text-white">{SKILLS.languages.join(' · ')}</p>
                  </motion.div>
                  <motion.div {...itemMotion(1)} className="border-t border-white/10 pt-5">
                    <h3 className="font-ui-mono text-xs uppercase tracking-[0.16em] text-[#F8A91F]">
                      Frameworks &amp; Tools
                    </h3>
                    <p className="mt-2 text-base text-white">
                      {SKILLS.frameworksAndTools.join(' · ')}
                    </p>
                  </motion.div>
                  <motion.div {...itemMotion(2)} className="border-t border-white/10 pt-5">
                    <h3 className="font-ui-mono text-xs uppercase tracking-[0.16em] text-[#F8A91F]">
                      Core Competencies
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-[#D4D4D8]">
                      {SKILLS.coreCompetencies.map((comp) => (
                        <li key={comp}>{comp}</li>
                      ))}
                    </ul>
                  </motion.div>
                </div>
              )}

              {modalId === 'interests' && (
                <div className="space-y-6">
                  <motion.div {...itemMotion(0)}>
                    <h3 className="font-ui-mono text-xs uppercase tracking-[0.16em] text-[#F8A91F]">
                      Research &amp; Domain Interests
                    </h3>
                    <ul className="mt-3 space-y-3 text-base text-white">
                      {SKILLS.interests.map((interest) => (
                        <li key={interest} className="leading-relaxed">
                          {interest}
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                  <motion.div {...itemMotion(1)} className="border-t border-white/10 pt-5">
                    <h3 className="font-ui-mono text-xs uppercase tracking-[0.16em] text-[#F8A91F]">
                      Core Engineering Foundations
                    </h3>
                    <p className="mt-2 text-[#D4D4D8]">{SKILLS.coreCompetencies.join(' · ')}</p>
                  </motion.div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between gap-4 border-t border-white/10 px-6 sm:px-8 py-4 bg-[#0F0F12]">
              <a
                href={meta.sectionHref}
                onClick={handleViewOnPage}
                className="group inline-flex items-center gap-1.5 font-ui-mono text-xs uppercase tracking-[0.14em] text-[#FDE3CF] hover:text-[#F8A91F] transition-colors focus-ring-dark"
              >
                <span>{meta.sectionLabel}</span>
                <ArrowDownRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </a>

              <span className="font-ui-mono text-[11px] uppercase tracking-[0.12em] text-[#9CA3AF]">
                Esc to close
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
