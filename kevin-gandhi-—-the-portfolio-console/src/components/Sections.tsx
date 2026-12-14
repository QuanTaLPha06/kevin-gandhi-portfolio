import React, { useEffect, useMemo, useRef, useState } from 'react';
import { animate, stagger } from 'animejs';
import { ArrowUpRight, Award } from 'lucide-react';
import { motion } from 'motion/react';
import {
  ABOUT,
  CERTIFICATIONS,
  CONTACT,
  EXPERIENCE,
  ModalId,
  PROJECTS,
  SITE_META,
  SKILLS,
  TECH_MARQUEE_ITEMS,
} from '../data/portfolio';
import { soundEngine } from '../utils/soundEngine';
import {
  makeSkillLogoBadgeUri,
  makeSkillLogoCardUri,
  ORBIT_SKILLS,
} from '../utils/skillLogos';
import {
  AnimeContactBackdrop,
  AnimeSvgDivider,
} from './AnimeKineticStage';
import { BorderGlow } from './BorderGlow';
import { KineticPageStage } from './KineticPageStage';
import {
  AnimatedDivider,
  DecryptedText,
  Magnet,
  SplitHeadline,
  SpotlightRow,
} from './MotionPrimitives';
import { OrbitImages } from './OrbitImages';
import { PortalPageBreak } from './PortalPageBreak';
import { TechText } from './TechText';

interface SectionsProps {
  onOpenModal: (modalId: ModalId, triggerEl: HTMLElement) => void;
  onNavigateSection?: (href: string, label: string) => void;
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

type ProjectFilterId = 'all' | 'ai-health' | 'quant-risk' | 'full-stack';

const PROJECT_FILTERS: { id: ProjectFilterId; label: string }[] = [
  { id: 'all', label: 'All Builds (05)' },
  { id: 'ai-health', label: 'AI & Health' },
  { id: 'quant-risk', label: 'Quant & Cyber' },
  { id: 'full-stack', label: 'Full-Stack' },
];

function matchesProjectFilter(projectId: string, filter: ProjectFilterId): boolean {
  if (filter === 'all') return true;
  if (filter === 'ai-health') {
    return (
      projectId === 'nova-health-ai' ||
      projectId === 'nritya-ai' ||
      projectId === 'cura'
    );
  }
  if (filter === 'quant-risk') {
    return projectId === 'astral-quant' || projectId === 'vigil';
  }
  return projectId === 'nova-health-ai' || projectId === 'vigil' || projectId === 'cura';
}

export const Sections: React.FC<SectionsProps> = ({ onOpenModal, onNavigateSection }) => {
  const [selectedSkillIdx, setSelectedSkillIdx] = useState<number>(0);
  const [projectFilter, setProjectFilter] = useState<ProjectFilterId>('all');
  const projectListRef = useRef<HTMLDivElement>(null);

  const filteredProjects = useMemo(
    () => PROJECTS.filter((p) => matchesProjectFilter(p.id, projectFilter)),
    [projectFilter],
  );

  // Trigger snappy anime.js staggered spring reveal whenever project filter changes
  useEffect(() => {
    const list = projectListRef.current;
    if (!list) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const rows = list.querySelectorAll<HTMLElement>('[data-project-row]');
    if (!rows.length) return;
    animate(rows, {
      opacity: [0, 1],
      translateY: [22, 0],
      duration: 540,
      delay: stagger(65),
      ease: 'outExpo',
    });
  }, [projectFilter]);

  const orbitItems = useMemo(
    () =>
      ORBIT_SKILLS.map((skill) => ({
        src: makeSkillLogoCardUri(skill),
        alt: `${skill.label} logo`,
      })),
    [],
  );

  const activeOrbitSkill = ORBIT_SKILLS[selectedSkillIdx] ?? ORBIT_SKILLS[0];
  const activeOrbitBadgeUri = useMemo(
    () => makeSkillLogoBadgeUri(activeOrbitSkill),
    [activeOrbitSkill],
  );

  const marqueeSequence = [...TECH_MARQUEE_ITEMS, ...TECH_MARQUEE_ITEMS, ...TECH_MARQUEE_ITEMS];

  return (
    <div className="relative z-10 overflow-x-clip">
      {/* Chapter Break 01 — Landing Console -> Tech Marquee & Selected Projects */}
      <PortalPageBreak
        testId="break-projects"
        index="01"
        label="Selected Work"
        fromChapter="LANDING CONSOLE"
        toChapter="SELECTED PROJECTS"
        title="SELECTED WORK"
        theme="dark"
        variant="zoom-through"
        reveal="rise"
        pattern="orbit"
        statusLabel="05 LIVE BUILDS"
      />

      {/* Continuous Scrolling Tech Marquee Strip (immediately after Break 01, before Selected Projects) */}
      <div
        data-testid="tech-marquee-strip"
        aria-label="Core technologies"
        className="bg-[#111113] border-b border-white/10 py-3.5 overflow-hidden"
      >
        <div className="marquee-track">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              aria-hidden={dup === 1 ? 'true' : undefined}
              className="flex items-center shrink-0"
            >
              {marqueeSequence.map((item, idx) => (
                <React.Fragment key={`${dup}-${idx}`}>
                  <span className="font-ui-mono text-xs sm:text-sm uppercase tracking-[0.16em] text-[#D4D4D8] whitespace-nowrap px-5">
                    {item}
                  </span>
                  <span aria-hidden="true" className="text-[#F8A91F] text-xs select-none">
                    •
                  </span>
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* 01 — Selected Projects (#projects on #111113) */}
      <KineticPageStage className="bg-[#111113]">
        <section
          id="projects"
          aria-labelledby="projects-heading"
          className="bg-[#111113] text-[#F5F5F7] pt-16 sm:pt-24 pb-20 sm:pb-28"
        >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8">
            <div className="min-w-0 flex-1">
              <p className="font-ui-mono text-xs uppercase tracking-[0.18em] text-[#F8A91F]">
                <DecryptedText text="Selected Work (01–05)" />
              </p>
              <h2 id="projects-heading" className="sr-only">
                Selected Projects
              </h2>
              <div
                aria-hidden="true"
                data-testid="techtext-projects"
                className="mt-1 -ml-2 h-[68px] sm:h-[94px] w-full max-w-[660px]"
              >
                <TechText
                  text="SELECTED PROJECTS"
                  fontFamily="'Barlow Condensed', sans-serif"
                  fontWeight={900}
                  fontSize={86}
                  letterSpacing={-0.02}
                  align="left"
                  color="#FDE3CF"
                  accentColor="#F8A91F"
                  reveal="letter"
                  intro="metrics"
                  introDuration={1.8}
                  dashLength={4}
                  dashGap={2}
                  specks={14}
                  clickKick
                  draggable
                  guides={false}
                />
              </div>
            </div>

            {/* Interactive Domain Filter Controls */}
            <div className="flex flex-col items-start lg:items-end gap-3">
              <p className="max-w-sm text-sm text-[#A1A1AA] leading-relaxed lg:text-right">
                Top five builds spanning award-winning health AI, algorithmic quant, Monte Carlo
                cyber risk, 3D pose kinematics, and privacy-first family health.
              </p>
              <div
                role="group"
                aria-label="Filter projects by domain"
                data-testid="project-filter-bar"
                className="inline-flex flex-wrap items-center gap-1 rounded-md border border-white/12 bg-[#16161B] p-1"
              >
                {PROJECT_FILTERS.map((f) => {
                  const active = projectFilter === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        setProjectFilter(f.id);
                      }}
                      className={`px-3 py-1.5 rounded font-ui-mono text-[11px] font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-ring-dark ${
                        active
                          ? 'bg-[#FDE3CF] text-[#0A0A0A]'
                          : 'text-[#A1A1AA] hover:text-[#FDE3CF]'
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <AnimatedDivider className="bg-white/14" />

          <div ref={projectListRef} className="divide-y divide-white/12">
            {filteredProjects.map((project) => (
              <article
                key={project.id}
                data-project-row=""
                className="py-2 first:pt-4"
              >
                <SpotlightRow
                  className="group relative py-7 sm:py-9 px-5 -mx-5 rounded-md transition-colors hover:bg-white/[0.03]"
                  spotlightColor="rgba(248, 169, 31, 0.085)"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
                    <div className="lg:col-span-2 flex items-baseline justify-between lg:block">
                      <span className="inline-block font-display tabular-nums text-5xl sm:text-6xl font-black leading-none text-[#F8A91F]/80 transition-all duration-300 group-hover:translate-x-1.5 group-hover:text-[#F8A91F]">
                        {project.number}
                      </span>
                      <span className="lg:hidden font-ui-mono text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                        {project.category}
                      </span>
                    </div>

                    <div className="lg:col-span-4">
                      <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white transition-transform duration-300 group-hover:translate-x-1">
                        {project.title}
                      </h3>
                      <p className="hidden lg:block mt-1.5 font-ui-mono text-xs uppercase tracking-[0.12em] text-[#A1A1AA]">
                        {project.category}
                      </p>
                      <p className="mt-3 font-ui-mono text-xs text-[#FDE3CF]/85 leading-relaxed">
                        {project.stack.join(' · ')}
                      </p>
                    </div>

                    <div className="lg:col-span-6 flex flex-col justify-between gap-4">
                      <p className="text-[15px] sm:text-base leading-[1.7] text-[#D4D4D8] max-w-[68ch]">
                        {project.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-6 pt-1">
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => soundEngine.playUiClick()}
                            className="group/live inline-flex items-center gap-1 font-ui-mono text-xs font-bold uppercase tracking-[0.14em] text-[#F8A91F] hover:text-[#FDE3CF] transition-colors focus-ring-dark"
                          >
                            <span>Live Demo</span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5 transition-transform group-hover/live:translate-x-0.5 group-hover/live:-translate-y-0.5"
                              aria-hidden="true"
                            />
                          </a>
                        )}
                        {project.id === 'astral-quant' && (
                          <button
                            type="button"
                            onClick={(e) => {
                              soundEngine.playUiClick();
                              onOpenModal('featured', e.currentTarget);
                            }}
                            className="font-ui-mono text-xs uppercase tracking-[0.14em] text-[#F8A91F] hover:text-[#FDE3CF] transition-colors cursor-pointer focus-ring-dark"
                          >
                            Open Spotlight
                          </button>
                        )}
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => soundEngine.playUiClick()}
                          className="group/link inline-flex items-center gap-1 font-ui-mono text-xs uppercase tracking-[0.14em] text-[#A1A1AA] hover:text-white transition-colors focus-ring-dark"
                        >
                          <span>View Repo</span>
                          <ArrowUpRight
                            className="h-3.5 w-3.5 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </a>
                      </div>
                    </div>
                  </div>
                </SpotlightRow>
              </article>
            ))}
          </div>
        </div>
        </section>
      </KineticPageStage>

      {/* Chapter Break 02 — Selected Works -> About Kevin */}
      <PortalPageBreak
        testId="break-about"
        index="02"
        label="Profile & Education"
        fromChapter="SELECTED WORK"
        toChapter="ABOUT KEVIN"
        title="THE ENGINEER"
        theme="dark"
        variant="iris-portal"
        reveal="rise"
        pattern="ripple"
        statusLabel="2ND YEAR · MUMBAI"
      />

      {/* 02 — About & Education (#about on #FFFFFF with Kevin's Real Portrait in BorderGlow Studio Card) */}
      <KineticPageStage className="bg-[#FFFFFF]">
        <section
          id="about"
          aria-labelledby="about-heading"
          className="bg-[#FFFFFF] text-[#0A0A0A] py-20 sm:py-28"
        >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-ui-mono text-xs uppercase tracking-[0.18em] text-[#52525B]">
                <DecryptedText text="About & Education" />
              </p>
              <SplitHeadline
                id="about-heading"
                text="About Kevin"
                className="mt-2 font-display text-5xl sm:text-6xl font-black uppercase tracking-tight text-[#0A0A0A]"
              />
            </div>
            <p className="font-ui-mono text-xs uppercase tracking-[0.16em] text-[#52525B]">
              B.Tech CS &amp; Data Science · Second Year
            </p>
          </div>

          <div className="mt-8">
            <AnimatedDivider className="bg-[#0A0A0A]/18" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 pt-12 items-start">
            {/* Left Column: Kevin's Real Portrait framed inside React Bits BorderGlow dark studio card */}
            <motion.div
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.62, ease: EASE_OUT_EXPO }}
              className="lg:col-span-5"
            >
              <BorderGlow
                backgroundColor="#131317"
                colors={['#F8A91F', '#FDE3CF', '#EC6426']}
                glowColor="38 92 58"
                borderRadius={20}
                glowRadius={36}
                glowIntensity={1.05}
                coneSpread={28}
                animated
                className="w-full max-w-[440px] mx-auto lg:mx-0"
              >
                <div
                  data-testid="about-portrait-card"
                  className="relative flex flex-col bg-[#131317] text-[#FDE3CF]"
                >
                  <div className="flex items-center justify-between px-5 pt-4 pb-2 border-b border-white/10 font-ui-mono text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]">
                    <span>KEVIN GANDHI</span>
                    <span className="text-[#F8A91F]">MUMBAI · IN</span>
                  </div>

                  <div className="relative overflow-hidden bg-[radial-gradient(circle_at_50%_36%,rgba(248,169,31,0.18)_0%,rgba(253,227,207,0.05)_38%,rgba(19,19,23,0)_72%)]">
                    <img
                      src={SITE_META.portraitImagePath}
                      alt={SITE_META.portraitAlt}
                      width={1087}
                      height={1447}
                      loading="lazy"
                      className="relative z-10 mx-auto block h-[370px] sm:h-[430px] w-full object-contain object-bottom pt-5 px-4 select-none"
                    />
                  </div>

                  <div className="border-t border-white/10 bg-[#17171C] px-5 py-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-display text-2xl font-black uppercase tracking-tight text-white leading-none">
                        {SITE_META.fullName}
                      </p>
                      <p className="mt-1 font-ui-mono text-[11px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                        Second Year · CS &amp; Data Science
                      </p>
                    </div>
                    <span className="font-ui-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#F8A91F] shrink-0">
                      NMIMS
                    </span>
                  </div>
                </div>
              </BorderGlow>
            </motion.div>

            {/* Right Column: Verbatim Biography + Education */}
            <div className="lg:col-span-7 space-y-10">
              <motion.div
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.56, ease: EASE_OUT_EXPO }}
              >
                <h3 className="font-ui-mono text-xs uppercase tracking-[0.16em] text-[#52525B] mb-4">
                  Biography
                </h3>
                <div className="space-y-4 text-base sm:text-[17px] leading-[1.74] text-[#0A0A0A] max-w-[64ch]">
                  {ABOUT.biographyParagraphs.map((paragraph, idx) => (
                    <p
                      key={idx}
                      className={idx === 0 ? 'text-lg sm:text-[19px] font-medium text-[#0A0A0A]' : 'text-[#27272A]'}
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.56, delay: 0.08, ease: EASE_OUT_EXPO }}
              >
                <h3 className="font-ui-mono text-xs uppercase tracking-[0.16em] text-[#52525B] mb-4">
                  Education
                </h3>
                <div className="divide-y divide-[#0A0A0A]/12 border-y border-[#0A0A0A]/12">
                  {ABOUT.education.map((edu, idx) => (
                    <motion.div
                      key={edu.institution}
                      initial={{ opacity: 0, x: 14 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.48, delay: 0.08 + idx * 0.08, ease: EASE_OUT_EXPO }}
                      className="py-5 transition-colors hover:bg-[#0A0A0A]/[0.025] px-3 -mx-3 rounded-sm"
                    >
                      <p className="font-ui-mono text-xs uppercase tracking-[0.12em] text-[#52525B]">
                        {edu.period}
                      </p>
                      <h4 className="mt-1.5 text-lg font-semibold text-[#0A0A0A]">
                        {edu.institution}
                      </h4>
                      <p className="mt-1 text-[15px] text-[#3F3F46]">{edu.degree}</p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
        </section>
      </KineticPageStage>

      {/* Chapter Break 03 — About Kevin -> Where I Lead */}
      <PortalPageBreak
        testId="break-experience"
        index="03"
        label="Experience & Leadership"
        fromChapter="ABOUT KEVIN"
        toChapter="WHERE I LEAD"
        title="CAMPUS IMPACT"
        theme="light"
        variant="warp-tunnel"
        reveal="scale"
        pattern="arrow"
        statusLabel="CAMPUS & FEST OPS"
      />

      {/* 03 — Experience & Leadership (#experience on #FFFFFF) */}
      <KineticPageStage className="bg-[#FFFFFF]">
        <section
          id="experience"
          aria-labelledby="experience-heading"
          className="bg-[#FFFFFF] text-[#0A0A0A] py-20 sm:py-28"
        >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div>
            <p className="font-ui-mono text-xs uppercase tracking-[0.18em] text-[#52525B]">
              <DecryptedText text="Experience & Leadership" />
            </p>
            <SplitHeadline
              id="experience-heading"
              text="Where I Lead"
              className="mt-2 font-display text-5xl sm:text-6xl font-black uppercase tracking-tight text-[#0A0A0A]"
            />
          </div>

          <div className="mt-10 divide-y divide-[#0A0A0A]/14 border-y border-[#0A0A0A]/14">
            {EXPERIENCE.map((item, idx) => (
              <motion.article
                key={`${item.role}-${item.organization}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.48, delay: idx * 0.07, ease: EASE_OUT_EXPO }}
                className="group relative grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 py-7 sm:py-8 px-4 -mx-4 rounded-sm items-baseline transition-colors hover:bg-[#0A0A0A]/[0.03]"
              >
                <div className="lg:col-span-3">
                  <p className="font-ui-mono text-xs uppercase tracking-[0.12em] text-[#52525B]">
                    {item.period ?? 'NMIMS MPSTME'}
                  </p>
                </div>
                <div className="lg:col-span-4">
                  <h3 className="text-xl font-semibold text-[#0A0A0A] transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#B84A14]">
                    {item.role}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-[#3F3F46]">{item.organization}</p>
                </div>
                <div className="lg:col-span-5">
                  <p className="text-[15px] leading-[1.68] text-[#27272A] max-w-[60ch]">
                    {item.description}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
        </section>
      </KineticPageStage>

      {/* Chapter Break 04 — Where I Lead -> Skills & Interests */}
      <PortalPageBreak
        testId="break-skills"
        index="04"
        label="Technical Index"
        fromChapter="WHERE I LEAD"
        toChapter="SKILLS & INTERESTS"
        title="CORE TOOLKIT"
        theme="dark"
        variant="zoom-through"
        reveal="rise"
        pattern="spiral"
        statusLabel="STACK & INTERESTS"
      />

      {/* 04 — Skills & Interests (#skills on #111113 with interactive OrbitImages stack showcase) */}
      <KineticPageStage className="bg-[#111113]">
        <section
          id="skills"
          aria-labelledby="skills-heading"
          className="bg-[#111113] text-[#F5F5F7] py-20 sm:py-28"
        >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="pb-6">
            <p className="font-ui-mono text-xs uppercase tracking-[0.18em] text-[#F8A91F]">
              <DecryptedText text="Technical Index" />
            </p>
            <h2 id="skills-heading" className="sr-only">
              Skills &amp; Interests
            </h2>
            <div
              aria-hidden="true"
              data-testid="techtext-skills"
              className="mt-1 -ml-2 h-[68px] sm:h-[94px] w-full max-w-[680px]"
            >
              <TechText
                text="SKILLS & INTERESTS"
                fontFamily="'Barlow Condensed', sans-serif"
                fontWeight={900}
                fontSize={86}
                letterSpacing={-0.02}
                align="left"
                color="#FDE3CF"
                accentColor="#F8A91F"
                reveal="area"
                reach={170}
                intro="assemble"
                introDuration={1.8}
                dashLength={4}
                dashGap={2}
                specks={12}
                clickKick
                draggable
                guides={false}
              />
            </div>
          </div>

          <AnimatedDivider className="bg-white/14" />

          {/* Interactive 3D OrbitImages Stack Ring */}
          <div
            data-testid="skills-orbit-stage"
            className="mt-10 mb-14 rounded-xl border border-white/10 bg-[#151519]/80 px-4 py-8 sm:py-10"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-4 font-ui-mono text-[11px] uppercase tracking-[0.16em] text-[#A1A1AA]">
              <span>Interactive Stack Orbit</span>
              <span className="text-[#F8A91F]">Drag or click a tile</span>
            </div>

            <OrbitImages
              images={orbitItems}
              shape="ellipse"
              baseWidth={1280}
              radiusX={520}
              radiusY={148}
              rotation={-5}
              duration={42}
              itemSize={80}
              depth={0.62}
              showPath
              pathColor="rgba(248, 169, 31, 0.28)"
              pathWidth={1.5}
              pathDash={5}
              hoverScale={1.12}
              hoverSpeed={0.2}
              draggable
              clickToFront
              onItemClick={(idx) => {
                setSelectedSkillIdx(idx);
                soundEngine.playKeyPress(idx % 10, 0.7);
              }}
              className="max-w-[1040px]"
              centerContent={
                <div className="flex items-center gap-3.5 rounded-lg border border-white/12 bg-[#111113]/92 px-5 py-3 text-left backdrop-blur-sm">
                  <img
                    src={activeOrbitBadgeUri}
                    alt={`${activeOrbitSkill.label} icon`}
                    width={36}
                    height={36}
                    draggable={false}
                    className="h-9 w-9 shrink-0 object-contain"
                  />
                  <div>
                    <p className="font-ui-mono text-[10px] uppercase tracking-[0.2em] text-[#F8A91F]">
                      Tech Stack
                    </p>
                    <p className="mt-0.5 font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#FDE3CF] leading-none">
                      {activeOrbitSkill.label}
                    </p>
                  </div>
                </div>
              }
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
            {/* Languages */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.5, delay: 0, ease: EASE_OUT_EXPO }}
            >
              <SpotlightRow
                className="h-full border-t border-white/12 pt-6 px-4 -mx-4 rounded-md"
                spotlightColor="rgba(248, 169, 31, 0.07)"
              >
                <h3 className="font-ui-mono text-xs uppercase tracking-[0.16em] text-[#F8A91F]">
                  Languages
                </h3>
                <ul className="mt-5 space-y-2.5 text-lg font-medium text-white">
                  {SKILLS.languages.map((lang, idx) => (
                    <motion.li
                      key={lang}
                      initial={{ opacity: 0, x: -8 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.1 }}
                      transition={{ duration: 0.36, delay: idx * 0.04, ease: EASE_OUT_EXPO }}
                      className="group/item flex items-center justify-between border-b border-white/8 pb-2.5 last:border-b-0 transition-colors hover:text-[#FDE3CF]"
                    >
                      <span className="transition-transform duration-200 group-hover/item:translate-x-1">
                        {lang}
                      </span>
                    </motion.li>
                  ))}
                </ul>
              </SpotlightRow>
            </motion.div>

            {/* Frameworks & Tools */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.5, delay: 0.08, ease: EASE_OUT_EXPO }}
            >
              <SpotlightRow
                className="h-full border-t border-white/12 pt-6 px-4 -mx-4 rounded-md"
                spotlightColor="rgba(248, 169, 31, 0.07)"
              >
                <h3 className="font-ui-mono text-xs uppercase tracking-[0.16em] text-[#F8A91F]">
                  Frameworks &amp; Tools
                </h3>
                <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-[15px] text-[#E4E4E7]">
                  {SKILLS.frameworksAndTools.map((tool, idx) => (
                    <motion.li
                      key={tool}
                      initial={{ opacity: 0, y: 8 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.1 }}
                      transition={{ duration: 0.34, delay: idx * 0.025, ease: EASE_OUT_EXPO }}
                      className="border-b border-white/8 pb-2 transition-all duration-200 hover:translate-x-0.5 hover:text-[#FDE3CF]"
                    >
                      {tool}
                    </motion.li>
                  ))}
                </ul>
              </SpotlightRow>
            </motion.div>

            {/* Core Competencies & Interests */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.5, delay: 0.16, ease: EASE_OUT_EXPO }}
            >
              <SpotlightRow
                className="h-full border-t border-white/12 pt-6 px-4 -mx-4 rounded-md space-y-8"
                spotlightColor="rgba(248, 169, 31, 0.07)"
              >
                <div>
                  <h3 className="font-ui-mono text-xs uppercase tracking-[0.16em] text-[#F8A91F]">
                    Core Competencies
                  </h3>
                  <ul className="mt-4 space-y-2.5 text-[15px] leading-relaxed text-[#E4E4E7]">
                    {SKILLS.coreCompetencies.map((comp) => (
                      <li key={comp}>{comp}</li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-white/10 pt-6">
                  <h3 className="font-ui-mono text-xs uppercase tracking-[0.16em] text-[#F8A91F]">
                    Interests
                  </h3>
                  <ul className="mt-4 space-y-2.5 text-[15px] leading-relaxed text-[#D4D4D8]">
                    {SKILLS.interests.map((interest) => (
                      <li key={interest}>{interest}</li>
                    ))}
                  </ul>
                </div>
              </SpotlightRow>
            </motion.div>
          </div>
        </div>
        </section>
      </KineticPageStage>

      {/* Chapter Break 05 — Skills & Interests -> Certifications */}
      <PortalPageBreak
        testId="break-certifications"
        index="05"
        label="Licenses & Credentials"
        fromChapter="SKILLS & INTERESTS"
        toChapter="CERTIFICATIONS"
        title="CERTIFICATIONS"
        theme="light"
        variant="iris-portal"
        reveal="scale"
        pattern="orbit"
        statusLabel="LINKEDIN VERIFIED"
      />

      {/* 05 — Certifications & Credentials (#certifications on #FFFFFF) */}
      <KineticPageStage className="bg-[#FFFFFF]">
        <section
          id="certifications"
          aria-labelledby="certifications-heading"
          className="bg-[#FFFFFF] text-[#0A0A0A] py-20 sm:py-28"
        >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-ui-mono text-xs uppercase tracking-[0.18em] text-[#52525B]">
                <DecryptedText text="Licenses & Credentials" />
              </p>
              <SplitHeadline
                id="certifications-heading"
                text="Certifications"
                className="mt-2 font-display text-5xl sm:text-6xl font-black uppercase tracking-tight text-[#0A0A0A]"
              />
            </div>
            <p className="font-ui-mono text-xs uppercase tracking-[0.16em] text-[#52525B]">
              Verified on LinkedIn
            </p>
          </div>

          <div className="mt-8">
            <AnimatedDivider className="bg-[#0A0A0A]/18" />
          </div>

          {CERTIFICATIONS.length > 0 && (
            <div
              data-testid="certifications-list"
              className="mt-8 divide-y divide-[#0A0A0A]/14 border-b border-[#0A0A0A]/14"
            >
              {CERTIFICATIONS.map((cert, idx) => (
                <motion.article
                  key={cert.id}
                  data-cert-row=""
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.45, delay: idx * 0.06, ease: EASE_OUT_EXPO }}
                  className="group grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 py-7 sm:py-8 px-4 -mx-4 rounded-sm items-start transition-colors hover:bg-[#0A0A0A]/[0.03]"
                >
                  <div className="lg:col-span-3">
                    <p className="font-ui-mono text-xs uppercase tracking-[0.12em] text-[#52525B]">
                      {cert.issuedDate}
                    </p>
                  </div>
                  <div className="lg:col-span-5">
                    <h3 className="text-xl font-semibold text-[#0A0A0A] group-hover:text-[#B84A14] transition-colors">
                      {cert.title}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-[#3F3F46]">{cert.issuer}</p>
                    {cert.skills && cert.skills.length > 0 && (
                      <p className="mt-2.5 font-ui-mono text-xs text-[#52525B]">
                        {cert.skills.join(' · ')}
                      </p>
                    )}
                  </div>
                  <div className="lg:col-span-4 space-y-3">
                    {cert.summary && (
                      <p className="text-[15px] leading-[1.66] text-[#27272A]">
                        {cert.summary}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-4">
                      {cert.credentialId && (
                        <span className="font-ui-mono text-[11px] uppercase tracking-[0.1em] text-[#52525B]">
                          ID: {cert.credentialId}
                        </span>
                      )}
                      {cert.credentialUrl && (
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => soundEngine.playUiClick()}
                          className="group/link inline-flex items-center gap-1 font-ui-mono text-xs font-bold uppercase tracking-[0.14em] text-[#0A0A0A] hover:text-[#EC6426] transition-colors focus-ring-light"
                        >
                          <span>View Credential</span>
                          <ArrowUpRight
                            className="h-3.5 w-3.5 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}

          {/* Live LinkedIn Licenses & Certifications Ledger Card */}
          <motion.div
            data-testid="linkedin-certifications-card"
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.54, ease: EASE_OUT_EXPO }}
            className="mt-10 rounded-xl border border-[#0A0A0A]/14 bg-[#131317] text-[#FDE3CF] p-7 sm:p-10 shadow-[0_24px_60px_rgba(17,17,19,0.12)]"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-3.5">
                <div className="inline-flex items-center gap-2 font-ui-mono text-[11px] uppercase tracking-[0.18em] text-[#F8A91F]">
                  <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>LinkedIn Credentials Archive</span>
                </div>
                <h3 className="font-display text-3xl sm:text-4xl font-black uppercase tracking-tight text-white leading-[0.98]">
                  Verified Licenses &amp; Technical Certifications
                </h3>
                <p className="text-[15px] sm:text-base leading-[1.7] text-[#D4D4D8] max-w-[58ch]">
                  All verified courses, technical certifications, and credential IDs are maintained
                  up to date on my LinkedIn profile. Open the live credentials ledger to inspect
                  issuers, completion dates, and verification links.
                </p>
              </div>

              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-end gap-3.5">
                <Magnet strength={0.14}>
                  <a
                    href={CONTACT.linkedinCertsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => soundEngine.playUiClick()}
                    className="group inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-md bg-[#FDE3CF] px-5 py-3.5 font-ui-mono text-xs font-bold uppercase tracking-[0.14em] text-[#0A0A0A] hover:bg-[#F8A91F] transition-colors whitespace-nowrap focus-ring-dark"
                  >
                    <span>View Certifications on LinkedIn</span>
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </Magnet>

                <a
                  href={CONTACT.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => soundEngine.playUiClick()}
                  className="group inline-flex items-center justify-center gap-1.5 font-ui-mono text-xs uppercase tracking-[0.14em] text-[#A1A1AA] hover:text-[#FDE3CF] transition-colors focus-ring-dark"
                >
                  <span>{CONTACT.linkedinDisplay}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
        </section>
      </KineticPageStage>

      {/* Chapter Break 06 — Certifications -> Get In Touch */}
      <PortalPageBreak
        testId="break-contact"
        index="06"
        label="Get In Touch"
        fromChapter="CERTIFICATIONS"
        toChapter="CONTACT"
        title="SAY HELLO"
        theme="dark"
        variant="warp-tunnel"
        reveal="rise"
        pattern="dots"
        statusLabel="OPEN TO COLLABORATE"
      />

      {/* 06 — Unified Warm-Carbon & Amber Contact Finale (#contact) */}
      <KineticPageStage className="bg-[#141418]">
        <footer
          id="contact"
          aria-labelledby="contact-heading"
          className="relative overflow-hidden bg-[#141418] text-[#FDE3CF] pt-20 sm:pt-28 pb-10 border-t border-[#F8A91F]/25"
        >
        <AnimeContactBackdrop />

        <div className="relative z-10 mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end pb-16 sm:pb-24">
            <div className="lg:col-span-7">
              <p className="font-ui-mono text-xs uppercase tracking-[0.18em] text-[#F8A91F] mb-4">
                <DecryptedText text="06 / Get In Touch" />
              </p>
              <SplitHeadline
                id="contact-heading"
                text={CONTACT.heading}
                className="font-display text-6xl sm:text-7xl lg:text-8xl font-black uppercase leading-[0.88] tracking-tight text-[#FDE3CF]"
              />
            </div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.54, delay: 0.1, ease: EASE_OUT_EXPO }}
              className="lg:col-span-5 space-y-6"
            >
              <p className="text-lg sm:text-xl font-normal leading-relaxed text-[#D4D4D8]">
                {CONTACT.copy}
              </p>

              <div className="flex flex-col items-start gap-4">
                <Magnet strength={0.18}>
                  <a
                    href={`mailto:${CONTACT.email}`}
                    onClick={() => soundEngine.playUiClick()}
                    className="group inline-flex items-center gap-2.5 border-b border-[#F8A91F]/65 pb-1.5 font-ui-mono text-sm sm:text-base font-bold tracking-[0.04em] text-[#FDE3CF] hover:text-[#F8A91F] hover:border-[#F8A91F] transition-colors focus-ring-dark"
                  >
                    <span>{CONTACT.email}</span>
                    <ArrowUpRight
                      className="h-4 w-4 text-[#F8A91F] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </Magnet>

                <Magnet strength={0.18}>
                  <a
                    href={CONTACT.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => soundEngine.playUiClick()}
                    className="group inline-flex items-center gap-2.5 border-b border-white/25 pb-1.5 font-ui-mono text-sm sm:text-base font-bold tracking-[0.04em] text-[#E4E4E7] hover:text-[#EC6426] hover:border-[#EC6426] transition-colors focus-ring-dark"
                  >
                    <span>{CONTACT.githubDisplay}</span>
                    <ArrowUpRight
                      className="h-4 w-4 text-[#EC6426] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </Magnet>

                <Magnet strength={0.18}>
                  <a
                    href={CONTACT.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => soundEngine.playUiClick()}
                    className="group inline-flex items-center gap-2.5 border-b border-white/25 pb-1.5 font-ui-mono text-sm sm:text-base font-bold tracking-[0.04em] text-[#E4E4E7] hover:text-[#F8A91F] hover:border-[#F8A91F] transition-colors focus-ring-dark"
                  >
                    <span>{CONTACT.linkedinDisplay}</span>
                    <ArrowUpRight
                      className="h-4 w-4 text-[#F8A91F] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </Magnet>
              </div>
            </motion.div>
          </div>

          <AnimeSvgDivider theme="dark" />

          {/* Quiet Footer Row */}
          <div className="pt-6 flex flex-wrap items-center justify-between gap-4 font-ui-mono text-xs uppercase tracking-[0.14em] text-[#A1A1AA]">
            <span>© 2026 Kevin Gandhi</span>
            <a
              href="#home"
              onClick={(e) => {
                soundEngine.playUiClick();
                if (onNavigateSection) {
                  e.preventDefault();
                  onNavigateSection('#home', 'PORTFOLIO CONSOLE');
                }
              }}
              className="text-[#FDE3CF] hover:text-[#F8A91F] transition-colors focus-ring-dark"
            >
              Back to top ↑
            </a>
          </div>
        </div>
        </footer>
      </KineticPageStage>
    </div>
  );
};
