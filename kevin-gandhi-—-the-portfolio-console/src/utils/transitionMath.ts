export type PortalVariant = 'zoom-through' | 'iris-portal' | 'warp-tunnel';

export interface ZoomPortalFrame {
  scale: number;
  rotateXDeg: number;
  yOffsetPx: number;
  ringScales: [number, number, number];
  irisInsetXPct: number;
  irisInsetYPct: number;
  irisRadiusPx: number;
  beamShiftPct: number;
  contentOpacity: number;
}

export interface SectionEntranceFrame {
  scale: number;
  yOffsetPx: number;
  rotateXDeg: number;
  radiusPx: number;
  opacity: number;
}

export interface SectionRectSample {
  id: string;
  top: number;
  bottom: number;
}

export function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Computes deterministic 3D zoom-through / iris-portal / warp-tunnel geometry
 * for a scroll-driven page break where progress=0 enters bottom of viewport,
 * progress=0.5 sits dead-center, and progress=1 exits top of viewport.
 */
export function computeZoomPortalState(
  rawProgress: number,
  variant: PortalVariant,
): ZoomPortalFrame {
  const p = clamp01(rawProgress);
  // Symmetric bell curve: 0 at edges, 1 at center (p = 0.5)
  const centerFocus = 1 - Math.abs(p * 2 - 1);
  // Signed travel from -1 (entering) through 0 (center) to +1 (exiting)
  const signed = p * 2 - 1;

  if (variant === 'iris-portal') {
    const scale = lerp(0.84, 1.04, centerFocus);
    const rotateXDeg = lerp(13, -9, p);
    const yOffsetPx = lerp(34, -34, p);
    const irisInsetXPct = lerp(8.5, 0, centerFocus);
    const irisInsetYPct = lerp(11, 0, centerFocus);
    const irisRadiusPx = lerp(30, 8, centerFocus);

    return {
      scale,
      rotateXDeg,
      yOffsetPx,
      ringScales: [
        lerp(0.68, 1.42, p),
        lerp(0.84, 1.72, p),
        lerp(1.0, 2.08, p),
      ],
      irisInsetXPct,
      irisInsetYPct,
      irisRadiusPx,
      beamShiftPct: lerp(-35, 135, p),
      contentOpacity: lerp(0.72, 1, centerFocus),
    };
  }

  if (variant === 'warp-tunnel') {
    // Continuous forward warp rush through concentric frames
    const scale = lerp(0.78, 1.24, p);
    const rotateXDeg = lerp(10, -7, p);
    const yOffsetPx = lerp(42, -38, p);
    return {
      scale,
      rotateXDeg,
      yOffsetPx,
      ringScales: [
        lerp(0.42, 1.85, p),
        lerp(0.62, 2.25, p),
        lerp(0.85, 2.75, p),
      ],
      irisInsetXPct: lerp(5.5, 0, centerFocus),
      irisInsetYPct: lerp(7, 0, centerFocus),
      irisRadiusPx: lerp(24, 6, centerFocus),
      beamShiftPct: lerp(-40, 140, p),
      contentOpacity: lerp(0.7, 1, Math.min(1, centerFocus * 1.35)),
    };
  }

  // Default: 'zoom-through' — punches straight toward camera plane
  const scale = signed < 0 ? lerp(0.76, 1.04, p * 2) : lerp(1.04, 1.28, (p - 0.5) * 2);
  const rotateXDeg = lerp(11, -8, p);
  const yOffsetPx = lerp(36, -32, p);

  return {
    scale,
    rotateXDeg,
    yOffsetPx,
    ringScales: [
      lerp(0.5, 1.75, p),
      lerp(0.72, 2.15, p),
      lerp(0.95, 2.55, p),
    ],
    irisInsetXPct: lerp(6.5, 0, centerFocus),
    irisInsetYPct: lerp(8.5, 0, centerFocus),
    irisRadiusPx: lerp(26, 4, centerFocus),
    beamShiftPct: lerp(-30, 130, p),
    contentOpacity: lerp(0.75, 1, Math.min(1, centerFocus * 1.4)),
  };
}

/**
 * Computes section zoom-in lock state as a page arrives in viewport.
 * Guarantees high readability floor (opacity >= 0.88, scale >= 0.94) so
 * fast anchor jumps never leave content dim or clipped.
 */
export function computeSectionEntranceState(rawProgress: number): SectionEntranceFrame {
  const p = clamp01(rawProgress);
  // Ease-out cubic for snappy zoom settle
  const eased = 1 - Math.pow(1 - p, 3);
  return {
    scale: lerp(0.94, 1, eased),
    yOffsetPx: lerp(38, 0, eased),
    rotateXDeg: lerp(3.5, 0, eased),
    radiusPx: lerp(24, 0, eased),
    opacity: lerp(0.88, 1, eased),
  };
}

/**
 * Pure active-section resolver for the floating glassmorphism navbar.
 * Picks the section overlapping the focal line (32% down from top of viewport).
 */
export function resolveActiveSectionId(
  samples: SectionRectSample[],
  viewportHeight: number,
): string | null {
  if (!samples.length || viewportHeight <= 0) return null;
  const focalY = viewportHeight * 0.34;

  // Prefer the last section whose top has crossed above focalY and whose bottom is still below focalY
  for (const s of samples) {
    if (s.top <= focalY && s.bottom >= focalY) {
      return s.id;
    }
  }

  // Fallback: closest section top to focalY
  let closest = samples[0];
  let minDist = Math.abs(samples[0].top - focalY);
  for (let i = 1; i < samples.length; i += 1) {
    const dist = Math.abs(samples[i].top - focalY);
    if (dist < minDist) {
      minDist = dist;
      closest = samples[i];
    }
  }
  return closest.id;
}
