/** The time that matters (stroke 4.5 h, burns 20 min…): the engine's minutes, counting down live. */
import type { ReactElement } from 'react';
import type { BridgeResponse } from '../../../shared/schemas/plan';
import { SECONDS_PER_MINUTE } from '../../config/ui';
import { useLanguage } from '../../hooks/language';
import { useCountdown } from '../../hooks/useCountdown';

const pad = (n: number) => String(n).padStart(2, '0');

/** A running clock: `m:ss` under an hour, `h:mm:ss` from an hour up, never "229:59". */
export function clockText(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / SECONDS_PER_MINUTE);
  const rest = pad(seconds % SECONDS_PER_MINUTE);
  return hours > 0 ? `${String(hours)}:${pad(minutes)}:${rest}` : `${String(minutes)}:${rest}`;
}

export function TimeWindow({
  window,
}: Readonly<{ window: NonNullable<BridgeResponse['window']> }>): ReactElement {
  const { t } = useLanguage();
  const seconds = useCountdown(window.remainingMinutes);
  const minutes = seconds === null ? null : Math.floor(seconds / SECONDS_PER_MINUTE);
  return (
    <section className="time-window" aria-labelledby="window-title">
      <h3 id="window-title">
        {t('windowTitle')}: {window.label}
      </h3>
      {seconds === null && <p>{t('windowUnknown')}</p>}
      {seconds === 0 && <p className="window-over">{t('windowOver')}</p>}
      {seconds !== null && seconds > 0 && minutes !== null && (
        <>
          <p className="clock" aria-hidden="true">
            {clockText(seconds)}
          </p>
          <label className="visually-hidden" htmlFor="window-left">
            {t('minutesLeft', { m: minutes })}
          </label>
          <progress
            id="window-left"
            max={window.totalMinutes * SECONDS_PER_MINUTE}
            value={seconds}
          />
          <p className="clock-caption">{t('minutesLeft', { m: minutes })}</p>
        </>
      )}
    </section>
  );
}
