/**
 * Procedural 3D Sculpted Bust Synthesizer (Fallback when Kevin's 72 WebP
 * turntable frames are not yet supplied in public/portrait/).
 *
 * Uses analytical 3D ellipsoid/capsule ray-intersection with a compact Z-buffer
 * to produce crisp, studio-lit 360-degree portrait frames (head, hair volume,
 * sculpted facial features, rectangular eyeglasses, neck, and structured hoodie)
 * with rich color for the Color Reveal Lens and high-contrast luminance for the
 * halftone dot-matrix shader.
 */

export interface SynthesizedFrame {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

interface EllipsoidPrimitive {
  cx: number;
  cy: number;
  cz: number;
  rx: number;
  ry: number;
  rz: number;
  color: [number, number, number];
  spec: number;
  roughness: number;
  /** Optional subtle surface sheen or ambient boost */
  ambient?: number;
  /** Optional carve-out / matte dark multiplier */
  matte?: boolean;
}

const FRAME_W = 160;
const FRAME_H = 214;

const SKIN: [number, number, number] = [212, 164, 134];
const SKIN_SHADOW: [number, number, number] = [184, 136, 108];
const HAIR: [number, number, number] = [22, 20, 22];
const HAIR_HI: [number, number, number] = [36, 33, 36];
const GLASSES_FRAME: [number, number, number] = [18, 18, 22];
const GLASSES_LENS: [number, number, number] = [226, 236, 246];
const HOODIE: [number, number, number] = [28, 29, 34];
const HOODIE_COLLAR: [number, number, number] = [36, 37, 43];
const HOODIE_DRAWSTRING: [number, number, number] = [218, 218, 222];
const TEE_UNDER: [number, number, number] = [235, 235, 238];

/**
 * 3D bust primitives in normalized studio coordinates:
 * x: left(-) to right(+), y: bottom(-1) to top(+1), z: back(-) to front(+)
 */
const BUST_PRIMITIVES: EllipsoidPrimitive[] = [
  // ---- HOODIE TORSO & SHOULDERS ----
  { cx: 0, cy: -0.78, cz: -0.02, rx: 0.66, ry: 0.56, rz: 0.38, color: HOODIE, spec: 0.08, roughness: 10 },
  { cx: -0.44, cy: -0.66, cz: -0.02, rx: 0.28, ry: 0.34, rz: 0.26, color: HOODIE, spec: 0.08, roughness: 10 },
  { cx: 0.44, cy: -0.66, cz: -0.02, rx: 0.28, ry: 0.34, rz: 0.26, color: HOODIE, spec: 0.08, roughness: 10 },
  // Chest forward contour
  { cx: 0, cy: -0.68, cz: 0.14, rx: 0.44, ry: 0.36, rz: 0.24, color: HOODIE, spec: 0.07, roughness: 8 },
  // Structured hoodie hood resting behind neck & shoulders
  { cx: 0, cy: -0.22, cz: -0.22, rx: 0.34, ry: 0.22, rz: 0.26, color: HOODIE_COLLAR, spec: 0.1, roughness: 12 },
  { cx: -0.24, cy: -0.27, cz: -0.08, rx: 0.17, ry: 0.17, rz: 0.2, color: HOODIE_COLLAR, spec: 0.1, roughness: 12 },
  { cx: 0.24, cy: -0.27, cz: -0.08, rx: 0.17, ry: 0.17, rz: 0.2, color: HOODIE_COLLAR, spec: 0.1, roughness: 12 },
  { cx: -0.18, cy: -0.35, cz: 0.12, rx: 0.16, ry: 0.12, rz: 0.15, color: HOODIE_COLLAR, spec: 0.08, roughness: 10 },
  { cx: 0.18, cy: -0.35, cz: 0.12, rx: 0.16, ry: 0.12, rz: 0.15, color: HOODIE_COLLAR, spec: 0.08, roughness: 10 },
  // Clean crew-neck inner tee peek + minimalist drawstrings
  { cx: 0, cy: -0.37, cz: 0.16, rx: 0.13, ry: 0.09, rz: 0.12, color: TEE_UNDER, spec: 0.12, roughness: 14, ambient: 0.38 },
  { cx: -0.11, cy: -0.56, cz: 0.33, rx: 0.015, ry: 0.15, rz: 0.015, color: HOODIE_DRAWSTRING, spec: 0.2, roughness: 18, ambient: 0.35 },
  { cx: 0.11, cy: -0.56, cz: 0.33, rx: 0.015, ry: 0.15, rz: 0.015, color: HOODIE_DRAWSTRING, spec: 0.2, roughness: 18, ambient: 0.35 },

  // ---- NECK ----
  { cx: 0, cy: -0.14, cz: 0.01, rx: 0.145, ry: 0.24, rz: 0.155, color: SKIN_SHADOW, spec: 0.12, roughness: 18 },

  // ---- CRANIUM & JAWLINE ----
  { cx: 0, cy: 0.34, cz: 0.01, rx: 0.275, ry: 0.33, rz: 0.305, color: SKIN, spec: 0.16, roughness: 20, ambient: 0.32 },
  // Jaw & chin taper
  { cx: 0, cy: 0.11, cz: 0.085, rx: 0.195, ry: 0.19, rz: 0.225, color: SKIN, spec: 0.15, roughness: 20, ambient: 0.3 },
  { cx: 0, cy: 0.015, cz: 0.19, rx: 0.085, ry: 0.075, rz: 0.095, color: SKIN, spec: 0.18, roughness: 22, ambient: 0.32 },
  // Cheekbones
  { cx: -0.13, cy: 0.2, cz: 0.18, rx: 0.11, ry: 0.1, rz: 0.11, color: SKIN, spec: 0.2, roughness: 22, ambient: 0.34 },
  { cx: 0.13, cy: 0.2, cz: 0.18, rx: 0.11, ry: 0.1, rz: 0.11, color: SKIN, spec: 0.2, roughness: 22, ambient: 0.34 },
  // Brow ridge
  { cx: 0, cy: 0.38, cz: 0.225, rx: 0.19, ry: 0.06, rz: 0.095, color: SKIN, spec: 0.2, roughness: 24, ambient: 0.32 },
  // Nose bridge & tip
  { cx: 0, cy: 0.255, cz: 0.295, rx: 0.036, ry: 0.085, rz: 0.06, color: SKIN, spec: 0.25, roughness: 26, ambient: 0.35 },
  { cx: 0, cy: 0.195, cz: 0.325, rx: 0.044, ry: 0.038, rz: 0.048, color: SKIN, spec: 0.25, roughness: 26, ambient: 0.35 },
  // Subtle lips
  { cx: 0, cy: 0.1, cz: 0.28, rx: 0.072, ry: 0.022, rz: 0.035, color: [164, 110, 96], spec: 0.16, roughness: 20, ambient: 0.26 },
  // Ears
  { cx: -0.275, cy: 0.24, cz: -0.02, rx: 0.042, ry: 0.095, rz: 0.058, color: SKIN_SHADOW, spec: 0.14, roughness: 18, ambient: 0.28 },
  { cx: 0.275, cy: 0.24, cz: -0.02, rx: 0.042, ry: 0.095, rz: 0.058, color: SKIN_SHADOW, spec: 0.14, roughness: 18, ambient: 0.28 },

  // ---- EYEBROWS & EYES (subtle dark accents behind glasses) ----
  { cx: -0.1, cy: 0.365, cz: 0.282, rx: 0.068, ry: 0.017, rz: 0.022, color: HAIR, spec: 0.05, roughness: 8 },
  { cx: 0.1, cy: 0.365, cz: 0.282, rx: 0.068, ry: 0.017, rz: 0.022, color: HAIR, spec: 0.05, roughness: 8 },
  { cx: -0.098, cy: 0.305, cz: 0.282, rx: 0.026, ry: 0.019, rz: 0.02, color: [28, 22, 20], spec: 0.45, roughness: 36 },
  { cx: 0.098, cy: 0.305, cz: 0.282, rx: 0.026, ry: 0.019, rz: 0.02, color: [28, 22, 20], spec: 0.45, roughness: 36 },

  // ---- SIGNATURE RECTANGULAR EYEGLASSES ----
  // Left & right bright tinted lenses (keep facial clarity crisp)
  { cx: -0.105, cy: 0.3, cz: 0.315, rx: 0.082, ry: 0.052, rz: 0.016, color: GLASSES_LENS, spec: 0.72, roughness: 42, ambient: 0.55 },
  { cx: 0.105, cy: 0.3, cz: 0.315, rx: 0.082, ry: 0.052, rz: 0.016, color: GLASSES_LENS, spec: 0.72, roughness: 42, ambient: 0.55 },
  // Top rims (bold editorial browline frames)
  { cx: -0.105, cy: 0.352, cz: 0.324, rx: 0.094, ry: 0.017, rz: 0.022, color: GLASSES_FRAME, spec: 0.38, roughness: 28 },
  { cx: 0.105, cy: 0.352, cz: 0.324, rx: 0.094, ry: 0.017, rz: 0.022, color: GLASSES_FRAME, spec: 0.38, roughness: 28 },
  // Bottom rims
  { cx: -0.105, cy: 0.248, cz: 0.322, rx: 0.09, ry: 0.013, rz: 0.02, color: GLASSES_FRAME, spec: 0.32, roughness: 26 },
  { cx: 0.105, cy: 0.248, cz: 0.322, rx: 0.09, ry: 0.013, rz: 0.02, color: GLASSES_FRAME, spec: 0.32, roughness: 26 },
  // Outer side rims
  { cx: -0.194, cy: 0.3, cz: 0.315, rx: 0.015, ry: 0.058, rz: 0.022, color: GLASSES_FRAME, spec: 0.35, roughness: 28 },
  { cx: 0.194, cy: 0.3, cz: 0.315, rx: 0.015, ry: 0.058, rz: 0.022, color: GLASSES_FRAME, spec: 0.35, roughness: 28 },
  // Inner rims & nose bridge
  { cx: -0.02, cy: 0.3, cz: 0.322, rx: 0.013, ry: 0.052, rz: 0.02, color: GLASSES_FRAME, spec: 0.35, roughness: 28 },
  { cx: 0.02, cy: 0.3, cz: 0.322, rx: 0.013, ry: 0.052, rz: 0.02, color: GLASSES_FRAME, spec: 0.35, roughness: 28 },
  { cx: 0, cy: 0.33, cz: 0.328, rx: 0.032, ry: 0.014, rz: 0.02, color: GLASSES_FRAME, spec: 0.38, roughness: 28 },
  // Side temples reaching back to ears (great profile detail during 360° turn!)
  { cx: -0.235, cy: 0.322, cz: 0.15, rx: 0.018, ry: 0.016, rz: 0.18, color: GLASSES_FRAME, spec: 0.35, roughness: 28 },
  { cx: 0.235, cy: 0.322, cz: 0.15, rx: 0.018, ry: 0.016, rz: 0.18, color: GLASSES_FRAME, spec: 0.35, roughness: 28 },

  // ---- SCULPTED MODERN HAIR VOLUME ----
  // Main crown & back volume
  { cx: 0, cy: 0.52, cz: -0.03, rx: 0.305, ry: 0.23, rz: 0.33, color: HAIR, spec: 0.14, roughness: 16 },
  { cx: 0, cy: 0.36, cz: -0.15, rx: 0.29, ry: 0.27, rz: 0.22, color: HAIR, spec: 0.1, roughness: 12 },
  // Back taper down nape
  { cx: 0, cy: 0.14, cz: -0.19, rx: 0.22, ry: 0.18, rz: 0.15, color: HAIR, spec: 0.08, roughness: 10 },
  // Textured front sweep / wave
  { cx: -0.08, cy: 0.58, cz: 0.13, rx: 0.21, ry: 0.12, rz: 0.19, color: HAIR_HI, spec: 0.18, roughness: 18 },
  { cx: 0.1, cy: 0.56, cz: 0.15, rx: 0.19, ry: 0.115, rz: 0.17, color: HAIR, spec: 0.16, roughness: 18 },
  { cx: 0.0, cy: 0.51, cz: 0.22, rx: 0.22, ry: 0.085, rz: 0.12, color: HAIR, spec: 0.14, roughness: 16 },
  // Left & right temple locks
  { cx: -0.255, cy: 0.42, cz: 0.04, rx: 0.085, ry: 0.15, rz: 0.16, color: HAIR, spec: 0.12, roughness: 14 },
  { cx: 0.255, cy: 0.42, cz: 0.04, rx: 0.085, ry: 0.15, rz: 0.16, color: HAIR, spec: 0.12, roughness: 14 },
];

const frameCache = new Map<number, SynthesizedFrame>();

/**
 * Renders (and caches) a studio-lit 3D bust frame at discrete index 0..71.
 */
export function getSynthesizedBustFrame(frameIndex: number, frameCount = 72): SynthesizedFrame {
  const idx = ((frameIndex % frameCount) + frameCount) % frameCount;
  const cached = frameCache.get(idx);
  if (cached) return cached;

  const angleRad = (idx / frameCount) * Math.PI * 2;
  const cosA = Math.cos(angleRad);
  const sinA = Math.sin(angleRad);

  const data = new Uint8ClampedArray(FRAME_W * FRAME_H * 4);
  const zBuffer = new Float32Array(FRAME_W * FRAME_H);
  zBuffer.fill(-1e9);

  // Studio 3-point lighting in camera space (key right-front-top, cool rim left-back)
  const keyX = 0.52;
  const keyY = 0.56;
  const keyZ = 0.645;
  const rimX = -0.68;
  const rimY = 0.36;
  const rimZ = -0.64;

  // Map normalized world space x in [-0.66, 0.66], y in [-0.94, 0.80] -> canvas
  // Frames head near top (~11% below viewport top) and shoulders flush with bottom edge
  const scaleX = FRAME_W / 1.32;
  const scaleY = FRAME_H / 1.74;
  const centerX = FRAME_W * 0.5;
  const centerY = FRAME_H * 0.485;

  for (let pIdx = 0; pIdx < BUST_PRIMITIVES.length; pIdx++) {
    const p = BUST_PRIMITIVES[pIdx];

    // Rotate primitive center by yaw angle around Y axis
    const rcx = p.cx * cosA + p.cz * sinA;
    const rcy = p.cy;
    const rcz = -p.cx * sinA + p.cz * cosA;

    // Conservative 2D screen bounding box for fast evaluation
    const maxR = Math.max(p.rx, p.rz);
    const minPx = Math.max(0, Math.floor(centerX + (rcx - maxR) * scaleX) - 1);
    const maxPx = Math.min(FRAME_W - 1, Math.ceil(centerX + (rcx + maxR) * scaleX) + 1);
    const minPy = Math.max(0, Math.floor(centerY - (rcy + p.ry) * scaleY) - 1);
    const maxPy = Math.min(FRAME_H - 1, Math.ceil(centerY - (rcy - p.ry) * scaleY) + 1);

    const invRx2 = 1 / (p.rx * p.rx);
    const invRy2 = 1 / (p.ry * p.ry);
    const invRz2 = 1 / (p.rz * p.rz);

    // Precompute quadratic ray-ellipsoid coefficients for rotated local axes.
    // Ray in camera space: (wx, wy, wz) -> shifted relative to center: dx = wx - rcx, dy = wy - rcy, dz = wz - rcz.
    // Transform shifted point back to object local space via inverse yaw (-angle):
    // lx =  dx * cosA - dz * sinA
    // ly =  dy
    // lz =  dx * sinA + dz * cosA
    // Equation: (lx/rx)^2 + (ly/ry)^2 + (lz/rz)^2 = 1 -> A*dz^2 + 2*B*dz + C = 0
    const A = sinA * sinA * invRx2 + cosA * cosA * invRz2;
    const invA = 1 / A;
    const crossCoeff = sinA * cosA * (invRz2 - invRx2);
    const dxCoeff = cosA * cosA * invRx2 + sinA * sinA * invRz2;

    const ambient = p.ambient ?? 0.22;

    for (let py = minPy; py <= maxPy; py++) {
      const wy = (centerY - py) / scaleY;
      const dy = wy - rcy;
      const dyTerm = dy * dy * invRy2;
      if (dyTerm > 1) continue;

      const rowOffset = py * FRAME_W;

      for (let px = minPx; px <= maxPx; px++) {
        const wx = (px - centerX) / scaleX;
        const dx = wx - rcx;

        const B = dx * crossCoeff;
        const C = dx * dx * dxCoeff + dyTerm - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;

        const dz = (-B + Math.sqrt(disc)) * invA;
        const hitZ = rcz + dz;

        const bufIdx = rowOffset + px;
        if (hitZ <= zBuffer[bufIdx]) continue;
        zBuffer[bufIdx] = hitZ;

        // Compute local hit point & surface normal
        const lx = dx * cosA - dz * sinA;
        const ly = dy;
        const lz = dx * sinA + dz * cosA;

        const lnx = lx * invRx2;
        const lny = ly * invRy2;
        const lnz = lz * invRz2;

        // Rotate normal back into camera space
        let nx = lnx * cosA + lnz * sinA;
        let ny = lny;
        let nz = -lnx * sinA + lnz * cosA;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        nx /= nLen;
        ny /= nLen;
        nz /= nLen;

        // Diffuse key light + subtle soft fill + crisp back-rim highlight
        const ndl = Math.max(0, nx * keyX + ny * keyY + nz * keyZ);
        const fill = Math.max(0, -nx * 0.4 + ny * 0.2 + nz * 0.85) * 0.28;
        const rimBase = Math.max(0, 1 - Math.max(0, nz));
        const rimDot = Math.max(0, nx * rimX + ny * rimY + nz * rimZ + 0.35);
        const rim = Math.pow(rimBase, 2.2) * rimDot * 0.42;

        // Specular half-vector (view = (0,0,1))
        const hx = keyX;
        const hy = keyY;
        const hz = keyZ + 1;
        const hLen = Math.hypot(hx, hy, hz);
        const ndh = Math.max(0, (nx * hx + ny * hy + nz * hz) / hLen);
        const spec = Math.pow(ndh, p.roughness) * p.spec;

        const shade = ambient + ndl * 0.78 + fill;
        const r = Math.min(255, Math.round(p.color[0] * shade + (spec + rim) * 235));
        const g = Math.min(255, Math.round(p.color[1] * shade + (spec + rim) * 232));
        const b = Math.min(255, Math.round(p.color[2] * shade + (spec + rim) * 228));

        const outIdx = bufIdx * 4;
        data[outIdx] = r;
        data[outIdx + 1] = g;
        data[outIdx + 2] = b;
        data[outIdx + 3] = 255;
      }
    }
  }

  const frame: SynthesizedFrame = { width: FRAME_W, height: FRAME_H, data };
  frameCache.set(idx, frame);
  return frame;
}
