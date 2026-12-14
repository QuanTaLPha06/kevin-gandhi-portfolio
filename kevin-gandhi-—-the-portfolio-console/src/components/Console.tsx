import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'motion/react';
import {
  CONSOLE_KEYS,
  ConsoleKeySpec,
  ModalId,
  SITE_META,
} from '../data/portfolio';
import { soundEngine } from '../utils/soundEngine';
import { TerminalDisplayState, TerminalTypingEngine } from '../utils/typingEngine';
import { Keycap } from './Keycap';
import { KineticPageStage } from './KineticPageStage';
import { LatticeLoader } from './LatticeLoader';
import { SplitHeadline } from './MotionPrimitives';
import { TerminalScreen } from './TerminalScreen';

interface ConsoleProps {
  reducedMotion: boolean;
  isDialogOpen: boolean;
  onOpenModal: (modalId: ModalId, triggerEl: HTMLElement) => void;
  onNavigateSection?: (href: string, label: string) => void;
}

const O_KEY_CYCLE_IDS = ['key-o-about', 'key-o-education', 'key-o-hello'] as const;
const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export const Console: React.FC<ConsoleProps> = ({
  reducedMotion,
  isDialogOpen,
  onOpenModal,
  onNavigateSection,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<TerminalTypingEngine | null>(null);
  const hasRevealedRef = useRef(false);
  const isDialogOpenRef = useRef(isDialogOpen);
  isDialogOpenRef.current = isDialogOpen;

  const keyRefs = useRef<Map<string, HTMLElement>>(new Map());
  const oCycleIdxRef = useRef(0);
  const popTimerRef = useRef<number | null>(null);
  const waveTimerRef = useRef<number | null>(null);
  const keyActionTimerRef = useRef<number | null>(null);

  const focusedKeyIdRef = useRef<string | null>(null);
  const hoveredKeyIdRef = useRef<string | null>(null);

  const [isInView, setIsInView] = useState(true);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const [activeKeyId, setActiveKeyId] = useState<string | null>(null);
  const [pressedKeyId, setPressedKeyId] = useState<string | null>(null);
  const [poppedKeyId, setPoppedKeyId] = useState<string | null>(null);
  const [waveCenterIndex, setWaveCenterIndex] = useState<number | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [consoleBooted, setConsoleBooted] = useState(reducedMotion);

  const [display, setDisplay] = useState<TerminalDisplayState>({
    targetTitle: SITE_META.terminalWelcomeTitle,
    visibleTitle: reducedMotion ? SITE_META.terminalWelcomeTitle : '',
    subtitle: SITE_META.terminalWelcomeSubtitle,
    status: reducedMotion ? 'READY' : 'TYPING',
  });

  const registerKeyRef = useCallback((id: string, el: HTMLElement | null) => {
    if (el) {
      keyRefs.current.set(id, el);
    } else {
      keyRefs.current.delete(id);
    }
  }, []);

  // Short hardware boot transition for the React Bits LatticeLoader indicator
  useEffect(() => {
    if (reducedMotion) {
      setConsoleBooted(true);
      return;
    }
    const timer = window.setTimeout(() => setConsoleBooted(true), 1050);
    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  // Initialize deterministic typing engine once
  useEffect(() => {
    const engine = new TerminalTypingEngine(
      SITE_META.terminalWelcomeTitle,
      SITE_META.terminalWelcomeSubtitle,
      {
        initialPauseMs: 260,
        charIntervalMs: 95,
        restoreDelayMs: 350,
        reducedMotion,
        onChange: (next) => setDisplay(next),
      },
    );
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
      if (popTimerRef.current) window.clearTimeout(popTimerRef.current);
      if (waveTimerRef.current) window.clearTimeout(waveTimerRef.current);
      if (keyActionTimerRef.current) window.clearTimeout(keyActionTimerRef.current);
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  // Observe console viewport visibility -> triggers first welcome reveal & pauses idle wave off-screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        setIsInView(visible);
        if (visible && !hasRevealedRef.current) {
          hasRevealedRef.current = true;
          engineRef.current?.startInitialReveal(
            SITE_META.terminalWelcomeTitle,
            SITE_META.terminalWelcomeSubtitle,
          );
        }
      },
      { threshold: 0.12 },
    );

    observer.observe(el);

    const handleVisibility = () => setIsTabHidden(document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  // Restore welcome message if a dialog closes and no key is hovered or focused
  useEffect(() => {
    if (!isDialogOpen && !hoveredKeyIdRef.current && !focusedKeyIdRef.current && hasRevealedRef.current) {
      engineRef.current?.scheduleRestore(
        SITE_META.terminalWelcomeTitle,
        SITE_META.terminalWelcomeSubtitle,
        () => !isDialogOpenRef.current && !focusedKeyIdRef.current && !hoveredKeyIdRef.current,
      );
    }
  }, [isDialogOpen]);

  const triggerPopAndRipple = useCallback((spec: ConsoleKeySpec, index: number) => {
    setPoppedKeyId(null);
    setWaveCenterIndex(null);

    window.requestAnimationFrame(() => {
      setPoppedKeyId(spec.id);
      setWaveCenterIndex(index);
    });

    if (popTimerRef.current) window.clearTimeout(popTimerRef.current);
    popTimerRef.current = window.setTimeout(() => {
      setPoppedKeyId(null);
    }, 580);

    if (waveTimerRef.current) window.clearTimeout(waveTimerRef.current);
    waveTimerRef.current = window.setTimeout(() => {
      setWaveCenterIndex(null);
    }, 950);
  }, []);

  const triggerCascadeAllKeys = useCallback(() => {
    setWaveCenterIndex(null);
    window.requestAnimationFrame(() => {
      setWaveCenterIndex(0);
    });
    CONSOLE_KEYS.forEach((_, idx) => {
      window.setTimeout(() => {
        soundEngine.playKeyPress(idx, 0.55);
        window.setTimeout(() => soundEngine.playKeyRelease(idx, 0.45), 65);
      }, idx * 45);
    });
    if (waveTimerRef.current) window.clearTimeout(waveTimerRef.current);
    waveTimerRef.current = window.setTimeout(() => {
      setWaveCenterIndex(null);
    }, 1150);
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      if (next) {
        soundEngine.playKeyPress(2, 0.85);
      }
      return next;
    });
  }, []);

  // Physical keyboard support: pressing P, O, R, T, F, L, I, G, Enter, or Space pops keys + plays sound
  useEffect(() => {
    const resolveKeySpec = (rawKey: string): { spec: ConsoleKeySpec; index: number } | null => {
      const lower = rawKey.toLowerCase();
      if (lower === 'o') {
        const targetId = O_KEY_CYCLE_IDS[oCycleIdxRef.current % O_KEY_CYCLE_IDS.length];
        oCycleIdxRef.current += 1;
        const idx = CONSOLE_KEYS.findIndex((k) => k.id === targetId);
        return idx >= 0 ? { spec: CONSOLE_KEYS[idx], index: idx } : null;
      }
      const keyMap: Record<string, string> = {
        p: 'key-p-projects',
        r: 'key-r-experience',
        t: 'key-t-toolkit',
        f: 'key-f-featured',
        l: 'key-l-leadership',
        i: 'key-i-interests',
        g: 'key-star-github',
        enter: 'key-return-talk',
      };
      const id = keyMap[lower];
      if (!id) return null;
      const idx = CONSOLE_KEYS.findIndex((k) => k.id === id);
      return idx >= 0 ? { spec: CONSOLE_KEYS[idx], index: idx } : null;
    };

    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (isDialogOpenRef.current || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.code === 'Space' && isInView && target?.tagName !== 'BUTTON' && target?.tagName !== 'A') {
        e.preventDefault();
        triggerCascadeAllKeys();
        return;
      }

      if (e.key === 'Enter' && (target?.tagName === 'BUTTON' || target?.tagName === 'A')) {
        return;
      }

      const match = resolveKeySpec(e.key);
      if (!match) return;

      const { spec, index } = match;
      setPressedKeyId(spec.id);
      setActiveKeyId(spec.id);
      setIsInteracting(true);
      soundEngine.playKeyPress(index, 1);
      engineRef.current?.requestTarget(spec.screenTitle, spec.screenSubtitle);

      if (!isInView && sectionRef.current) {
        sectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      if (keyActionTimerRef.current) window.clearTimeout(keyActionTimerRef.current);
      keyActionTimerRef.current = window.setTimeout(() => {
        setPressedKeyId(null);
        soundEngine.playKeyRelease(index, 0.9);
        triggerPopAndRipple(spec, index);

        window.setTimeout(() => {
          const el = keyRefs.current.get(spec.id) ?? sectionRef.current;
          if (spec.action.type === 'modal' && el) {
            onOpenModal(spec.action.modalId, el);
          } else if (spec.action.type === 'anchor') {
            if (onNavigateSection) {
              onNavigateSection(spec.action.href, spec.screenTitle);
            } else {
              const targetEl = document.querySelector(spec.action.href);
              targetEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }
        }, 210);
      }, 95);
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isInView, onNavigateSection, onOpenModal, triggerCascadeAllKeys, triggerPopAndRipple]);

  const handlePreviewStart = useCallback((spec: ConsoleKeySpec, index: number) => {
    hoveredKeyIdRef.current = spec.id;
    setIsInteracting(true);
    setActiveKeyId(spec.id);
    soundEngine.playKeyHover(index);
    engineRef.current?.requestTarget(spec.screenTitle, spec.screenSubtitle);
  }, []);

  const handlePreviewEnd = useCallback(() => {
    hoveredKeyIdRef.current = null;
    if (!focusedKeyIdRef.current) {
      setIsInteracting(false);
      setActiveKeyId(null);
      engineRef.current?.scheduleRestore(
        SITE_META.terminalWelcomeTitle,
        SITE_META.terminalWelcomeSubtitle,
        () => !isDialogOpenRef.current && !focusedKeyIdRef.current && !hoveredKeyIdRef.current,
      );
    }
  }, []);

  const handleFocusKey = useCallback((spec: ConsoleKeySpec, index: number) => {
    focusedKeyIdRef.current = spec.id;
    setIsInteracting(true);
    setActiveKeyId(spec.id);
    soundEngine.playKeyHover(index);
    engineRef.current?.requestTarget(spec.screenTitle, spec.screenSubtitle);
  }, []);

  const handleBlurKey = useCallback(() => {
    focusedKeyIdRef.current = null;
    if (!hoveredKeyIdRef.current) {
      setIsInteracting(false);
      setActiveKeyId(null);
      engineRef.current?.scheduleRestore(
        SITE_META.terminalWelcomeTitle,
        SITE_META.terminalWelcomeSubtitle,
        () => !isDialogOpenRef.current && !focusedKeyIdRef.current && !hoveredKeyIdRef.current,
      );
    }
  }, []);

  const handleKeyDownSound = useCallback((spec: ConsoleKeySpec, index: number) => {
    setPressedKeyId(spec.id);
    soundEngine.playKeyPress(index, 1);
  }, []);

  const handleKeyReleaseSound = useCallback((spec: ConsoleKeySpec, index: number) => {
    setPressedKeyId((prev) => (prev === spec.id ? null : prev));
    soundEngine.playKeyRelease(index, 0.9);
  }, []);

  const handleKeyActivate = useCallback(
    (spec: ConsoleKeySpec, index: number) => {
      setPressedKeyId(null);
      triggerPopAndRipple(spec, index);
    },
    [triggerPopAndRipple],
  );

  const shouldRunIdleWave =
    !reducedMotion &&
    isInView &&
    !isTabHidden &&
    !isInteracting &&
    !isDialogOpen &&
    waveCenterIndex === null &&
    poppedKeyId === null;

  const isReadingKey = display.status === 'TYPING' || activeKeyId !== null;
  const loaderStatus: 'working' | 'done' =
    poppedKeyId !== null ? 'done' : 'working';
  const loaderLabel = !consoleBooted
    ? 'Booting console'
    : isReadingKey
      ? `Reading key · ${display.targetTitle}`
      : SITE_META.consoleStatus;
  const loaderPattern = !consoleBooted ? 'spiral' : isReadingKey ? 'ripple' : 'orbit';
  const loaderStep = !consoleBooted ? 70 : isReadingKey ? 55 : 95;
  const loaderColor = isReadingKey ? '#EC6426' : '#F8A91F';

  return (
    <section
      id="console"
      ref={sectionRef}
      aria-label="Kevin Gandhi Portfolio Console"
      className="relative z-10 bg-[#111113] text-[#FDE3CF] pt-5 sm:pt-7 pb-10 sm:pb-14"
    >
      <KineticPageStage mode="hero-exit">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* Dark Hero Masthead directly above the Portfolio Console */}
        <div className="text-center mb-4 sm:mb-5">
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="inline-flex items-center justify-center font-ui-mono uppercase tracking-[0.14em]"
            data-testid="console-lattice-status"
          >
            <LatticeLoader
              status={loaderStatus}
              label={loaderLabel}
              doneLabel="Key triggered"
              pattern={loaderPattern}
              grid={3}
              shape="round"
              color={loaderColor}
              doneColor="#72AC43"
              cellSize={5}
              gap={2}
              fontSize={12}
              step={loaderStep}
              idleOpacity={0.22}
              glow
              showTimer={false}
            />
          </motion.div>

          <SplitHeadline
            as="h1"
            text={`I'M KEVIN — ${SITE_META.consolePrompt}`}
            className="mt-2 font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-black uppercase leading-[0.94] tracking-tight text-[#FDE3CF]"
          />

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12, ease: EASE_OUT_EXPO }}
            className="mt-2 text-xs sm:text-sm text-[#A1A1AA]"
          >
            {SITE_META.heroTaglineLine1} {SITE_META.heroTaglineLine2}.
          </motion.p>

          {/* Compact Tactile Shortcut + Pop-All + Sound Controls */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-ui-mono text-[11px] uppercase tracking-[0.06em] text-[#A1A1AA]"
          >
            <span className="inline-flex items-center gap-1.5">
              <span>Hover or press</span>
              <span
                data-testid="portfolio-letter-strip"
                className="inline-flex items-center gap-0.5"
              >
                {CONSOLE_KEYS.slice(0, 9).map((keySpec, idx) => {
                  const isLetterActive = activeKeyId === keySpec.id;
                  return (
                    <button
                      key={`letter-${keySpec.id}`}
                      type="button"
                      aria-label={`${keySpec.glyph} — ${keySpec.label}`}
                      onMouseEnter={() => handlePreviewStart(keySpec, idx)}
                      onMouseLeave={handlePreviewEnd}
                      onFocus={() => handleFocusKey(keySpec, idx)}
                      onBlur={handleBlurKey}
                      onPointerDown={() => handleKeyDownSound(keySpec, idx)}
                      onPointerUp={() => handleKeyReleaseSound(keySpec, idx)}
                      onClick={(e) => {
                        handleKeyActivate(keySpec, idx);
                        if (keySpec.action.type === 'modal') {
                          onOpenModal(keySpec.action.modalId, e.currentTarget);
                        } else if (keySpec.action.type === 'anchor') {
                          if (onNavigateSection) {
                            onNavigateSection(keySpec.action.href, keySpec.screenTitle);
                          } else {
                            document
                              .querySelector(keySpec.action.href)
                              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }
                        }
                      }}
                      style={
                        isLetterActive
                          ? { backgroundColor: keySpec.faceHex, color: keySpec.inkHex }
                          : undefined
                      }
                      className={`inline-flex h-5 w-5 items-center justify-center rounded-[3px] font-bold transition-all duration-200 cursor-pointer focus-ring-dark ${
                        isLetterActive
                          ? '-translate-y-1.5 scale-115 shadow-[0_6px_12px_rgba(0,0,0,0.55)]'
                          : 'text-[#FDE3CF] hover:-translate-y-1.5 hover:scale-115 hover:bg-white/10'
                      }`}
                    >
                      {keySpec.glyph}
                    </button>
                  );
                })}
              </span>
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-white/20">
              /
            </span>
            <button
              type="button"
              data-testid="pop-all-keys-btn"
              onClick={triggerCascadeAllKeys}
              className="inline-flex items-center gap-1.5 text-[#F8A91F] hover:text-[#FDE3CF] transition-colors cursor-pointer focus-ring-dark"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Pop All Keys</span>
            </button>
            <span aria-hidden="true" className="text-white/20">
              /
            </span>
            <button
              type="button"
              data-testid="console-sound-toggle"
              aria-pressed={soundEnabled}
              onClick={handleToggleSound}
              className="inline-flex items-center gap-1.5 text-[#FDE3CF]/85 hover:text-white transition-colors cursor-pointer focus-ring-dark"
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-[#F8A91F]" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[#71717A]" aria-hidden="true" />
              )}
              <span>Sound {soundEnabled ? 'On' : 'Off'}</span>
            </button>
          </motion.div>
        </div>

        {/* Mechanical Hardware Console Stage (1536 x 1024 coordinate system) */}
        <motion.div
          ref={stageContainerRef}
          data-testid="console-stage"
          initial={{ opacity: 0, y: 20, scale: 0.975 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.72, delay: 0.08, ease: EASE_OUT_EXPO }}
          className={`console-stage !max-w-[960px] ${shouldRunIdleWave ? 'console-wave-active' : ''}`}
        >
          <img
            src={SITE_META.hardwareImagePath}
            alt="Open graphite mechanical-switch portfolio console with orange hinge and lid display"
            width={1536}
            height={1024}
            draggable={false}
            className="block h-full w-full object-contain pointer-events-none select-none"
          />

          <TerminalScreen display={display} reducedMotion={reducedMotion} />

          {/* Machined carbon switch-deck insert seated cleanly inside the hardware bezel */}
          <div aria-hidden="true" className="console-keydeck-plate" />

          {/* Interactive 3D Keycaps — 9-key PORTFOLIO top row + Pink GitHub & Enter bottom row */}
          <div role="group" aria-label="Portfolio Console Keys">
            {CONSOLE_KEYS.map((keySpec, index) => {
              const isPopped = poppedKeyId === keySpec.id;
              const isWavePopped = waveCenterIndex !== null && !isPopped;
              const distance =
                waveCenterIndex !== null ? Math.abs(index - waveCenterIndex) : 0;
              const rippleDelayMs = distance * 42;

              return (
                <Keycap
                  key={keySpec.id}
                  spec={keySpec}
                  index={index}
                  isActive={activeKeyId === keySpec.id}
                  isPressed={pressedKeyId === keySpec.id}
                  isPopped={isPopped}
                  isWavePopped={isWavePopped}
                  rippleDelayMs={rippleDelayMs}
                  onPreviewStart={handlePreviewStart}
                  onPreviewEnd={handlePreviewEnd}
                  onFocusKey={handleFocusKey}
                  onBlurKey={handleBlurKey}
                  onKeyDownSound={handleKeyDownSound}
                  onKeyReleaseSound={handleKeyReleaseSound}
                  onKeyActivate={handleKeyActivate}
                  onOpenModal={onOpenModal}
                  onNavigateSection={onNavigateSection}
                  registerRef={registerKeyRef}
                />
              );
            })}
          </div>
        </motion.div>

        {/* Mobile Quick-Access Two-Column Key Grid (<640px, minimum 48px tap height) */}
        <div
          data-testid="mobile-console-grid"
          className="mt-8 grid grid-cols-2 gap-2.5 sm:hidden"
          aria-label="Quick access console keys"
        >
          {CONSOLE_KEYS.map((keySpec, idx) => {
            const isFullWidth = keySpec.id === 'key-return-talk';
            const commonClasses = `flex items-center justify-between min-h-[48px] px-3.5 py-2.5 rounded-md border border-white/15 bg-[#1B1B1F] text-left transition-transform active:scale-[0.97] active:bg-[#26262C] focus-ring-dark ${
              isFullWidth ? 'col-span-2 bg-[#252525] border-white/25' : ''
            }`;

            const inner = (
              <span className="flex items-center gap-2.5 min-w-0">
                <span
                  aria-hidden="true"
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded font-bold text-sm"
                  style={{
                    backgroundColor: keySpec.faceHex,
                    color: keySpec.inkHex,
                  }}
                >
                  {keySpec.glyph}
                </span>
                <span className="font-ui-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#FDE3CF] truncate">
                  {keySpec.label}
                </span>
              </span>
            );

            if (keySpec.action.type === 'anchor') {
              const anchorHref = keySpec.action.href;
              return (
                <a
                  key={`mobile-${keySpec.id}`}
                  href={anchorHref}
                  onPointerDown={() => soundEngine.playKeyPress(idx, 0.9)}
                  onPointerUp={() => soundEngine.playKeyRelease(idx, 0.8)}
                  onClick={(e) => {
                    if (onNavigateSection) {
                      e.preventDefault();
                      onNavigateSection(anchorHref, keySpec.screenTitle);
                    }
                  }}
                  className={commonClasses}
                >
                  {inner}
                </a>
              );
            }
            if (keySpec.action.type === 'external') {
              return (
                <a
                  key={`mobile-${keySpec.id}`}
                  href={keySpec.action.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onPointerDown={() => soundEngine.playKeyPress(idx, 0.9)}
                  onPointerUp={() => soundEngine.playKeyRelease(idx, 0.8)}
                  className={commonClasses}
                >
                  {inner}
                </a>
              );
            }
            const modalId = keySpec.action.modalId;
            return (
              <button
                key={`mobile-${keySpec.id}`}
                type="button"
                className={commonClasses}
                onPointerDown={() => soundEngine.playKeyPress(idx, 0.9)}
                onPointerUp={() => soundEngine.playKeyRelease(idx, 0.8)}
                onClick={(e) => onOpenModal(modalId, e.currentTarget)}
              >
                {inner}
              </button>
            );
          })}
        </div>
        </div>
      </KineticPageStage>
    </section>
  );
};
