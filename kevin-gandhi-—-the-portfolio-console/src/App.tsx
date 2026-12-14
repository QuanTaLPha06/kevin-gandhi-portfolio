import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ModalId } from './data/portfolio';
import { Console } from './components/Console';
import { Dialog } from './components/Dialog';
import { GlassNavbar } from './components/GlassNavbar';
import { WarpJumpState, WarpTransitionOverlay } from './components/KineticPageStage';
import { ScrollProgressBar } from './components/MotionPrimitives';
import { Sections } from './components/Sections';

export function App() {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
      : false,
  );

  const [activeModal, setActiveModal] = useState<ModalId | null>(null);
  const [modalTriggerEl, setModalTriggerEl] = useState<HTMLElement | null>(null);
  const [warp, setWarp] = useState<WarpJumpState | null>(null);
  const warpTimerRef = useRef<number | null>(null);
  const warpScrollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handleChange);
    return () => {
      mq.removeEventListener('change', handleChange);
      if (warpTimerRef.current) window.clearTimeout(warpTimerRef.current);
      if (warpScrollTimerRef.current) window.clearTimeout(warpScrollTimerRef.current);
    };
  }, []);

  const handleOpenModal = useCallback((modalId: ModalId, triggerEl: HTMLElement) => {
    setModalTriggerEl(triggerEl);
    setActiveModal(modalId);
  }, []);

  const handleCloseModal = useCallback(() => {
    setActiveModal(null);
  }, []);

  const handleNavigateSection = useCallback(
    (href: string, label: string) => {
      if (!href.startsWith('#')) return;
      const targetEl = document.querySelector(href);
      if (!targetEl) return;

      if (reducedMotion) {
        targetEl.scrollIntoView({ behavior: 'auto', block: 'start' });
        return;
      }

      if (warpTimerRef.current) window.clearTimeout(warpTimerRef.current);
      if (warpScrollTimerRef.current) window.clearTimeout(warpScrollTimerRef.current);

      setWarp({ active: true, label, id: Date.now() });

      warpScrollTimerRef.current = window.setTimeout(() => {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 115);

      warpTimerRef.current = window.setTimeout(() => {
        setWarp((prev) => (prev ? { ...prev, active: false } : null));
      }, 540);
    },
    [reducedMotion],
  );

  return (
    <MotionConfig reducedMotion="user">
      <div id="home" className="min-h-screen bg-[#111113] text-[#F5F5F7]">
        {/* Razor-thin continuous scroll progress bar */}
        <ScrollProgressBar />

        {/* Optical zoom-through aperture transition on nav / keycap chapter jumps */}
        <WarpTransitionOverlay warp={warp} />

        {/* Skip to content link for keyboard accessibility */}
        <a
          href="#console"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:bg-[#FDE3CF] focus:text-[#0A0A0A] focus:px-4 focus:py-2 focus:font-ui-mono focus:text-xs focus:uppercase"
        >
          Skip to Portfolio Console
        </a>

        {/* Floating Multi-Layer Glassmorphism Navigation Bar */}
        <GlassNavbar onNavigateSection={handleNavigateSection} />

        {/* Main Content — Opens directly on the Portfolio Console Hero */}
        <main>
          <Console
            reducedMotion={reducedMotion}
            isDialogOpen={activeModal !== null}
            onOpenModal={handleOpenModal}
            onNavigateSection={handleNavigateSection}
          />

          {/* Full Portfolio Sections with Kinetic Zoom-Through Page Breaks */}
          <Sections
            onOpenModal={handleOpenModal}
            onNavigateSection={handleNavigateSection}
          />
        </main>

        {/* Keyboard-Accessible Modal Dialogs */}
        <Dialog
          modalId={activeModal}
          returnFocusTo={modalTriggerEl}
          onClose={handleCloseModal}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
