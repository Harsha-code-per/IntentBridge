/**
 * The landing page's WebGL lifeline: one glossy tube that follows `lifelinePoints`. Loaded on
 * demand (dynamic import) after the page is usable, and only where motion is welcome. It draws a
 * frame only when the scroll target or the pointer moved, so an idle page costs nothing.
 */
import {
  CatmullRomCurve3,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  Scene,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from 'three';
import { LIFELINE } from '../config/ui';
import { lifelinePoints } from './lifeline-path';

/** What the page can tell the scene. */
export interface LifelineScene {
  /** 0 = tangled, 1 = straight. */
  setProgress: (progress: number) => void;
  /** Pointer position over the stage, each axis -1 to 1. */
  setPointer: (x: number, y: number) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
}

const TILT = 0.18;
const SETTLED = 0.0004;

function tubeAt(progress: number): TubeGeometry {
  const curve = new CatmullRomCurve3(
    lifelinePoints(progress).map(([x, y, z]) => new Vector3(x, y, z)),
  );
  return new TubeGeometry(curve, LIFELINE.tubeSegments, LIFELINE.tubeRadius, LIFELINE.tubeSides);
}

function lights(scene: Scene): void {
  scene.add(new HemisphereLight(0xffffff, 0xffb4a8, 1.4));
  const key = new DirectionalLight(0xffffff, 2.4);
  key.position.set(3, 4, 6);
  const rim = new DirectionalLight(0xffd9d3, 1.1);
  rim.position.set(-4, -2, 3);
  scene.add(key, rim);
}

interface Parts {
  renderer: WebGLRenderer;
  scene: Scene;
  camera: PerspectiveCamera;
  tube: Mesh<TubeGeometry, MeshPhysicalMaterial>;
}

function build(canvas: HTMLCanvasElement): Parts {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, LIFELINE.maxPixelRatio));
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0, 11);
  lights(scene);
  const material = new MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.25,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
  });
  const tube = new Mesh(tubeAt(0), material);
  scene.add(tube);
  return { renderer, scene, camera, tube };
}

/** Where the scene should be, and where it is drawn now; frames ease one towards the other. */
interface Motion {
  target: { progress: number; x: number; y: number };
  shown: { progress: number; x: number; y: number };
}

function ease(from: number, to: number): number {
  return from + (to - from) * LIFELINE.follow;
}

/** Draws one frame; true while the drawing is still catching up with the target. */
function drawFrame({ renderer, scene, camera, tube }: Parts, { target, shown }: Motion): boolean {
  const next = shown.progress < 0 ? target.progress : ease(shown.progress, target.progress);
  if (Math.abs(next - shown.progress) > SETTLED) {
    tube.geometry.dispose();
    tube.geometry = tubeAt(next);
  }
  shown.progress = next;
  shown.x = ease(shown.x, target.x);
  shown.y = ease(shown.y, target.y);
  tube.rotation.set(shown.y * TILT, shown.x * TILT * 2, 0);
  renderer.render(scene, camera);
  return (['progress', 'x', 'y'] as const).some(
    (key) => Math.abs(target[key] - shown[key]) > SETTLED,
  );
}

function fit({ renderer, camera }: Parts, width: number, height: number): void {
  renderer.setSize(width, height, false);
  camera.aspect = width / Math.max(1, height);
  camera.updateProjectionMatrix();
}

function release({ renderer, tube }: Parts): void {
  tube.geometry.dispose();
  tube.material.dispose();
  renderer.dispose();
}

/** Runs frames only while the drawing catches up; `wake` starts one after any change. */
function frameLoop(parts: Parts, motion: Motion): { wake: () => void; stop: () => void } {
  let frame = 0;
  const run = (): void => {
    frame = drawFrame(parts, motion) ? requestAnimationFrame(run) : 0;
  };
  return {
    wake() {
      if (frame === 0) frame = requestAnimationFrame(run);
    },
    stop() {
      cancelAnimationFrame(frame);
    },
  };
}

/** Builds the scene on `canvas`. Throws if WebGL is unavailable; the caller keeps the poster. */
export function createLifelineScene(canvas: HTMLCanvasElement): LifelineScene {
  const parts = build(canvas);
  // shown.progress starts below 0 so the first frame jumps straight to the target.
  const motion: Motion = {
    target: { progress: 0, x: 0, y: 0 },
    shown: { progress: -1, x: 0, y: 0 },
  };
  const { wake, stop } = frameLoop(parts, motion);
  return {
    setProgress(progress) {
      motion.target.progress = progress;
      wake();
    },
    setPointer(x, y) {
      motion.target.x = x;
      motion.target.y = y;
      wake();
    },
    resize(width, height) {
      fit(parts, width, height);
      wake();
    },
    dispose() {
      stop();
      release(parts);
    },
  };
}
