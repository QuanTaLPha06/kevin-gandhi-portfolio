import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { NAV_LINKS, SITE_META } from '../data/portfolio';
import { soundEngine } from '../utils/soundEngine';
import { resolveActiveSectionId } from '../utils/transitionMath';
import { DecryptedText, Magnet } from './MotionPrimitives';

interface GlassNavbarProps {
  onNavigateSection: (href: string, label: string) => void;
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

const TRACKED_SECTIONS = [
  'console',
  'projects',
  'about',
  'experience',
  'skills',
  'certifications',
  'contact',
] as const;

const ALL_NAV_ITEMS: { label: string; href: string; sectionId: string; responsiveClass?: string }[] = [
  ...NAV_LINKS.map((item) => ({
    label: item.label,
    href: item.href,
    sectionId: item.href.replace('#', ''),
  })),
  { label: 'SKILLS', href: '#skills', sectionId: 'skills', responsiveClass: 'hidden sm:inline-flex' },
  {
    label: 'CERTS',
    href: '#certifications',
    sectionId: 'certifications',
    responsiveClass: 'hidden md:inline-flex',
  },
];

export const GlassNavbar: React.FC<GlassNavbarProps> = ({ onNavigateSection }) => {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('console');

  useEffect(() => {
    let rafId = 0;

    const updateNavState = () => {
      rafId = 0;
      setScrolled(window.scrollY > 24);
      const samples: { id: string; top: number; bottom: number }[] = [];
      for (const id of TRACKED_SECTIONS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        samples.push({ id, top: rect.top, bottom: rect.bottom });
      }

      const resolved = resolveActiveSectionId(samples, window.innerHeight);
      if (resolved) {
        setActiveSection(resolved);
      }
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateNavState);
      }
    };

    updateNavState();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    label: string,
  ) => {
    if (!href.startsWith('#')) return;
    e.preventDefault();
    soundEngine.playUiClick();
    onNavigateSection(href, label);
  };

  return (
    <div className="sticky top-0 z-50 w-full px-3 sm:px-6 pt-2.5 sm:pt-3.5 pointer-events-none">
      <motion.header
        data-testid="glass-navbar"
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
        className={`glass-nav-shell pointer-events-auto relative mx-auto max-w-[1320px] rounded-2xl transition-all duration-300 ${
          scrolled ? 'glass-nav-shell--scrolled' : ''
        }`}
      >
        {/* Top specular refraction highlight */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
        />

        <div className="flex items-center justify-between gap-2.5 sm:gap-8 px-3.5 sm:px-6 py-2.5 sm:py-3 overflow-hidden">
          {/* Zone 1: Brand wordmark (single-line) */}
          <a
            href="#home"
            onClick={(e) => handleLinkClick(e, '#home', 'PORTFOLIO CONSOLE')}
            className="inline-flex items-center gap-2 sm:gap-2.5 font-ui-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.12em] text-[#FDE3CF] whitespace-nowrap shrink-0 focus-ring-dark"
          >
            <span
              aria-hidden="true"
              className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[#F8A91F] shadow-[0_0_10px_rgba(248,169,31,0.55)] shrink-0"
            />
            <span className="sm:hidden">KEVIN GANDHI</span>
            <span className="hidden sm:inline">{SITE_META.navBrand}</span>
          </a>

          {/* Zone 2: Clean typographic nav links with sliding frosted-amber active bar */}
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-3 sm:gap-6 lg:gap-7 shrink-0"
          >
            {ALL_NAV_ITEMS.map((link) => {
              const isActive = activeSection === link.sectionId;
              const mobileVisibility =
                link.sectionId === 'experience'
                  ? 'hidden sm:inline-flex'
                  : (link.responsiveClass ?? 'inline-flex');
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={(e) => handleLinkClick(e, link.href, link.label)}
                  className={`${mobileVisibility} relative items-center py-1 font-ui-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0 focus-ring-dark ${
                    isActive
                      ? 'text-[#FDE3CF]'
                      : 'text-[#D4D4D8]/85 hover:text-[#FDE3CF]'
                  }`}
                >
                  <DecryptedText text={link.label} animateOn="hover" speedMs={24} />
                  {isActive && (
                    <motion.span
                      layoutId="glass-nav-active-bar"
                      aria-hidden="true"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute -bottom-1 left-0 right-0 h-[2px] bg-gradient-to-r from-[#EC6426] via-[#F8A91F] to-[#FDE3CF]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <Magnet strength={0.2}>
              <a
                href="#contact"
                onClick={(e) => handleLinkClick(e, '#contact', 'SAY HELLO')}
                className="inline-flex items-center rounded-lg bg-[#FDE3CF] px-3 sm:px-4 py-1.5 sm:py-2 font-ui-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.1em] sm:tracking-[0.12em] text-[#0A0A0A] hover:bg-[#F8A91F] hover:text-[#0A0A0A] transition-colors whitespace-nowrap shrink-0 focus-ring-dark shadow-[0_4px_16px_rgba(248,169,31,0.22)]"
              >
                LET&apos;S TALK +
              </a>
            </Magnet>
          </div>
        </div>
      </motion.header>
    </div>
  );
};
