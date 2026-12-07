/**
 * The shape of the landing page's lifeline: a tangle that pulls straight into one heartbeat.
 * Pure maths (no WebGL), so the scene, the static poster and the tests share one definition.
 * `lifelinePoints(0)` is the tangle, `lifelinePoints(1)` the straight line; in between, points
 * near the top straighten first, as if the line were pulled from above.
 */
import { LIFELINE } from '../config/ui';

/** A point in scene units: x right, y up, z towards the viewer. */
export type Vec3 = readonly [number, number, number];

const TAU = Math.PI * 2;

/** A point on the flat poster, in pixels. */
type Point = readonly [number, number];

function fmt([x, y]: Point): string {
  return `${x.toFixed(1)} ${y.toFixed(1)}`;
}

/** Smooth start and stop, so the line eases into place instead of snapping. */
export function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/** Where along its length (0 at the top, 1 at the bottom) control point `i` sits. */
function along(i: number): number {
  return i / (LIFELINE.points - 1);
}

/** The tangle: a knot-like loop that still hangs from the top and reaches the bottom. */
function tangled(t: number): Vec3 {
  const a = t * TAU;
  const hold = Math.sin(Math.PI * t);
  return [
    hold * (Math.sin(3 * a) * 1.1 + Math.cos(7 * a) * 0.35),
    LIFELINE.halfHeight * (1 - 2 * t) * 0.55 + hold * Math.cos(2 * a) * 0.9,
    hold * Math.sin(4 * a) * 0.8,
  ];
}

/** A narrow bell around 0, exactly 0 beyond ±0.5, so the rest of the line stays straight. */
function pulse(u: number): number {
  return Math.abs(u) < 0.5 ? Math.cos(u * Math.PI) ** 2 : 0;
}

/** The pulled-straight line, with one heartbeat (a sideways spike) in the upper third, clear of the plan card. */
function straight(t: number): Vec3 {
  // One ECG-like beat: a tall spike to one side, then a smaller dip back past the line.
  const beat = (t - LIFELINE.beatAt) / LIFELINE.beatWidth;
  const spike = pulse(beat + 0.2) - 0.55 * pulse(beat - 0.2);
  return [spike * LIFELINE.beatHeight, LIFELINE.halfHeight * (1 - 2 * t), 0];
}

/** The control points of the line at `progress` (0 tangled, 1 straight). */
export function lifelinePoints(progress: number): Vec3[] {
  const p = clamp01(progress);
  return Array.from({ length: LIFELINE.points }, (_, i) => {
    const t = along(i);
    const local = easeInOut(clamp01(p * (1 + LIFELINE.stagger) - t * LIFELINE.stagger));
    const from = tangled(t);
    const to = straight(t);
    return [
      from[0] + (to[0] - from[0]) * local,
      from[1] + (to[1] - from[1]) * local,
      from[2] + (to[2] - from[2]) * local,
    ];
  });
}

/**
 * The same line drawn flat for the static poster: a smooth SVG path in a `size` × `size` box.
 * Each span is the Bézier form of the Catmull-Rom curve the 3D scene uses, so both look alike.
 */
export function lifelineSvgPath(progress: number, size: number): string {
  const scale = size / (LIFELINE.halfHeight * 2 + 1);
  const px = lifelinePoints(progress).map(([x, y]): Point => [
    size / 2 + x * scale,
    size / 2 - y * scale,
  ]);
  const at = (i: number): Point => px[Math.min(px.length - 1, Math.max(0, i))] ?? [0, 0];
  const spans = px.slice(1).map((_, i) => {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1: Point = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Point = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    return ` C${fmt(c1)} ${fmt(c2)} ${fmt(p2)}`;
  });
  return `M${fmt(at(0))}${spans.join('')}`;
}
