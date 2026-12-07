/** Opt-in location, rounded to about 1 km before it leaves the phone; only used for weather alerts. */
import { useState, type ReactElement } from 'react';
import type { UserContext } from '../../../shared/schemas/context';
import { LOCATION_ROUNDING } from '../../config/ui';
import { useLanguage } from '../../hooks/language';

const round = (value: number) => Math.round(value * LOCATION_ROUNDING) / LOCATION_ROUNDING;

interface Props {
  location: UserContext['location'];
  onChange: (location: UserContext['location']) => void;
}

export function LocationToggle({ location, onChange }: Readonly<Props>): ReactElement {
  const { t } = useLanguage();
  const [denied, setDenied] = useState(false);
  const ask = () => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setDenied(false);
        onChange({ lat: round(coords.latitude), lon: round(coords.longitude) });
      },
      () => {
        setDenied(true);
      },
    );
  };
  let status = '';
  if (location) status = t('locationOn');
  else if (denied) status = t('locationDenied');
  return (
    <div className="field field-location">
      <label className="check">
        <input
          type="checkbox"
          checked={location !== undefined}
          onChange={(event) => {
            if (event.target.checked) ask();
            else onChange(undefined);
          }}
        />
        <span>{t('locationUse')}</span>
      </label>
      <p className="hint" aria-live="polite">
        {status}
      </p>
    </div>
  );
}
