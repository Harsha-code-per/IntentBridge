/**
 * Records one voice note with MediaRecorder, stopping by itself at the length limit. The audio goes
 * to Gemini as-is: no browser speech API, so Hindi and Bengali work the same as English.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { INPUT_LIMITS } from '../../shared/config/input-limits';
import { SECOND_MS } from '../config/ui';

/** Recorder state for the UI. */
export type RecorderStatus = 'idle' | 'recording' | 'blocked';

/** What the voice-note button needs. */
export interface Recorder {
  status: RecorderStatus;
  secondsLeft: number;
  start: () => Promise<void>;
  stop: () => void;
}

/** Starts recording `stream`; calls `onStop` with the audio once the recorder stops. */
function record(stream: MediaStream, onStop: (audio: Blob) => void): MediaRecorder {
  const chunks: Blob[] = [];
  const media = new MediaRecorder(stream);
  media.ondataavailable = (event) => chunks.push(event.data);
  media.onstop = () => {
    stream.getTracks().forEach((track) => {
      track.stop();
    });
    onStop(new Blob(chunks, { type: media.mimeType }));
  };
  media.start();
  return media;
}

/** Ticks `secondsLeft` down and stops at the limit while recording. */
function useLimit(recording: boolean, stop: () => void): number {
  const [secondsLeft, setSecondsLeft] = useState<number>(INPUT_LIMITS.maxVoiceSeconds);
  useEffect(() => {
    if (!recording) return undefined;
    const timer = window.setInterval(() => {
      setSecondsLeft((left) => Math.max(0, left - 1));
    }, SECOND_MS);
    const limit = window.setTimeout(stop, INPUT_LIMITS.maxVoiceSeconds * SECOND_MS);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(limit);
      setSecondsLeft(INPUT_LIMITS.maxVoiceSeconds);
    };
  }, [recording, stop]);
  return secondsLeft;
}

/** `start()` asks for the microphone; `stop()` ends early. `onDone` receives the recorded audio. */
export function useRecorder(onDone: (audio: Blob) => void): Recorder {
  const [status, setStatus] = useState<RecorderStatus>('idle');
  const recorder = useRef<MediaRecorder | null>(null);
  const stop = useCallback(() => {
    if (recorder.current?.state === 'recording') recorder.current.stop();
  }, []);
  const start = useCallback(async () => {
    const stream = await navigator.mediaDevices
      .getUserMedia({ audio: true })
      .catch(() => undefined);
    if (!stream) {
      setStatus('blocked');
      return;
    }
    recorder.current = record(stream, (audio) => {
      setStatus('idle');
      onDone(audio);
    });
    setStatus('recording');
  }, [onDone]);
  const secondsLeft = useLimit(status === 'recording', stop);
  return { status, secondsLeft, start, stop };
}
