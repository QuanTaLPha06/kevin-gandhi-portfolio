import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { PortalVariant } from '../utils/transitionMath';
import { AnimeSvgDivider } from './AnimeKineticStage';
import { LatticeLoader, LatticePatternName } from './LatticeLoader';
import { MaskedHeading } from './MaskedHeading';

function svgToDataUri(svgStr: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgStr)}`;
}

const MASK_TEXTURE_AMBER = svgToDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 320" preserveAspectRatio="none">
    <defs>
      <linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FDE3CF"/>
        <stop offset="34%" stop-color="#F8A91F"/>
        <stop offset="68%" stop-color="#EC6426"/>
        <stop offset="100%" stop-color="#FDE3CF"/>
      </linearGradient>
      <radialGradient id="g2" cx="28%" cy="35%" r="55%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="#F8A91F" stop-opacity="0"/>
      </radialGradient>
      <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
        <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#111113" stroke-opacity="0.16" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="1200" height="320" fill="url(#g1)"/>
    <rect width="1200" height="320" fill="url(#g2)"/>
    <rect width="1200" height="320" fill="url(#grid)"/>
    <path d="M0 240 Q 320 120 640 210 T 1200 130 L 1200 320 L 0 320 Z" fill="#111113" fill-opacity="0.18"/>
  </svg>`,
);

export interface PortalPageBreakProps {
  index: string;
  label: string;
  fromChapter: string;
  toChapter: string;
  title: string;
  theme: 'dark' | 'light';
  variant: PortalVariant;
  reveal: 'rise' | 'scale';
  pattern: LatticePatternName;
  statusLabel: string;
  testId: string;
}

export const PortalPageBreak: React.FC<PortalPageBreakProps> = ({
  index,
  label,
  fromChapter,
  toChapter,
  title,
  theme,
  variant,
  reveal,
  pattern,
  statusLabel,
  testId,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const isDark = theme === 'dark';

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.32,
  });

  // 3D zoom-through / fly-through transforms tied directly to scroll
  const cardScale = useTransform(
    smoothProgress,
    [0, 0.45, 0.58, 1],
    variant === 'iris-portal'
      ? [0.84, 1.03, 1.03, 0.94]
      : variant === 'warp-tunnel'
        ? [0.76, 1.02, 1.08, 1.24]
        : [0.74, 1.02, 1.08, 1.28],
  );
  const cardRotateX = useTransform(
    smoothProgress,
    [0, 0.5, 1],
    variant === 'iris-portal' ? [14, 0, -10] : [11, 0, -8],
  );
  const cardY = useTransform(smoothProgress, [0, 0.5, 1], [44, 0, -40]);
  const cardOpacity = useTransform(smoothProgress, [0, 0.2, 0.82, 1], [0.68, 1, 1, 0.72]);

  // Iris / shutter clip-path opening wide at scroll midpoint
  const apertureClip = useTransform(
    smoothProgress,
    [0, 0.38, 0.62, 1],
    variant === 'iris-portal'
      ? [
          'inset(11% 8% 11% 8% round 30px)',
          'inset(0% 0% 0% 0% round 12px)',
          'inset(0% 0% 0% 0% round 12px)',
          'inset(8% 6% 8% 6% round 24px)',
        ]
      : [
          'inset(6% 4% 6% 4% round 24px)',
          'inset(0% 0% 0% 0% round 14px)',
          'inset(0% 0% 0% 0% round 14px)',
          'inset(4% 3% 4% 3% round 18px)',
        ],
  );

  // Concentric fly-through tunnel rings accelerating toward the camera
  const ring1Scale = useTransform(smoothProgress, [0, 1], [0.44, 1.85]);
  const ring2Scale = useTransform(smoothProgress, [0, 1], [0.64, 2.25]);
  const ring3Scale = useTransform(smoothProgress, [0, 1], [0.86, 2.75]);
  const ringOpacity = useTransform(smoothProgress, [0, 0.35, 0.65, 1], [0.16, 0.62, 0.58, 0.12]);

  // Sweeping specular light beam across the portal
  const beamX = useTransform(smoothProgress, [0, 1], ['-38%', '138%']);

  // Counter-scrolling architectural direction rails
  const topRailX = useTransform(smoothProgress, [0, 1], ['-8%', '8%']);
  const bottomRailX = useTransform(smoothProgress, [0, 1], ['8%', '-8%']);

  const accentBorder = isDark ? 'rgba(248, 169, 31, 0.24)' : 'rgba(236, 100, 38, 0.26)';
  const subtleBorder = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(10, 10, 10, 0.12)';

  return (
    <div
      ref={containerRef}
      data-testid={testId}
      data-portal-variant={variant}
      aria-hidden="true"
      className={`portal-break-stage relative overflow-hidden border-y py-14 sm:py-20 ${
        isDark
          ? 'bg-[#0A0A0D] text-[#FDE3CF] border-white/10'
          : 'bg-[#F4F3EF] text-[#0A0A0A] border-[#0A0A0A]/12'
      }`}
    >
      {/* 3D Perspective Concentric Fly-Through Tunnel Rings */}
      {!prefersReducedMotion && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
          <motion.div
            style={{ scale: ring1Scale, opacity: ringOpacity, borderColor: accentBorder }}
            className="absolute h-[58%] w-[62%] rounded-3xl border"
          />
          <motion.div
            style={{ scale: ring2Scale, opacity: ringOpacity, borderColor: subtleBorder }}
            className="absolute h-[76%] w-[78%] rounded-[28px] border border-dashed"
          />
          <motion.div
            style={{ scale: ring3Scale, opacity: ringOpacity, borderColor: accentBorder }}
            className="absolute h-[94%] w-[92%] rounded-[36px] border"
          />
        </div>
      )}

      {/* Counter-scrolling kinetic chapter edge rails */}
      <div className="pointer-events-none mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 mb-5 overflow-hidden">
        <motion.div
          style={prefersReducedMotion ? undefined : { x: topRailX }}
          className={`flex items-center justify-between gap-6 font-ui-mono text-[10px] uppercase tracking-[0.22em] ${
            isDark ? 'text-white/35' : 'text-black/40'
          }`}
        >
          <span className="whitespace-nowrap">
            {fromChapter} <span className={isDark ? 'text-[#F8A91F]' : 'text-[#EC6426]'}>→</span>{' '}
            {toChapter}
          </span>
          <span className="hidden sm:inline whitespace-nowrap">
            CHAPTER {index} · {variant.replace('-', ' ')}
          </span>
          <span className="whitespace-nowrap">SCROLL THROUGH</span>
        </motion.div>
      </div>

      {/* Main 3D Zoom-Through / Iris Aperture Card */}
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 [perspective:1400px]">
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : {
                  scale: cardScale,
                  rotateX: cardRotateX,
                  y: cardY,
                  opacity: cardOpacity,
                  clipPath: apertureClip,
                  transformStyle: 'preserve-3d',
                }
          }
          className={`relative overflow-hidden rounded-2xl border px-5 sm:px-9 py-8 sm:py-11 will-change-transform ${
            isDark
              ? 'border-white/14 bg-gradient-to-br from-[#14141A]/95 via-[#0F0F13]/95 to-[#181412]/95 shadow-[0_32px_90px_rgba(0,0,0,0.65)]'
              : 'border-[#0A0A0A]/20 bg-gradient-to-br from-[#131318] via-[#101014] to-[#1A1512] text-[#FDE3CF] shadow-[0_30px_85px_rgba(17,17,19,0.28)]'
          }`}
        >
          {/* Diagonal sweeping optical light beam */}
          {!prefersReducedMotion && (
            <motion.div
              style={{ x: beamX }}
              className="pointer-events-none absolute inset-y-0 -left-1/4 w-1/3 -skew-x-12"
            >
              <div
                className="h-full w-full"
                style={{
                  background:
                    'linear-gradient(90deg, transparent, rgba(248, 169, 31, 0.2), rgba(253, 227, 207, 0.1), transparent)',
                }}
              />
            </motion.div>
          )}

          {/* Architectural corner reticles */}
          <span className="pointer-events-none absolute top-3.5 left-3.5 h-3 w-3 border-t border-l border-[#F8A91F]/70" />
          <span className="pointer-events-none absolute top-3.5 right-3.5 h-3 w-3 border-t border-r border-[#F8A91F]/70" />
          <span className="pointer-events-none absolute bottom-3.5 left-3.5 h-3 w-3 border-b border-l border-[#F8A91F]/70" />
          <span className="pointer-events-none absolute bottom-3.5 right-3.5 h-3 w-3 border-b border-r border-[#F8A91F]/70" />

          {/* Top Meta Row */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 mb-3 sm:mb-5">
            <div className="flex items-center gap-3 font-ui-mono text-[11px] uppercase tracking-[0.18em]">
              <span className="text-[#F8A91F] font-bold">{index}</span>
              <span className="text-white/25">/</span>
              <span className="text-[#A1A1AA]">{label}</span>
            </div>

            <div className="font-ui-mono uppercase tracking-[0.14em]">
              <LatticeLoader
                status="working"
                label={statusLabel}
                pattern={pattern}
                grid={3}
                shape="square"
                color="#F8A91F"
                doneColor="#F8A91F"
                cellSize={4}
                gap={2}
                fontSize={11}
                step={90}
                idleOpacity={0.22}
                glow
                showTimer={false}
              />
            </div>
          </div>

          {/* Oversized Masked Kinetic Title */}
          <div className="relative z-10">
            <MaskedHeading
              tag="div"
              text={title}
              src={MASK_TEXTURE_AMBER}
              reveal={reveal}
              duration={0.85}
              stagger={0.06}
              brightness={1.32}
              saturation={1.25}
              outline
              outlineColor="rgba(253, 227, 207, 0.36)"
              outlineWidth={1.25}
              spotlight
              spotlightRadius={280}
              align="left"
              weight={900}
              tracking={-0.02}
              lineHeight={0.95}
              textScale={0.088}
            />
          </div>

          <div className="relative z-10 mt-4">
            <AnimeSvgDivider theme="dark" />
          </div>
        </motion.div>
      </div>

      {/* Bottom Counter-Scrolling Rail */}
      <div className="pointer-events-none mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 mt-5 overflow-hidden">
        <motion.div
          style={prefersReducedMotion ? undefined : { x: bottomRailX }}
          className={`flex items-center justify-between gap-6 font-ui-mono text-[10px] uppercase tracking-[0.22em] ${
            isDark ? 'text-white/30' : 'text-black/35'
          }`}
        >
          <span className="whitespace-nowrap">ENTERING {toChapter}</span>
          <span className="hidden sm:inline whitespace-nowrap">KEVIN GANDHI · PORTFOLIO CONSOLE</span>
          <span className="whitespace-nowrap">CHAPTER {index}</span>
        </motion.div>
      </div>
    </div>
  );
};
