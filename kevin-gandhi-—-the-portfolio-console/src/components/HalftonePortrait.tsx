import React, { useEffect, useRef } from 'react';
import { SITE_META } from '../data/portfolio';
import {
  angleToFrameIndex,
  computeSobelEdgeMap,
  formatPortraitFrameUrl,
  getProgressiveFrameLoadOrder,
  lerpAngle,
  luminanceToHalftoneDot,
  normalizeAngle,
  pointerXToTurntableAngle,
  PORTRAIT_FRAME_COUNT,
} from '../utils/consoleMath';
import { getSynthesizedBustFrame, SynthesizedFrame } from '../utils/bustSynthesizer';

export interface PreloaderPortraitState {
  active: boolean;
  /** 0..1 dot assembly reveal during 0.5s - 1.3s */
  resolveProgress: number;
  /** Forced turntable angle during 1.3s - 3.7s rotation */
  forcedAngleDeg: number | null;
  /** 0 = centered preloader bust (~30vw), 1 = bottom-anchored hero bust (~42vw) */
  heroSettleProgress: number;
}

interface HalftonePortraitProps {
  preloaderState: PreloaderPortraitState;
  reducedMotion: boolean;
  onPrimaryFramesReady?: (progressRatio: number) => void;
}

interface EnrichedFrame extends SynthesizedFrame {
  edges?: Float32Array;
}

interface TrailPoint {
  x: number;
  y: number;
  time: number;
}

const LENS_DIAMETER_PX = 196;
const TRAIL_LIFETIME_MS = 420;
const AUTO_DRIFT_IDLE_MS = 4000;
const AUTO_DRIFT_DEG_PER_SEC = 360 / 12;

// High-resolution transparent RGBA cutout provided by Kevin Gandhi
const STILL_PORTRAIT_URL = '/assets/aistudio/image_3532e995.png';

// Bold editorial bust crop (tight around head, glasses, collar, and structured suit shoulders)
const CROP_X_START = 0.06;
const CROP_X_SPAN = 0.88;
const CROP_Y_START = 0.025;
const CROP_Y_SPAN = 0.74;

function extractImageDataFromImage(img: HTMLImageElement): EnrichedFrame | null {
  const sx = Math.round(img.naturalWidth * CROP_X_START);
  const sy = Math.round(img.naturalHeight * CROP_Y_START);
  const sw = Math.max(1, Math.round(img.naturalWidth * CROP_X_SPAN));
  const sh = Math.max(1, Math.round(img.naturalHeight * CROP_Y_SPAN));

  const maxW = 440;
  const ratio = sh / sw;
  const w = Math.min(maxW, sw);
  const h = Math.max(1, Math.round(w * ratio));

  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
  const imgData = ctx.getImageData(0, 0, w, h);
  const edges = computeSobelEdgeMap(imgData.data, w, h);
  return { width: w, height: h, data: imgData.data, edges };
}

function hash2D(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

/** Editorial S-curve contrast shaping to keep glasses, eyes, hair, and shirt stripes razor sharp */
function shapePhotoLuminance(rawLum: number): number {
  const n = Math.max(0, Math.min(1, rawLum / 255));
  // Smooth S-curve with slightly lifted highlights and rich deep inks
  const sCurve = n < 0.5 ? 0.5 * Math.pow(2 * n, 1.32) : 1 - 0.5 * Math.pow(2 * (1 - n), 1.24);
  return Math.max(0, Math.min(255, sCurve * 255));
}

export const HalftonePortrait: React.FC<HalftonePortraitProps> = ({
  preloaderState,
  reducedMotion,
  onPrimaryFramesReady,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colorBufferRef = useRef<HTMLCanvasElement | null>(null);
  const lensBufferRef = useRef<HTMLCanvasElement | null>(null);
  const maskBufferRef = useRef<HTMLCanvasElement | null>(null);

  const preloaderRef = useRef(preloaderState);
  preloaderRef.current = preloaderState;
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const photoFramesRef = useRef<(EnrichedFrame | null)[]>(
    new Array(PORTRAIT_FRAME_COUNT).fill(null),
  );
  const fullResStillRef = useRef<HTMLImageElement | null>(null);
  const usePhotoModeRef = useRef<'synthetic' | 'single-photo' | 'turntable-photo'>('synthetic');

  const currentAngleRef = useRef<number>(0);
  const targetAngleRef = useRef<number>(0);
  const parallaxRef = useRef<{ x: number; y: number; tx: number; ty: number }>({
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
  });
  const lastInteractionRef = useRef<number>(performance.now());
  const activePointerRef = useRef<{ x: number; y: number } | null>(null);
  const trailRef = useRef<TrailPoint[]>([]);
  const isCoveredByConsoleRef = useRef<boolean>(false);
  const dirtyRef = useRef<boolean>(true);
  const lastRenderedKeyRef = useRef<string>('');

  const touchStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    startAngle: number;
    lockedHorizontal: boolean;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    startAngle: 0,
    lockedHorizontal: false,
  });

  // Progressive portrait asset loader:
  // 1) Try 72-frame turntable sequence (/portrait/frame-000.webp ...)
  // 2) Load Kevin's high-res transparent cutout (/assets/aistudio/image_3532e995.png)
  // 3) Final fallback: procedural 3D sculpted bust
  useEffect(() => {
    let cancelled = false;
    const order = getProgressiveFrameLoadOrder(PORTRAIT_FRAME_COUNT);
    const priorityCount = 12;

    const loadImageElement = (url: string): Promise<HTMLImageElement | null> =>
      new Promise((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => (cancelled ? resolve(null) : resolve(img));
        img.onerror = () => resolve(null);
        img.src = url;
      });

    (async () => {
      const frame0Img = await loadImageElement(formatPortraitFrameUrl(0));
      if (cancelled) return;

      if (!frame0Img) {
        const stillImg = await loadImageElement(STILL_PORTRAIT_URL);
        if (cancelled) return;

        if (stillImg) {
          const decoded = extractImageDataFromImage(stillImg);
          if (decoded) {
            fullResStillRef.current = stillImg;
            photoFramesRef.current[0] = decoded;
            usePhotoModeRef.current = 'single-photo';
            onPrimaryFramesReady?.(1);
            dirtyRef.current = true;
            return;
          }
        }

        usePhotoModeRef.current = 'synthetic';
        getSynthesizedBustFrame(0, PORTRAIT_FRAME_COUNT);
        onPrimaryFramesReady?.(1);
        dirtyRef.current = true;
        return;
      }

      const frame0 = extractImageDataFromImage(frame0Img);
      if (frame0) {
        fullResStillRef.current = frame0Img;
        photoFramesRef.current[0] = frame0;
      }
      onPrimaryFramesReady?.(1 / priorityCount);
      dirtyRef.current = true;

      let loadedPriority = 1;
      let hasMultiFrames = false;

      await Promise.all(
        order.slice(1, priorityCount).map(async (frameIdx) => {
          const img = await loadImageElement(formatPortraitFrameUrl(frameIdx));
          if (cancelled) return;
          if (img) {
            const decoded = extractImageDataFromImage(img);
            if (decoded) {
              photoFramesRef.current[frameIdx] = decoded;
              hasMultiFrames = true;
            }
          }
          loadedPriority++;
          onPrimaryFramesReady?.(loadedPriority / priorityCount);
          dirtyRef.current = true;
        }),
      );

      if (cancelled) return;

      if (!hasMultiFrames) {
        usePhotoModeRef.current = 'single-photo';
        dirtyRef.current = true;
        return;
      }

      usePhotoModeRef.current = 'turntable-photo';
      dirtyRef.current = true;

      for (const frameIdx of order.slice(priorityCount)) {
        if (cancelled) break;
        const img = await loadImageElement(formatPortraitFrameUrl(frameIdx));
        if (img && !cancelled) {
          const decoded = extractImageDataFromImage(img);
          if (decoded) {
            photoFramesRef.current[frameIdx] = decoded;
            dirtyRef.current = true;
          }
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [onPrimaryFramesReady]);

  useEffect(() => {
    dirtyRef.current = true;
  }, [
    preloaderState.active,
    preloaderState.resolveProgress,
    preloaderState.forcedAngleDeg,
    preloaderState.heroSettleProgress,
    reducedMotion,
  ]);

  // Pause rendering immediately whenever #console slides completely over the sticky #home hero
  useEffect(() => {
    const updateScrollCoverage = () => {
      const consoleEl = document.getElementById('console');
      if (consoleEl) {
        isCoveredByConsoleRef.current = consoleEl.getBoundingClientRect().top <= 4;
      } else {
        isCoveredByConsoleRef.current = window.scrollY >= window.innerHeight * 0.98;
      }
      if (!isCoveredByConsoleRef.current) {
        dirtyRef.current = true;
      }
    };

    updateScrollCoverage();
    window.addEventListener('scroll', updateScrollCoverage, { passive: true });
    window.addEventListener('resize', updateScrollCoverage, { passive: true });

    const handleVisibility = () => {
      if (!document.hidden) {
        dirtyRef.current = true;
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('scroll', updateScrollCoverage);
      window.removeEventListener('resize', updateScrollCoverage);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  // Global pointer tracking for subtle bust parallax + turntable + color reveal lens
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (preloaderRef.current.active) return;
      if (e.pointerType === 'touch') return;
      if (isCoveredByConsoleRef.current) return;

      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      if (usePhotoModeRef.current !== 'single-photo') {
        targetAngleRef.current = pointerXToTurntableAngle(e.clientX, vw);
      } else if (!reducedMotionRef.current) {
        parallaxRef.current.tx = ((e.clientX / vw) - 0.5) * 10;
        parallaxRef.current.ty = ((e.clientY / vh) - 0.5) * 6;
      }
      lastInteractionRef.current = performance.now();

      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const localX = e.clientX - rect.left;
        const localY = e.clientY - rect.top;
        const margin = LENS_DIAMETER_PX * 0.75;
        if (
          localX >= -margin &&
          localX <= rect.width + margin &&
          localY >= -margin &&
          localY <= rect.height + margin
        ) {
          activePointerRef.current = { x: localX, y: localY };
          trailRef.current.push({ x: localX, y: localY, time: performance.now() });
          if (trailRef.current.length > 14) {
            trailRef.current.shift();
          }
        } else {
          activePointerRef.current = null;
        }
      }
      dirtyRef.current = true;
    };

    const handlePointerLeave = () => {
      activePointerRef.current = null;
      parallaxRef.current.tx = 0;
      parallaxRef.current.ty = 0;
      dirtyRef.current = true;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  // Main render loop (strictly on-demand redraws; paused when covered by #console or hidden)
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const getFrameForAngle = (angleDeg: number): EnrichedFrame => {
      if (usePhotoModeRef.current === 'single-photo') {
        return photoFramesRef.current[0] ?? getSynthesizedBustFrame(0);
      }
      const idx = angleToFrameIndex(angleDeg, PORTRAIT_FRAME_COUNT);
      if (usePhotoModeRef.current === 'turntable-photo') {
        if (photoFramesRef.current[idx]) {
          return photoFramesRef.current[idx]!;
        }
        for (let offset = 1; offset < PORTRAIT_FRAME_COUNT; offset++) {
          const fwd = photoFramesRef.current[(idx + offset) % PORTRAIT_FRAME_COUNT];
          if (fwd) return fwd;
          const bwd =
            photoFramesRef.current[(idx - offset + PORTRAIT_FRAME_COUNT) % PORTRAIT_FRAME_COUNT];
          if (bwd) return bwd;
        }
      }
      return getSynthesizedBustFrame(idx, PORTRAIT_FRAME_COUNT);
    };

    const drawFrame = (now: number) => {
      const dtSec = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }

      const pre = preloaderRef.current;
      if (document.hidden || (!pre.active && isCoveredByConsoleRef.current)) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }

      const isReduced = reducedMotionRef.current;
      const canRotate = usePhotoModeRef.current !== 'single-photo';

      // Smooth pointer parallax for single-photo portrait
      const p = parallaxRef.current;
      if (!isReduced && !pre.active) {
        p.x += (p.tx - p.x) * 0.1;
        p.y += (p.ty - p.y) * 0.1;
      } else {
        p.x = 0;
        p.y = 0;
      }

      // 1. Update turntable angle
      if (pre.active && pre.forcedAngleDeg !== null) {
        currentAngleRef.current = normalizeAngle(pre.forcedAngleDeg);
        targetAngleRef.current = currentAngleRef.current;
      } else if (!pre.active && canRotate) {
        if (
          !isReduced &&
          now - lastInteractionRef.current > AUTO_DRIFT_IDLE_MS &&
          !touchStateRef.current.active
        ) {
          targetAngleRef.current = normalizeAngle(
            targetAngleRef.current + AUTO_DRIFT_DEG_PER_SEC * dtSec,
          );
        }

        currentAngleRef.current = isReduced
          ? targetAngleRef.current
          : lerpAngle(currentAngleRef.current, targetAngleRef.current, 0.08);
      }

      // 2. Prune expired trail points
      if (trailRef.current.length > 0) {
        trailRef.current = trailRef.current.filter((pt) => now - pt.time < TRAIL_LIFETIME_MS);
      }

      const activePt = activePointerRef.current;
      const hasLens = !pre.active && (activePt !== null || trailRef.current.length > 0);

      // 3. Resize canvas cleanly (DPR capped at 2)
      const rect = container.getBoundingClientRect();
      const cssW = Math.max(1, Math.round(rect.width));
      const cssH = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const targetPixelW = Math.round(cssW * dpr);
      const targetPixelH = Math.round(cssH * dpr);

      if (canvas.width !== targetPixelW || canvas.height !== targetPixelH) {
        canvas.width = targetPixelW;
        canvas.height = targetPixelH;
        dirtyRef.current = true;
      }

      const frameIdx = canRotate
        ? angleToFrameIndex(currentAngleRef.current, PORTRAIT_FRAME_COUNT)
        : 0;
      const trailSig = trailRef.current.length > 0 ? Math.floor(now / 32) : 0;
      const ptrSig = activePt ? `${Math.round(activePt.x)},${Math.round(activePt.y)}` : 'none';
      const parSig = `${Math.round(p.x * 2)},${Math.round(p.y * 2)}`;
      const renderKey = `${frameIdx}|${cssW}x${cssH}|${pre.resolveProgress.toFixed(2)}|${ptrSig}|${trailSig}|${parSig}|${pre.active ? 1 : 0}`;

      if (!dirtyRef.current && renderKey === lastRenderedKeyRef.current) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }
      lastRenderedKeyRef.current = renderKey;
      dirtyRef.current = false;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cssW, cssH);

      const frame = getFrameForAngle(currentAngleRef.current);

      // Aspect-fit anchored flush to bottom of canvas + micro-parallax shift
      const frameAspect = frame.width / frame.height;
      let drawH = cssH;
      let drawW = drawH * frameAspect;
      if (drawW > cssW) {
        drawW = cssW;
        drawH = drawW / frameAspect;
      }
      const offsetX = (cssW - drawW) * 0.5 + p.x;
      const offsetY = cssH - drawH + Math.max(0, p.y);

      // High-definition finer square halftone pitch (~4.7px at 1440px viewport)
      const vw = window.innerWidth || 1440;
      const pitch = Math.max(3.9, Math.min(5.5, (vw / 1440) * 4.7));

      const resolveP = pre.active ? pre.resolveProgress : 1;
      const data = frame.data;
      const edges = frame.edges;
      const fw = frame.width;
      const fh = frame.height;

      if (resolveP > 0.005) {
        const cols = Math.ceil(drawW / pitch);
        const rows = Math.ceil(drawH / pitch);
        const startX = offsetX + (drawW - cols * pitch) * 0.5 + pitch * 0.5;
        const startY = offsetY + (drawH - rows * pitch) * 0.5 + pitch * 0.5;

        // Radius of 2x2 neighborhood average in source image for clean anti-aliased dot sampling
        const cellSampleW = Math.max(1, Math.floor((pitch / drawW) * fw * 0.5));
        const cellSampleH = Math.max(1, Math.floor((pitch / drawH) * fh * 0.5));

        for (let r = 0; r < rows; r++) {
          const cy = startY + r * pitch;
          const sy = Math.floor(((cy - offsetY) / drawH) * fh);
          if (sy < 0 || sy >= fh) continue;

          for (let c = 0; c < cols; c++) {
            const cx = startX + c * pitch;
            const sx = Math.floor(((cx - offsetX) / drawW) * fw);
            if (sx < 0 || sx >= fw) continue;

            const idx = (sy * fw + sx) * 4;
            const alphaPx = data[idx + 3];
            if (alphaPx < 28) continue;

            // Local peak Sobel edge strength in the cell so fine edges (glasses, eyes, collar, lapels) never vanish between grid samples
            let peakEdge = 0;
            if (edges) {
              const x0 = Math.max(0, sx - cellSampleW);
              const x1 = Math.min(fw - 1, sx + cellSampleW);
              const y0 = Math.max(0, sy - cellSampleH);
              const y1 = Math.min(fh - 1, sy + cellSampleH);
              for (let ey = y0; ey <= y1; ey++) {
                const eRow = ey * fw;
                for (let ex = x0; ex <= x1; ex++) {
                  const ev = edges[eRow + ex];
                  if (ev > peakEdge) peakEdge = ev;
                }
              }
            }

            const rawLum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
            const shapedLum =
              usePhotoModeRef.current === 'synthetic' ? rawLum : shapePhotoLuminance(rawLum);

            // Inject crisp Sobel edge darkening directly into dot density
            const edgeBoostedLum = Math.max(0, shapedLum - peakEdge * 135);
            const dot = luminanceToHalftoneDot(edgeBoostedLum, pitch);

            let dotX = cx;
            let dotY = cy;
            let dotAlpha = Math.min(1, (dot.alpha + peakEdge * 0.35) * (alphaPx / 255));
            let dotRadius = dot.radius;

            // Strong edges get slightly tighter, darker ink dots for razor-sharp contour readability
            if (peakEdge > 0.24) {
              dotRadius = Math.max(dotRadius, pitch * (0.28 + peakEdge * 0.2));
              dotAlpha = Math.max(dotAlpha, Math.min(1, 0.58 + peakEdge * 0.42));
            }

            if (resolveP < 0.999) {
              const h1 = hash2D(c, r);
              const h2 = hash2D(c + 37, r + 91);
              const threshold = h1 * 0.52;
              const localT = Math.max(0, Math.min(1, (resolveP - threshold) / (1 - threshold)));
              if (localT <= 0) continue;
              const eased = 1 - Math.pow(1 - localT, 3);
              const scatter = (1 - eased) * pitch * 10.5;
              const dirAngle = h2 * Math.PI * 2;
              dotX += Math.cos(dirAngle) * scatter;
              dotY += Math.sin(dirAngle) * scatter;
              dotAlpha *= eased;
              dotRadius *= 0.35 + 0.65 * eased;
            }

            if (dotAlpha < 0.04 || dotRadius < 0.32) continue;

            ctx.fillStyle = `rgba(10, 10, 10, ${dotAlpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(dotX, dotY, dotRadius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Color Reveal Lens (~196px diameter revealing full-resolution crisp photo underneath)
      if (hasLens) {
        if (!colorBufferRef.current) colorBufferRef.current = document.createElement('canvas');
        if (!lensBufferRef.current) lensBufferRef.current = document.createElement('canvas');
        if (!maskBufferRef.current) maskBufferRef.current = document.createElement('canvas');

        const colorBuf = colorBufferRef.current;
        if (colorBuf.width !== fw || colorBuf.height !== fh) {
          colorBuf.width = fw;
          colorBuf.height = fh;
        }
        const lensBuf = lensBufferRef.current;
        if (lensBuf.width !== cssW || lensBuf.height !== cssH) {
          lensBuf.width = cssW;
          lensBuf.height = cssH;
        }
        const maskBuf = maskBufferRef.current;
        if (maskBuf.width !== cssW || maskBuf.height !== cssH) {
          maskBuf.width = cssW;
          maskBuf.height = cssH;
        }

        const colorCtx = colorBuf.getContext('2d');
        const lensCtx = lensBuf.getContext('2d');
        const maskCtx = maskBuf.getContext('2d');

        if (colorCtx && lensCtx && maskCtx) {
          lensCtx.clearRect(0, 0, cssW, cssH);
          lensCtx.globalCompositeOperation = 'source-over';
          lensCtx.imageSmoothingEnabled = true;

          const stillImg = fullResStillRef.current;
          if (usePhotoModeRef.current === 'single-photo' && stillImg) {
            const sx = Math.round(stillImg.naturalWidth * CROP_X_START);
            const sy = Math.round(stillImg.naturalHeight * CROP_Y_START);
            const sw = Math.max(1, Math.round(stillImg.naturalWidth * CROP_X_SPAN));
            const sh = Math.max(1, Math.round(stillImg.naturalHeight * CROP_Y_SPAN));
            lensCtx.drawImage(stillImg, sx, sy, sw, sh, offsetX, offsetY, drawW, drawH);
          } else {
            const imgData = colorCtx.createImageData(fw, fh);
            imgData.data.set(data);
            colorCtx.putImageData(imgData, 0, 0);
            lensCtx.drawImage(colorBuf, offsetX, offsetY, drawW, drawH);
          }

          const lensRadius = LENS_DIAMETER_PX * Math.min(1, vw / 1100) * 0.5;
          const focusPt = activePt ?? trailRef.current[trailRef.current.length - 1];

          // Subtle dark rim vignette around active circular lens inside silhouette
          if (focusPt) {
            lensCtx.globalCompositeOperation = 'source-atop';
            const rimGrad = lensCtx.createRadialGradient(
              focusPt.x,
              focusPt.y,
              lensRadius * 0.58,
              focusPt.x,
              focusPt.y,
              lensRadius * 1.04,
            );
            rimGrad.addColorStop(0, 'rgba(0,0,0,0)');
            rimGrad.addColorStop(0.76, 'rgba(10,10,10,0.26)');
            rimGrad.addColorStop(1, 'rgba(10,10,10,0.52)');
            lensCtx.fillStyle = rimGrad;
            lensCtx.fillRect(0, 0, cssW, cssH);
          }

          maskCtx.clearRect(0, 0, cssW, cssH);

          for (const pt of trailRef.current) {
            const life = Math.max(0, 1 - (now - pt.time) / TRAIL_LIFETIME_MS);
            if (life <= 0) continue;
            const rad = lensRadius * (0.68 + 0.32 * life);
            const grad = maskCtx.createRadialGradient(pt.x, pt.y, rad * 0.34, pt.x, pt.y, rad);
            grad.addColorStop(0, `rgba(0,0,0,${Math.min(1, life * 1.1).toFixed(3)})`);
            grad.addColorStop(0.74, `rgba(0,0,0,${(life * 0.85).toFixed(3)})`);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            maskCtx.fillStyle = grad;
            maskCtx.beginPath();
            maskCtx.arc(pt.x, pt.y, rad, 0, Math.PI * 2);
            maskCtx.fill();
          }

          if (activePt) {
            const grad = maskCtx.createRadialGradient(
              activePt.x,
              activePt.y,
              lensRadius * 0.44,
              activePt.x,
              activePt.y,
              lensRadius,
            );
            grad.addColorStop(0, 'rgba(0,0,0,1)');
            grad.addColorStop(0.8, 'rgba(0,0,0,0.92)');
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            maskCtx.fillStyle = grad;
            maskCtx.beginPath();
            maskCtx.arc(activePt.x, activePt.y, lensRadius, 0, Math.PI * 2);
            maskCtx.fill();
          }

          lensCtx.globalCompositeOperation = 'destination-in';
          lensCtx.drawImage(maskBuf, 0, 0);

          ctx.drawImage(lensBuf, 0, 0);
        }
      }

      ctx.restore();
      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (usePhotoModeRef.current === 'single-photo') return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      targetAngleRef.current = normalizeAngle(targetAngleRef.current + 15);
      lastInteractionRef.current = performance.now();
      dirtyRef.current = true;
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      targetAngleRef.current = normalizeAngle(targetAngleRef.current - 15);
      lastInteractionRef.current = performance.now();
      dirtyRef.current = true;
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (preloaderRef.current.active || e.touches.length !== 1) return;
    const t = e.touches[0];
    touchStateRef.current = {
      active: true,
      startX: t.clientX,
      startY: t.clientY,
      startAngle: targetAngleRef.current,
      lockedHorizontal: false,
    };
    lastInteractionRef.current = performance.now();
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const st = touchStateRef.current;
    if (!st.active || e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = t.clientX - st.startX;
    const dy = t.clientY - st.startY;

    if (!st.lockedHorizontal) {
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) {
        st.active = false;
        return;
      }
      if (Math.abs(dx) > 8) {
        st.lockedHorizontal = true;
      }
    }

    if (st.lockedHorizontal && usePhotoModeRef.current !== 'single-photo') {
      const vw = Math.max(320, window.innerWidth);
      targetAngleRef.current = normalizeAngle(st.startAngle + (dx / vw) * 360);
      lastInteractionRef.current = performance.now();
      dirtyRef.current = true;
    }
  };

  const handleTouchEnd = () => {
    touchStateRef.current.active = false;
    touchStateRef.current.lockedHorizontal = false;
  };

  const settle = preloaderState.active ? preloaderState.heroSettleProgress : 1;
  const widthVw = 32 + (44 - 32) * settle;
  const heightPct = 60 + (90 - 60) * settle;
  const bottomPct = (1 - settle) * 20;

  return (
    <div
      ref={containerRef}
      data-testid="halftone-portrait-stage"
      className="pointer-events-none fixed left-1/2 -translate-x-1/2"
      style={{
        width: `clamp(290px, ${widthVw.toFixed(2)}vw, 660px)`,
        height: `${heightPct.toFixed(2)}%`,
        bottom: `${bottomPct.toFixed(2)}%`,
        zIndex: preloaderState.active ? 45 : 5,
        position: preloaderState.active ? 'fixed' : 'absolute',
      }}
    >
      <canvas
        ref={canvasRef}
        data-testid="halftone-portrait-canvas"
        role="img"
        aria-label={SITE_META.portraitAlt}
        tabIndex={preloaderState.active ? -1 : 0}
        onKeyDown={handleKeyDown}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="pointer-events-auto h-full w-full block cursor-crosshair focus-ring-light touch-pan-y"
      />
      <span className="sr-only">
        {SITE_META.portraitAlt}. Hover over the portrait to reveal the full-color photograph.
      </span>
    </div>
  );
};
