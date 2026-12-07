/**
 * A CPR metronome: a short tone at 110 a minute (AHA: 100–120) and a 1–30 counter for the 30:2
 * cycle. Web Audio makes the click, so it keeps time even with the screen dimmed in a pocket.
 */
import { useEffect, useState } from 'react';
import { CPR, MINUTE_MS } from '../config/ui';

function click(audio: AudioContext): void {
  const tone = audio.createOscillator();
  const gain = audio.createGain();
  tone.frequency.value = CPR.toneHz;
  gain.gain.value = CPR.volume;
  tone.connect(gain).connect(audio.destination);
  tone.start();
  tone.stop(audio.currentTime + CPR.toneMs / 1000);
}

/** While `running`, returns the push number (1–30) and plays a tone on each beat. */
export function useCprBeat(running: boolean): number {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!running) return undefined;
    const audio = new AudioContext();
    const beat = () => {
      click(audio);
      setCount((n) => (n % CPR.compressionsPerCycle) + 1);
    };
    beat();
    const timer = window.setInterval(beat, MINUTE_MS / CPR.beatsPerMinute);
    return () => {
      window.clearInterval(timer);
      void audio.close();
      setCount(0);
    };
  }, [running]);
  return count;
}
