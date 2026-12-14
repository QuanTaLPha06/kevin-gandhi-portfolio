import test from 'node:test';
import assert from 'node:assert/strict';
import {
  angleToFrameIndex,
  computeKeycapPercentageBox,
  computeSobelEdgeMap,
  formatPortraitFrameUrl,
  getProgressiveFrameLoadOrder,
  lerpAngle,
  luminanceToHalftoneDot,
  normalizeAngle,
  pointerXToTurntableAngle,
} from './consoleMath';
import { CONSOLE_KEYS } from '../data/portfolio';

test('all 11 keycaps compute strictly inside 0..100% reference space', () => {
  assert.equal(CONSOLE_KEYS.length, 11);
  for (const key of CONSOLE_KEYS) {
    const box = computeKeycapPercentageBox(key.cx, key.cy, key.w, key.h);
    assert.ok(box.leftPct > 10 && box.leftPct + box.widthPct < 95, `${key.id} X out of bounds`);
    assert.ok(box.topPct > 40 && box.topPct + box.heightPct < 90, `${key.id} Y out of bounds`);
  }
});

test('P keycap percentage coordinates match exact formula on 1536x1024', () => {
  const box = computeKeycapPercentageBox(379, 590, 156, 130);
  assert.ok(Math.abs(box.leftPct - ((379 - 78) / 1536) * 100) < 1e-6);
  assert.ok(Math.abs(box.topPct - ((590 - 65) / 1024) * 100) < 1e-6);
  assert.ok(Math.abs(box.widthPct - (156 / 1536) * 100) < 1e-6);
  assert.ok(Math.abs(box.heightPct - (130 / 1024) * 100) < 1e-6);
});

test('turntable angle normalization, shortest-arc lerp, and pointer mapping', () => {
  assert.equal(normalizeAngle(-10), 350);
  assert.equal(normalizeAngle(725), 5);
  // Center pointer faces front (0 deg)
  assert.equal(pointerXToTurntableAngle(720, 1440), 0);
  // Shortest arc across 355 -> 5 moves forward, not backwards
  const stepped = lerpAngle(355, 5, 0.5);
  assert.equal(stepped, 0);
  assert.equal(angleToFrameIndex(0), 0);
  assert.equal(angleToFrameIndex(180), 36);
  assert.equal(angleToFrameIndex(359.9), 0);
});

test('progressive portrait loader prioritizes frame-000 and every 6th frame first', () => {
  const order = getProgressiveFrameLoadOrder(72);
  assert.equal(order.length, 72);
  assert.deepEqual(order.slice(0, 12), [0, 6, 12, 18, 24, 30, 36, 42, 48, 54, 60, 66]);
  assert.equal(new Set(order).size, 72);
  assert.equal(formatPortraitFrameUrl(0), '/portrait/frame-000.webp');
  assert.equal(formatPortraitFrameUrl(71), '/portrait/frame-071.webp');
});

test('halftone dot mapping scales darkness monotonically up to ~6.5px diameter at 7px pitch', () => {
  const deepShadow = luminanceToHalftoneDot(0, 7);
  const midtone = luminanceToHalftoneDot(128, 7);
  const highlight = luminanceToHalftoneDot(255, 7);

  assert.ok(Math.abs(deepShadow.radius * 2 - 6.5) < 0.05);
  assert.ok(deepShadow.radius > midtone.radius && midtone.radius > highlight.radius);
  assert.ok(deepShadow.alpha > highlight.alpha);
});

test('Sobel edge map flags sharp dark-to-light boundaries and keeps flat/transparent regions near zero', () => {
  const w = 6;
  const h = 6;
  const rgba = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      const v = x < 3 ? 15 : 240;
      rgba[o] = v;
      rgba[o + 1] = v;
      rgba[o + 2] = v;
      rgba[o + 3] = 255;
    }
  }
  const edges = computeSobelEdgeMap(rgba, w, h);
  const flatEdge = edges[2 * w + 1];
  const boundaryEdge = edges[2 * w + 2];
  assert.ok(flatEdge < 0.05, `expected flat interior near 0, got ${flatEdge}`);
  assert.ok(boundaryEdge > 0.7, `expected sharp vertical edge > 0.7, got ${boundaryEdge}`);
});
