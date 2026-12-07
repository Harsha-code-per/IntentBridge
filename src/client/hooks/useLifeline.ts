/**
 * Drives the landing hero. Scrolling through the hero sets two CSS variables on it, `--loose`
 * (the message tags let go) and `--write` (the plan writes itself), and pulls the 3D line
 * straight. The WebGL scene loads after the page is idle, only with motion allowed and WebGL
 * present; until then, and otherwise, a static drawing of the same line stands in.
 */
import { useEffect, useRef, useState, type RefObject } from 'react';
import { LIFELINE } from '../config/ui';
import type { LifelineScene } from '../lib/lifeline-scene';

/** Refs to attach, and whether the live scene has replaced the poster. */
export interface Lifeline {
  section: RefObject<HTMLElement | null>;
  stage: RefObject<HTMLDivElement | null>;
  canvas: RefObject<HTMLCanvasElement | null>;
  live: boolean;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/** How far through the hero the reader has scrolled, 0 to 1. */
export function scrollProgress(section: HTMLElement): number {
  const { top, height } = section.getBoundingClientRect();
  return clamp01(-top / Math.max(1, height - window.innerHeight));
}

function paint(section: HTMLElement, progress: number, scene: LifelineScene | undefined): void {
  const share = LIFELINE.untangleShare;
  section.style.setProperty('--loose', clamp01(1 - progress / (share / 2)).toFixed(3));
  section.style.setProperty('--write', clamp01((progress - share) / (1 - share)).toFixed(3));
  scene?.setProgress(clamp01(progress / share));
}

function whenIdle(run: () => void): () => void {
  if ('requestIdleCallback' in window) {
    const id = window.requestIdleCallback(run);
    return () => {
      window.cancelIdleCallback(id);
    };
  }
  const id = setTimeout(run, 0);
  return () => {
    clearTimeout(id);
  };
}

/** Loads the scene on idle; `ready` receives it once it draws. Keeps the poster on any failure. */
function loadScene(canvas: HTMLCanvasElement, ready: (scene: LifelineScene) => void): () => void {
  if (typeof WebGL2RenderingContext === 'undefined') return () => undefined;
  let cancelled = false;
  const stop = whenIdle(() => {
    import('../lib/lifeline-scene')
      .then(({ createLifelineScene }) => {
        if (!cancelled) ready(createLifelineScene(canvas));
      })
      .catch(() => undefined);
  });
  return () => {
    cancelled = true;
    stop();
  };
}

function follow(stage: HTMLElement, scene: () => LifelineScene | undefined): () => void {
  const onPointer = (event: PointerEvent) => {
    const box = stage.getBoundingClientRect();
    const x = ((event.clientX - box.left) / Math.max(1, box.width)) * 2 - 1;
    const y = ((event.clientY - box.top) / Math.max(1, box.height)) * 2 - 1;
    scene()?.setPointer(x, y);
  };
  const sizes = new ResizeObserver(() => {
    scene()?.resize(stage.clientWidth, stage.clientHeight);
  });
  stage.addEventListener('pointermove', onPointer);
  sizes.observe(stage);
  return () => {
    stage.removeEventListener('pointermove', onPointer);
    sizes.disconnect();
  };
}

function watchScroll(box: HTMLElement, scene: () => LifelineScene | undefined): () => void {
  let frame = 0;
  const onScroll = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      paint(box, scrollProgress(box), scene());
    });
  };
  paint(box, scrollProgress(box), scene());
  window.addEventListener('scroll', onScroll, { passive: true });
  return () => {
    window.removeEventListener('scroll', onScroll);
    cancelAnimationFrame(frame);
  };
}

/** The hero's three elements. */
interface Parts {
  box: HTMLElement;
  area: HTMLElement;
  surface: HTMLCanvasElement;
}

/** Wires scroll, pointer and the lazily loaded scene to the hero's elements. */
function start({ box, area, surface }: Parts, onLive: () => void): () => void {
  let scene: LifelineScene | undefined;
  const current = () => scene;
  const stopLoading = loadScene(surface, (ready) => {
    scene = ready;
    scene.resize(area.clientWidth, area.clientHeight);
    paint(box, scrollProgress(box), scene);
    onLive();
  });
  const stopFollowing = follow(area, current);
  const stopScrolling = watchScroll(box, current);
  return () => {
    stopScrolling();
    stopLoading();
    stopFollowing();
    scene?.dispose();
  };
}

export function useLifeline(): Lifeline {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    const [box, area, surface] = [section.current, stage.current, canvas.current];
    if (!box || !area || !surface) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    return start({ box, area, surface }, () => {
      setLive(true);
    });
  }, []);
  return { section, stage, canvas, live };
}
