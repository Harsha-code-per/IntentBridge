// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { CprCoach } from '../../../src/client/components/bridge/CprCoach';
import { TimeWindow, clockText } from '../../../src/client/components/bridge/TimeWindow';
import { AttachmentControls } from '../../../src/client/components/bridge/AttachmentControls';
import { LocationToggle } from '../../../src/client/components/bridge/LocationToggle';
import { FakeAudioContext, FakeMediaRecorder, audioLog } from '../browser-fakes';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('CPR coach', () => {
  it('beats at 110 a minute and counts 1 to 30', () => {
    vi.useFakeTimers();
    vi.stubGlobal('AudioContext', FakeAudioContext);
    render(<CprCoach />);
    fireEvent.click(screen.getByRole('button', { name: 'Start the beat' }));
    expect(screen.getByText('Push 1 of 30')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(Math.ceil((60_000 / 110) * 30));
    });
    expect(screen.getByText('Push 1 of 30')).toBeInTheDocument();
    expect(audioLog.tones).toBeGreaterThanOrEqual(31);
    fireEvent.click(screen.getByRole('button', { name: 'Stop the beat' }));
    expect(screen.getByRole('button', { name: 'Start the beat' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });
});

describe('time window', () => {
  const window = { label: 'Cooling window', totalMinutes: 20, remainingMinutes: 2 };

  it('shows hours once the window is an hour or longer', () => {
    expect(clockText(229 * 60 + 59)).toBe('3:49:59');
    expect(clockText(3600)).toBe('1:00:00');
    expect(clockText(59)).toBe('0:59');
  });

  it('counts down live and says when the window has passed', () => {
    vi.useFakeTimers();
    render(<TimeWindow window={window} />);
    expect(screen.getByText('2:00')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(61_000);
    });
    expect(screen.getByText('0:59')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(screen.getByText(/window has passed/)).toBeInTheDocument();
  });

  it('asks for the onset when it is unknown', () => {
    render(<TimeWindow window={{ ...window, remainingMinutes: null }} />);
    expect(screen.getByText(/Enter when it started/)).toBeInTheDocument();
  });
});

describe('attachments', () => {
  let changes: unknown[][];
  const onChange = (next: unknown[]) => changes.push(next);
  beforeEach(() => {
    changes = [];
  });

  it('adds a PDF, flags an unsupported file, and removes an item', async () => {
    const { rerender } = render(<AttachmentControls attachments={[]} onChange={onChange} />);
    const input = screen.getByLabelText('Add a photo or PDF');
    fireEvent.change(input, {
      target: { files: [new File(['%PDF'], 'history.pdf', { type: 'application/pdf' })] },
    });
    await vi.waitFor(() => {
      expect(changes).toHaveLength(1);
    });
    fireEvent.change(input, {
      target: { files: [new File(['x'], 'notes.txt', { type: 'text/plain' })] },
    });
    expect(await screen.findByText(/too large/)).toBeInTheDocument();
    const added = changes[0] as never[];
    rerender(<AttachmentControls attachments={added} onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Remove history.pdf' }));
    expect(changes.at(-1)).toEqual([]);
  });

  it('records a voice note, and explains a blocked microphone', async () => {
    vi.stubGlobal('MediaRecorder', FakeMediaRecorder);
    const getUserMedia = vi.fn().mockResolvedValue({ getTracks: () => [{ stop: vi.fn() }] });
    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia },
      configurable: true,
    });
    render(<AttachmentControls attachments={[]} onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Record a voice note' }));
    const stop = await screen.findByRole('button', { name: /Stop recording \(30 s left\)/ });
    fireEvent.click(stop);
    await vi.waitFor(() => {
      expect(changes[0]).toMatchObject([
        { name: 'Voice note', attachment: { kind: 'audio', mimeType: 'audio/webm' } },
      ]);
    });
    getUserMedia.mockRejectedValueOnce(new Error('denied'));
    fireEvent.click(screen.getByRole('button', { name: 'Record a voice note' }));
    expect(await screen.findByText(/microphone is blocked/)).toBeInTheDocument();
  });
});

describe('location', () => {
  it('shares a rounded position, clears it, and explains a refusal', () => {
    const results: unknown[] = [];
    let succeed = true;
    const getCurrentPosition = (ok: PositionCallback, fail: PositionErrorCallback) => {
      if (succeed)
        ok({ coords: { latitude: 22.57261, longitude: 88.36389 } } as GeolocationPosition);
      else fail({} as GeolocationPositionError);
    };
    Object.defineProperty(navigator, 'geolocation', {
      value: { getCurrentPosition },
      configurable: true,
    });
    const { rerender } = render(
      <LocationToggle location={undefined} onChange={(l) => results.push(l)} />,
    );
    fireEvent.click(screen.getByRole('checkbox'));
    expect(results).toEqual([{ lat: 22.57, lon: 88.36 }]);
    rerender(
      <LocationToggle location={{ lat: 22.57, lon: 88.36 }} onChange={(l) => results.push(l)} />,
    );
    expect(screen.getByText(/Location shared/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('checkbox'));
    expect(results.at(-1)).toBeUndefined();
    rerender(<LocationToggle location={undefined} onChange={(l) => results.push(l)} />);
    succeed = false;
    fireEvent.click(screen.getByRole('checkbox'));
    expect(screen.getByText(/Location is off/)).toBeInTheDocument();
  });
});
