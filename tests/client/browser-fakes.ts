// Fakes for browser APIs jsdom lacks: matchMedia, ResizeObserver, clipboard, AudioContext, MediaRecorder, geolocation.
import { vi } from 'vitest';
import { STROKE_RESULT } from './fixtures';

export function installBrowserFakes(): void {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      disconnect = vi.fn();
    },
  );
  vi.stubGlobal('fetch', (url: string) =>
    Promise.resolve(
      new Response(JSON.stringify(url.includes('stats') ? { total: 12 } : STROKE_RESULT), {
        status: 200,
      }),
    ),
  );
}

/** Counts tones played by FakeAudioContext. */
export const audioLog = { tones: 0 };

export class FakeAudioContext {
  currentTime = 0;
  destination = {};
  createOscillator(): object {
    return {
      frequency: { value: 0 },
      connect: (node: unknown) => node,
      start: () => {
        audioLog.tones += 1;
      },
      stop: vi.fn(),
    };
  }
  createGain(): object {
    return { gain: { value: 0 }, connect: (node: unknown) => node };
  }
  close(): Promise<void> {
    return Promise.resolve();
  }
}

export class FakeMediaRecorder {
  state = 'inactive';
  mimeType = 'audio/webm';
  ondataavailable: ((event: { data: Blob }) => void) | null = null;
  onstop: (() => void) | null = null;
  start(): void {
    this.state = 'recording';
  }
  stop(): void {
    this.state = 'inactive';
    this.ondataavailable?.({ data: new Blob(['voice'], { type: 'audio/webm' }) });
    this.onstop?.();
  }
}
