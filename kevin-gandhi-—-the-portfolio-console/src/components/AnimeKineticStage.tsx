import React, { useEffect, useRef } from 'react';
import { animate, stagger, svg } from 'animejs';

/**
 * Precision Anime.js SVG waveform divider that draws crisply on scroll-in.
 */
interface AnimeSvgDividerProps {
  theme: 'dark' | 'light';
}

export const AnimeSvgDivider: React.FC<AnimeSvgDividerProps> = ({ theme }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    const path = pathRef.current;
    if (!el || !path) return;

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const drawables = svg.createDrawable(path);
          animate(drawables, {
            draw: ['0 0', '0 1'],
            duration: 950,
            ease: 'outExpo',
          });
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const stroke = theme === 'dark' ? '#F8A91F' : '#EC6426';

  return (
    <div ref={wrapRef} aria-hidden="true" className="w-full overflow-hidden py-1">
      <svg viewBox="0 0 1200 18" preserveAspectRatio="none" className="block h-[18px] w-full">
        <path
          ref={pathRef}
          d="M 0 9 L 470 9 L 484 3 L 498 15 L 512 9 L 688 9 L 702 15 L 716 3 L 730 9 L 1200 9"
          fill="none"
          stroke={stroke}
          strokeOpacity={theme === 'dark' ? '0.45' : '0.48'}
          strokeWidth="1.25"
        />
      </svg>
    </div>
  );
};

/**
 * Ambient Anime.js orbital SVG blueprint rendered subtly behind the Contact Finale.
 */
export const AnimeContactBackdrop: React.FC = () => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const root = svgRef.current;
    if (!root) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const paths = root.querySelectorAll<SVGGeometryElement>('[data-contact-ring]');
    const dots = root.querySelectorAll<SVGCircleElement>('[data-contact-node]');

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (paths.length) {
            const drawables = svg.createDrawable(paths);
            animate(drawables, {
              draw: ['0 0', '0 1'],
              duration: 1400,
              delay: stagger(160),
              ease: 'outExpo',
            });
          }
          if (dots.length) {
            animate(dots, {
              scale: [0.6, 1.35, 1],
              opacity: [0.25, 0.9, 0.5],
              duration: 1800,
              delay: stagger(120),
              loop: true,
              alternate: true,
              ease: 'inOutSine',
            });
          }
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );

    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      viewBox="0 0 1200 520"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
    >
      <circle
        data-contact-ring=""
        cx="960"
        cy="260"
        r="190"
        fill="none"
        stroke="#F8A91F"
        strokeOpacity="0.16"
        strokeWidth="1"
      />
      <circle
        data-contact-ring=""
        cx="960"
        cy="260"
        r="285"
        fill="none"
        stroke="#EC6426"
        strokeOpacity="0.14"
        strokeWidth="1"
        strokeDasharray="6 10"
      />
      <path
        data-contact-ring=""
        d="M 40 440 Q 420 340, 740 410 T 1180 220"
        fill="none"
        stroke="#FDE3CF"
        strokeOpacity="0.1"
        strokeWidth="1.2"
      />
      <circle data-contact-node="" cx="770" cy="260" r="4" fill="#F8A91F" />
      <circle data-contact-node="" cx="1150" cy="260" r="3.5" fill="#EC6426" />
      <circle data-contact-node="" cx="960" cy="70" r="3.5" fill="#FDE3CF" />
    </svg>
  );
};
