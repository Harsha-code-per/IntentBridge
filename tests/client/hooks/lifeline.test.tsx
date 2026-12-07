// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, waitFor } from '@testing-library/react';
import type { ReactElement } from 'react';
import { scrollProgress, useLifeline } from '../../../src/client/hooks/useLifeline';
import { installBrowserFakes } from '../browser-fakes';

const scene = vi.hoisted(() => ({
  setProgress: vi.fn(),
  setPointer: vi.fn(),
  resize: vi.fn(),
  dispose: vi.fn(),
}));
const create = vi.hoisted(() => vi.fn());
vi.mock('../../../src/client/lib/lifeline-scene', () => ({ createLifelineScene: create }));

function Harness(): ReactElement {
  const { section, stage, canvas, live } = useLifeline();
  return (
    <section ref={section} data-testid="hero" data-live={String(live)}>
      <div ref={stage} data-testid="stage">
        <canvas ref={canvas} />
      </div>
    </section>
  );
}

/** Puts the hero `scrolled` pixels above the top of a 1000px-tall window. */
function scrollHeroBy(scrolled: number): void {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    top: -scrolled,
    height: 3000,
    left: 0,
    width: 800,
  } as DOMRect);
}

beforeEach(() => {
  installBrowserFakes();
  vi.stubGlobal('innerHeight', 1000);
  vi.stubGlobal('WebGL2RenderingContext', vi.fn());
  vi.stubGlobal('requestAnimationFrame', (run: () => void) => {
    run();
    return 1;
  });
  Object.values(scene).forEach((fn) => fn.mockClear());
  create.mockReset().mockReturnValue(scene);
});

afterEach(cleanup);

describe('lifeline hero', () => {
  it('measures scroll through the hero from 0 to 1', () => {
    const hero = document.createElement('section');
    scrollHeroBy(-50);
    expect(scrollProgress(hero)).toBe(0);
    scrollHeroBy(1000);
    expect(scrollProgress(hero)).toBe(0.5);
    scrollHeroBy(5000);
    expect(scrollProgress(hero)).toBe(1);
  });

  it('loads the scene when idle, then follows scroll and pointer, and cleans up', async () => {
    scrollHeroBy(0);
    const { getByTestId, unmount } = render(<Harness />);
    const hero = getByTestId('hero');
    expect(hero.style.getPropertyValue('--loose')).toBe('1.000');
    expect(hero.style.getPropertyValue('--write')).toBe('0.000');
    await waitFor(() => {
      expect(hero.dataset.live).toBe('true');
    });
    expect(scene.resize).toHaveBeenCalled();

    scrollHeroBy(2000);
    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    expect(hero.style.getPropertyValue('--write')).toBe('1.000');
    expect(scene.setProgress).toHaveBeenLastCalledWith(1);

    scrollHeroBy(0);
    getByTestId('stage').dispatchEvent(
      Object.assign(new Event('pointermove'), { clientX: 800, clientY: 0 }),
    );
    expect(scene.setPointer).toHaveBeenCalledWith(1, -1);

    unmount();
    expect(scene.dispose).toHaveBeenCalled();
  });

  it('resizes the scene with its stage', async () => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(private readonly changed: () => void) {}
        observe() {
          setTimeout(this.changed, 20);
        }
        disconnect = vi.fn();
      },
    );
    scrollHeroBy(0);
    render(<Harness />);
    await waitFor(() => {
      expect(scene.resize).toHaveBeenCalledTimes(2);
    });
  });

  it('keeps the still drawing if the scene cannot start', async () => {
    create.mockImplementation(() => {
      throw new Error('no context');
    });
    scrollHeroBy(0);
    const { getByTestId } = render(<Harness />);
    await waitFor(() => {
      expect(create).toHaveBeenCalled();
    });
    expect(getByTestId('hero').dataset.live).toBe('false');
  });

  it('uses requestIdleCallback where the browser has it', async () => {
    const idle = vi.fn((run: () => void) => {
      run();
      return 7;
    });
    vi.stubGlobal('requestIdleCallback', idle);
    const cancel = vi.fn();
    vi.stubGlobal('cancelIdleCallback', cancel);
    scrollHeroBy(0);
    const { getByTestId, unmount } = render(<Harness />);
    await waitFor(() => {
      expect(getByTestId('hero').dataset.live).toBe('true');
    });
    expect(idle).toHaveBeenCalled();
    unmount();
    expect(cancel).toHaveBeenCalledWith(7);
  });

  it('keeps the still drawing without WebGL or with reduced motion', async () => {
    scrollHeroBy(0);
    vi.stubGlobal('WebGL2RenderingContext', undefined);
    const first = render(<Harness />);
    await new Promise((done) => setTimeout(done, 10));
    expect(first.getByTestId('hero').dataset.live).toBe('false');
    first.unmount();

    vi.stubGlobal('WebGL2RenderingContext', vi.fn());
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: true, media: query }));
    const second = render(<Harness />);
    await new Promise((done) => setTimeout(done, 10));
    expect(second.getByTestId('hero').dataset.live).toBe('false');
    expect(second.getByTestId('hero').style.getPropertyValue('--write')).toBe('');
  });
});
