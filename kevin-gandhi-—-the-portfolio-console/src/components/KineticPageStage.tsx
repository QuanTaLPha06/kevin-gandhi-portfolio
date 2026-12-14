import React, { useRef } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

interface KineticPageStageProps {
  children: React.ReactNode;
  className?: string;
  mode?: 'enter' | 'hero-exit';
}

/**
 * Scroll-driven zoom-in / perspective-lock wrapper for each full-bleed page section.
 * Keeps a high visibility floor (opacity >= 0.9, scale >= 0.94) so rapid anchor
 * jumps never obscure content while scrolling delivers a crisp 3D zoom-in feel.
 */
export const KineticPageStage: React.FC<KineticPageStageProps> = ({
  children,
  className = '',
  mode = 'enter',
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: mode === 'hero-exit' ? ['start start', 'end start'] : ['start end', 'start 0.32'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 28,
    mass: 0.3,
  });

  const scale = useTransform(smooth, [0, 1], mode === 'hero-exit' ? [1, 0.94] : [0.945, 1]);
  const y = useTransform(smooth, [0, 1], mode === 'hero-exit' ? [0, -28] : [36, 0]);
  const rotateX = useTransform(smooth, [0, 1], mode === 'hero-exit' ? [0, -2.5] : [3.2, 0]);
  const opacity = useTransform(smooth, [0, 1], mode === 'hero-exit' ? [1, 0.72] : [0.9, 1]);

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={stageRef} className={`[perspective:1600px] ${className}`}>
      <motion.div
        style={{
          scale,
          y,
          rotateX,
          opacity,
          transformOrigin: mode === 'hero-exit' ? '50% 60%' : '50% 0%',
        }}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
};

export interface WarpJumpState {
  active: boolean;
  label: string;
  id: number;
}

interface WarpTransitionOverlayProps {
  warp: WarpJumpState | null;
}

/**
 * Optical zoom-through aperture shutter that flashes smoothly (~460ms) when
 * jumping between sections via the glassmorphism navbar or console keys.
 */
export const WarpTransitionOverlay: React.FC<WarpTransitionOverlayProps> = ({ warp }) => {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) return null;

  return (
    <AnimatePresence>
      {warp?.active && (
        <motion.div
          key={warp.id}
          data-testid="warp-transition-overlay"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.52, times: [0, 0.22, 0.68, 1], ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center overflow-hidden bg-[#0B0B0E]/68 backdrop-blur-md"
        >
          {/* Expanding concentric zoom-through aperture rings */}
          <motion.div
            initial={{ scale: 0.28, opacity: 0.9 }}
            animate={{ scale: 2.6, opacity: 0 }}
            transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
            className="absolute h-[44vmin] w-[62vmin] rounded-3xl border border-[#F8A91F]/70"
          />
          <motion.div
            initial={{ scale: 0.48, opacity: 0.75 }}
            animate={{ scale: 3.1, opacity: 0 }}
            transition={{ duration: 0.52, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
            className="absolute h-[56vmin] w-[76vmin] rounded-[32px] border border-[#FDE3CF]/40"
          />

          {/* Center target chapter zoom badge */}
          <motion.div
            initial={{ scale: 0.72, opacity: 0 }}
            animate={{ scale: [0.72, 1.04, 1.32], opacity: [0, 1, 0] }}
            transition={{ duration: 0.52, times: [0, 0.36, 1], ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 text-center"
          >
            <p className="font-ui-mono text-[10px] uppercase tracking-[0.28em] text-[#F8A91F]">
              ZOOMING TO CHAPTER
            </p>
            <p className="mt-1.5 font-display text-4xl sm:text-6xl font-black uppercase tracking-tight text-[#FDE3CF]">
              {warp.label}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
