import { describe, expect, it } from 'vitest';
import { LIFELINE } from '../../../src/client/config/ui';
import { easeInOut, lifelinePoints, lifelineSvgPath } from '../../../src/client/lib/lifeline-path';

const straightAway = (x: number) => Math.abs(x) < 1e-9;

describe('lifeline path', () => {
  it('eases from 0 to 1 symmetrically', () => {
    expect(easeInOut(0)).toBe(0);
    expect(easeInOut(1)).toBe(1);
    expect(easeInOut(0.5)).toBeCloseTo(0.5);
    expect(easeInOut(0.25)).toBeCloseTo(1 - easeInOut(0.75));
  });

  it('is tangled at 0: the line wanders sideways and in depth', () => {
    const points = lifelinePoints(0);
    expect(points).toHaveLength(LIFELINE.points);
    expect(points.some(([x]) => Math.abs(x) > 0.5)).toBe(true);
    expect(points.some(([, , z]) => Math.abs(z) > 0.3)).toBe(true);
  });

  it('is straight at 1: flat, top to bottom, with one heartbeat', () => {
    const points = lifelinePoints(1);
    expect(points.every(([, , z]) => straightAway(z))).toBe(true);
    expect(points[0]?.[1]).toBeCloseTo(LIFELINE.halfHeight);
    expect(points.at(-1)?.[1]).toBeCloseTo(-LIFELINE.halfHeight);
    const ys = points.map(([, y]) => y);
    expect(ys).toEqual([...ys].sort((a, b) => b - a));
    const beat = points.filter(([x]) => !straightAway(x));
    expect(beat.length).toBeGreaterThan(0);
    expect(beat.every(([x]) => Math.abs(x) <= LIFELINE.beatHeight)).toBe(true);
  });

  it('straightens from the top first, and clamps progress outside 0 to 1', () => {
    const half = lifelinePoints(0.5);
    const straight = lifelinePoints(1);
    const gap = (i: number) => Math.abs((half[i]?.[2] ?? 0) - (straight[i]?.[2] ?? 0));
    const top = gap(2);
    const bottom = gap(LIFELINE.points - 4);
    expect(top).toBeLessThan(bottom + 1e-9);
    expect(lifelinePoints(-1)).toEqual(lifelinePoints(0));
    expect(lifelinePoints(2)).toEqual(straight);
  });

  it('draws the same line as a smooth SVG path for the poster', () => {
    const d = lifelineSvgPath(0, 600);
    expect(d.startsWith('M')).toBe(true);
    expect(d.match(/ C/g)).toHaveLength(LIFELINE.points - 1);
    expect(d).not.toContain('NaN');
  });
});
