export const CONSOLE_REF_WIDTH = 1536;
export const CONSOLE_REF_HEIGHT = 1024;
export const PORTRAIT_FRAME_COUNT = 72;

export interface KeycapPercentageBox {
  leftPct: number;
  topPct: number;
  widthPct: number;
  heightPct: number;
}

/**
 * Computes exact percentage coordinates for a keycap inside the 1536x1024
 * hardware reference coordinate system so overlays never drift across widths.
 */
export function computeKeycapPercentageBox(
  cx: number,
  cy: number,
  w: number,
  h: number,
): KeycapPercentageBox {
  return {
    leftPct: ((cx - w / 2) / CONSOLE_REF_WIDTH) * 100,
    topPct: ((cy - h / 2) / CONSOLE_REF_HEIGHT) * 100,
    widthPct: (w / CONSOLE_REF_WIDTH) * 100,
    heightPct: (h / CONSOLE_REF_HEIGHT) * 100,
  };
}

/** Normalizes any angle in degrees into [0, 360). */
export function normalizeAngle(degrees: number): number {
  const mod = degrees % 360;
  return mod < 0 ? mod + 360 : mod;
}

/** Shortest signed angular delta from `current` to `target` in (-180, 180]. */
export function shortestAngleDelta(current: number, target: number): number {
  const diff = ((target - current + 540) % 360) - 180;
  return diff === -180 ? 180 : diff;
}

/** Smoothly eases an angle toward a target along the shortest arc. */
export function lerpAngle(current: number, target: number, factor: number): number {
  return normalizeAngle(current + shortestAngleDelta(current, target) * factor);
}

/** Maps a horizontal pointer coordinate across viewport width to 0..360 deg. */
export function pointerXToTurntableAngle(clientX: number, viewportWidth: number): number {
  if (viewportWidth <= 0) return 0;
  const clamped = Math.max(0, Math.min(1, clientX / viewportWidth));
  // Center of viewport (0.5) maps to 0 deg (front-facing portrait)
  return normalizeAngle((clamped - 0.5) * 360);
}

/** Converts a continuous 0..360 deg angle to a 0..71 discrete frame index. */
export function angleToFrameIndex(angleDeg: number, frameCount = PORTRAIT_FRAME_COUNT): number {
  const normalized = normalizeAngle(angleDeg);
  return Math.round((normalized / 360) * frameCount) % frameCount;
}

/**
 * Generates progressive portrait frame loading order:
 * frame-000 first, then every 6th frame (0, 6, 12, ...), then remaining frames.
 */
export function getProgressiveFrameLoadOrder(frameCount = PORTRAIT_FRAME_COUNT): number[] {
  const priority: number[] = [];
  const rest: number[] = [];
  for (let i = 0; i < frameCount; i++) {
    if (i % 6 === 0) {
      priority.push(i);
    } else {
      rest.push(i);
    }
  }
  return [...priority, ...rest];
}

/** Formats a portrait frame index into `/portrait/frame-000.webp`. */
export function formatPortraitFrameUrl(index: number): string {
  const padded = String(index).padStart(3, '0');
  return `/portrait/frame-${padded}.webp`;
}

export interface HalftoneDotSample {
  radius: number;
  alpha: number;
}

/**
 * Maps pixel luminance (0 = black, 255 = white) and cell pitch to halftone dot
 * radius and opacity. Deep shadows render as near-solid black dots up to ~6.5px
 * diameter at 7px pitch; highlights render as fine pale-grey dots.
 */
export function luminanceToHalftoneDot(luminance: number, pitchPx: number): HalftoneDotSample {
  const clampedLum = Math.max(0, Math.min(255, luminance));
  const darkness = 1 - clampedLum / 255;
  // Subtle gamma curve to preserve facial clarity and crisp glasses contrast
  const shaped = Math.pow(darkness, 0.88);
  const maxDiameter = pitchPx * (6.5 / 7);
  const minDiameter = pitchPx * 0.16;
  const diameter = minDiameter + shaped * (maxDiameter - minDiameter);
  const alpha = Math.min(1, 0.14 + shaped * 0.86);
  return {
    radius: diameter / 2,
    alpha,
  };
}

/**
 * Computes a normalized 0..1 Sobel edge-strength map combining luminance
 * gradients (glasses, eyes, collar, lapels, pinstripes) and alpha silhouette
 * gradients (hair and shoulder outline) for crisp halftone edge enhancement.
 */
export function computeSobelEdgeMap(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
): Float32Array {
  const total = width * height;
  const lum = new Float32Array(total);
  const alpha = new Float32Array(total);
  const edges = new Float32Array(total);

  for (let i = 0; i < total; i++) {
    const o = i * 4;
    const a = rgba[o + 3] / 255;
    alpha[i] = a;
    // Composite over white when measuring luminance so outer edges read cleanly
    const l = 0.299 * rgba[o] + 0.587 * rgba[o + 1] + 0.114 * rgba[o + 2];
    lum[i] = l * a + 255 * (1 - a);
  }

  for (let y = 1; y < height - 1; y++) {
    const rowUp = (y - 1) * width;
    const rowMid = y * width;
    const rowDn = (y + 1) * width;
    for (let x = 1; x < width - 1; x++) {
      const idx = rowMid + x;
      if (alpha[idx] < 0.08) continue;

      const gxL =
        -lum[rowUp + x - 1] +
        lum[rowUp + x + 1] -
        2 * lum[rowMid + x - 1] +
        2 * lum[rowMid + x + 1] -
        lum[rowDn + x - 1] +
        lum[rowDn + x + 1];

      const gyL =
        -lum[rowUp + x - 1] -
        2 * lum[rowUp + x] -
        lum[rowUp + x + 1] +
        lum[rowDn + x - 1] +
        2 * lum[rowDn + x] +
        lum[rowDn + x + 1];

      const gxA =
        -alpha[rowUp + x - 1] +
        alpha[rowUp + x + 1] -
        2 * alpha[rowMid + x - 1] +
        2 * alpha[rowMid + x + 1] -
        alpha[rowDn + x - 1] +
        alpha[rowDn + x + 1];

      const gyA =
        -alpha[rowUp + x - 1] -
        2 * alpha[rowUp + x] -
        alpha[rowUp + x + 1] +
        alpha[rowDn + x - 1] +
        2 * alpha[rowDn + x] +
        alpha[rowDn + x + 1];

      const lumMag = Math.hypot(gxL, gyL) / 420;
      const alphaMag = Math.hypot(gxA, gyA) * 0.65;
      edges[idx] = Math.min(1, Math.max(lumMag, alphaMag));
    }
  }

  return edges;
}

