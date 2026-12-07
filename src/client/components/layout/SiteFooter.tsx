/** Privacy promise and the medical disclaimer, on every page. */
import type { ReactElement } from 'react';
import { useLanguage } from '../../hooks/language';

export function SiteFooter(): ReactElement {
  const { t } = useLanguage();
  return (
    <footer className="site-footer">
      <p>{t('privacy')}</p>
      <p>
        <strong>{t('disclaimer')}</strong>
      </p>
    </footer>
  );
}
