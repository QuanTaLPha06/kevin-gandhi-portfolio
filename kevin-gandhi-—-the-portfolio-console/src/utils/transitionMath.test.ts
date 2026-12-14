import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp01,
  computeSectionEntranceState,
  computeZoomPortalState,
  resolveActiveSectionId,
} from './transitionMath';

test('clamp01 bounds out-of-range and NaN inputs safely', () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(0.42), 0.42);
  assert.equal(clamp01(1.9), 1);
  assert.equal(clamp01(Number.NaN), 0);
});

test('zoom-through portal expands scale monotonically toward camera across scroll', () => {
  const start = computeZoomPortalState(0, 'zoom-through');
  const mid = computeZoomPortalState(0.5, 'zoom-through');
  const end = computeZoomPortalState(1, 'zoom-through');

  assert.ok(start.scale < mid.scale && mid.scale < end.scale);
  assert.ok(start.ringScales[0] < mid.ringScales[0] && mid.ringScales[0] < end.ringScales[0]);
  assert.equal(mid.irisInsetXPct, 0);
  assert.equal(mid.irisInsetYPct, 0);
});

test('iris-portal opens fully at scroll midpoint and preserves readable opacity floor', () => {
  const edge = computeZoomPortalState(0, 'iris-portal');
  const center = computeZoomPortalState(0.5, 'iris-portal');

  assert.ok(edge.irisInsetXPct > 0 && edge.irisInsetYPct > 0);
  assert.equal(center.irisInsetXPct, 0);
  assert.equal(center.irisInsetYPct, 0);
  assert.ok(center.scale > edge.scale);
  assert.ok(edge.contentOpacity >= 0.7);
});

test('warp-tunnel accelerates concentric rings outward while staying finite', () => {
  const early = computeZoomPortalState(0.15, 'warp-tunnel');
  const late = computeZoomPortalState(0.85, 'warp-tunnel');

  assert.ok(late.ringScales[0] > early.ringScales[0]);
  assert.ok(late.ringScales[2] > late.ringScales[1] && late.ringScales[1] > late.ringScales[0]);
  assert.ok(late.scale > early.scale);
});

test('section entrance settles cleanly to identity transform at progress 1', () => {
  const entering = computeSectionEntranceState(0);
  const settled = computeSectionEntranceState(1);

  assert.ok(entering.scale >= 0.94 && entering.opacity >= 0.88);
  assert.equal(settled.scale, 1);
  assert.equal(settled.yOffsetPx, 0);
  assert.equal(settled.rotateXDeg, 0);
  assert.equal(settled.radiusPx, 0);
  assert.equal(settled.opacity, 1);
});

test('resolveActiveSectionId highlights whichever section spans the viewport focal line', () => {
  const samples = [
    { id: 'console', top: -700, bottom: 120 },
    { id: 'projects', top: 140, bottom: 1100 },
    { id: 'about', top: 1200, bottom: 2000 },
  ];
  assert.equal(resolveActiveSectionId(samples, 900), 'projects');
  assert.equal(resolveActiveSectionId([], 900), null);
});
