import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useInView, useMotionValue, useScroll, useSpring } from 'motion/react';

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-_';

/**
 * React Bits-style DecryptedText: scrambles monospace technical labels into
 * crisp final copy on scroll-in or hover, honoring prefers-reduced-motion.
 */
interface DecryptedTextProps {
  text: string;
  className?: string;
  animateOn?: 'view' | 'hover';
  speedMs?: number;
}

export const DecryptedText: React.FC<DecryptedTextProps> = ({
  text,
  className = '',
  animateOn = 'view',
  speedMs = 28,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(text);
  const intervalRef = useRef<number | null>(null);

  const runScramble = useCallback(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(text);
      return;
    }
    if (intervalRef.current !== null) window.clearInterval(intervalRef.current);

    let revealed = 0;
    intervalRef.current = window.setInterval(() => {
      revealed += 1;
      const next = text
        .split('')
        .map((ch, idx) => {
          if (ch === ' ') return ' ';
          if (idx < revealed) return ch;
          return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        })
        .join('');
      setDisplay(next);
      if (revealed >= text.length) {
        if (intervalRef.current !== null) {
          window.clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        setDisplay(text);
      }
    }, speedMs);
  }, [text, speedMs]);

  useEffect(() => {
    if (animateOn === 'view' && inView) {
      runScramble();
    }
    return () => {
      if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
    };
  }, [animateOn, inView, runScramble]);

  return (
    <span
      ref={ref}
      aria-label={text}
      onMouseEnter={animateOn === 'hover' ? runScramble : undefined}
      className={className}
    >
      <span aria-hidden="true">{display}</span>
    </span>
  );
};

/**
 * Masked editorial word-by-word spring reveal for headlines.
 */
interface SplitHeadlineProps {
  text: string;
  id?: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3';
}

export const SplitHeadline: React.FC<SplitHeadlineProps> = ({
  text,
  id,
  className = '',
  as = 'h2',
}) => {
  const ref = useRef<HTMLHeadingElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.05 });
  const words = text.split(' ');
  const HeadingTag = as;

  return (
    <HeadingTag ref={ref} id={id} className={className} style={{ textWrap: 'balance' }}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom mr-[0.22em] last:mr-0">
          <motion.span
            className="inline-block"
            initial={{ y: '105%', opacity: 0 }}
            animate={inView ? { y: '0%', opacity: 1 } : { y: '105%', opacity: 0 }}
            transition={{
              duration: 0.55,
              delay: idx * 0.055,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </HeadingTag>
  );
};

/**
 * React Bits-style Magnet wrapper: subtly pulls interactive CTAs toward the pointer
 * and springs smoothly back to origin on release.
 */
interface MagnetProps {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}

export const Magnet: React.FC<MagnetProps> = ({
  children,
  strength = 0.22,
  className = 'inline-block',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 22, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 320, damping: 22, mass: 0.4 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    rawX.set(dx * strength);
    rawY.set(dy * strength);
  };

  const handleLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * React Bits-style SpotlightCard / Row: subtle hardware cursor-tracking radial
 * sheen over dark graphite surfaces, strictly restrained with zero neon glare.
 */
interface SpotlightRowProps {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
}

export const SpotlightRow: React.FC<SpotlightRowProps> = ({
  children,
  className = '',
  spotlightColor = 'rgba(248, 169, 31, 0.075)',
}) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0, active: false });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = rowRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  return (
    <div
      ref={rowRef}
      onMouseMove={handleMove}
      onMouseLeave={() => setPos((prev) => ({ ...prev, active: false }))}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(480px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 72%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
};

/**
 * Razor-thin fixed top scroll progress hairline across Acts 1 -> 2 -> 3.
 */
export const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      data-testid="scroll-progress-bar"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="pointer-events-none fixed top-0 left-0 right-0 z-50 h-[2px] bg-gradient-to-r from-[#EC6426] via-[#F8A91F] to-[#FDE3CF]"
    />
  );
};

/**
 * Editorial hairline divider that draws crisply from left to right on scroll-in.
 */
interface AnimatedDividerProps {
  className?: string;
}

export const AnimatedDivider: React.FC<AnimatedDividerProps> = ({
  className = 'bg-white/12',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.1 });

  return (
    <div ref={ref} aria-hidden="true" className="w-full overflow-hidden">
      <motion.div
        initial={{ scaleX: 0 }}
        animate={inView ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformOrigin: '0% 50%' }}
        className={`h-px w-full ${className}`}
      />
    </div>
  );
};

