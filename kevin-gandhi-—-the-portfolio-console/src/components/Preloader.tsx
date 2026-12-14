import React, { useEffect, useState } from 'react';
import { SITE_META } from '../data/portfolio';
import { PreloaderPortraitState } from './HalftonePortrait';

export const PRELOADER_SESSION_KEY = 'kevin_gandhi_preloader_complete_v1';

interface PreloaderProps {
  reducedMotion: boolean;
  assetProgress: number;
  onPortraitStateChange: (state: PreloaderPortraitState) => void;
  onHeroChromeReveal: (visible: boolean) => void;
  onComplete: () => void;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function lerpHexColor(t: number): string {
  // Smoothly settle from #FE3503 (254, 53, 3) to #FE0700 (254, 7, 0)
  const clamped = Math.max(0, Math.min(1, t));
  const r = 254;
  const g = Math.round(53 + (7 - 53) * clamped);
  const b = Math.round(3 + (0 - 3) * clamped);
  return `rgb(${r}, ${g}, ${b})`;
}

export const Preloader: React.FC<PreloaderProps> = ({
  reducedMotion,
  assetProgress,
  onPortraitStateChange,
  onHeroChromeReveal,
  onComplete,
}) => {
  const [percent, setPercent] = useState(0);
  const [bgColor, setBgColor] = useState('#FE3503');
  const [wipePct, setWipePct] = useState(0);
  const [labelsOpacity, setLabelsOpacity] = useState(1);

  const handleSkip = () => {
    try {
      sessionStorage.setItem(PRELOADER_SESSION_KEY, '1');
    } catch {
      // Ignore storage restrictions
    }
    onPortraitStateChange({
      active: false,
      resolveProgress: 1,
      forcedAngleDeg: null,
      heroSettleProgress: 1,
    });
    onHeroChromeReveal(true);
    onComplete();
  };

  useEffect(() => {
    if (reducedMotion) {
      handleSkip();
      return;
    }

    let rafId = 0;
    let finished = false;
    const startTime = performance.now();

    // 8s fail-safe timeout so slow/missing assets never block entry
    const failSafeId = window.setTimeout(() => {
      if (!finished) {
        finished = true;
        handleSkip();
      }
    }, 8000);

    const tick = (now: number) => {
      if (finished) return;
      const elapsedSec = (now - startTime) / 1000;

      // 0.0s - 0.5s: Signal-red hue settles smoothly from #FE3503 -> #FE0700
      const hueT = Math.min(1, elapsedSec / 0.5);
      setBgColor(lerpHexColor(hueT));

      // 0.5s - 1.3s: Scattered dark dots assemble into the bust silhouette
      const resolveP =
        elapsedSec < 0.5
          ? 0
          : elapsedSec < 1.3
            ? easeOutCubic((elapsedSec - 0.5) / 0.8)
            : 1;

      // 1.3s - 3.7s: Bust completes one full 360° turntable rotation as counter hits 100%
      let forcedAngle: number | null = 0;
      if (elapsedSec >= 1.3 && elapsedSec < 3.7) {
        const turnT = easeInOutCubic((elapsedSec - 1.3) / 2.4);
        forcedAngle = turnT * 360;
      } else if (elapsedSec >= 3.7) {
        forcedAngle = 0;
      }

      // Tie percentage readout to both elapsed timeline and actual asset loading progress
      const timelineProgress = Math.min(1, elapsedSec / 3.65);
      const effectiveProgress = Math.min(1, timelineProgress * 0.85 + Math.min(1, assetProgress) * 0.15);
      const pctValue = elapsedSec >= 3.7 ? 100 : Math.min(99, Math.round(effectiveProgress * 100));
      setPercent(pctValue);

      // 3.7s - 5.0s: Red panel wipes upward off-screen; bust scales up & settles flush to bottom
      let currentWipe = 0;
      let settleP = 0;
      if (elapsedSec >= 3.7 && elapsedSec < 5.0) {
        const wipeT = easeInOutCubic((elapsedSec - 3.7) / 1.3);
        currentWipe = wipeT * 100;
        settleP = wipeT;
        setLabelsOpacity(Math.max(0, 1 - wipeT * 2.4));
      } else if (elapsedSec >= 5.0) {
        currentWipe = 100;
        settleP = 1;
        setLabelsOpacity(0);
      }
      setWipePct(currentWipe);

      // 5.0s - 5.8s: Top navigation bar, hero display name, and tagline fade in cleanly
      if (elapsedSec >= 5.0) {
        onHeroChromeReveal(true);
      }

      onPortraitStateChange({
        active: elapsedSec < 5.05,
        resolveProgress: resolveP,
        forcedAngleDeg: elapsedSec < 5.0 ? forcedAngle : null,
        heroSettleProgress: settleP,
      });

      if (elapsedSec >= 5.8) {
        finished = true;
        try {
          sessionStorage.setItem(PRELOADER_SESSION_KEY, '1');
        } catch {
          // Ignore storage restrictions
        }
        onComplete();
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      finished = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(failSafeId);
    };
  }, [reducedMotion, assetProgress]);

  return (
    <div
      data-testid="preloader-overlay"
      aria-label="Loading Kevin Gandhi's Portfolio Console"
      className="fixed inset-0 z-40 pointer-events-auto"
      style={{
        backgroundColor: bgColor,
        transform: `translate3d(0, -${wipePct.toFixed(3)}%, 0)`,
        willChange: 'transform',
      }}
    >
      {/* Left edge vertically centered name */}
      <div
        className="font-ui-mono fixed left-4 sm:left-6 top-1/2 -translate-y-1/2 text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[#0A0A0A] select-none"
        style={{ opacity: labelsOpacity }}
      >
        {SITE_META.preloaderName}
      </div>

      {/* Right edge vertically centered live percentage readout */}
      <div
        data-testid="preloader-percent"
        className="font-ui-mono tabular-nums fixed right-4 sm:right-6 top-1/2 -translate-y-1/2 text-[11px] sm:text-xs font-bold uppercase tracking-[0.12em] text-[#0A0A0A] select-none"
        style={{ opacity: labelsOpacity }}
      >
        {percent}%
      </div>

      {/* Keyboard-focusable Skip control */}
      <button
        type="button"
        onClick={handleSkip}
        className="font-ui-mono fixed bottom-6 right-6 z-50 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-[#0A0A0A] border border-[#0A0A0A]/40 hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FFFFFF] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0A0A0A] focus-visible:outline-offset-2"
        style={{ opacity: labelsOpacity }}
      >
        Skip
      </button>
    </div>
  );
};
