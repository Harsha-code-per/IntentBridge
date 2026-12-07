/** Verified numbers only (from the server's reviewed directory), as one-tap calls. */
import type { ReactElement } from 'react';
import type { Contact } from '../../../shared/schemas/plan';
import { useLanguage } from '../../hooks/language';

export function ContactList({
  contacts,
}: Readonly<{ contacts: readonly Contact[] }>): ReactElement {
  const { t } = useLanguage();
  return (
    <section className="contacts" aria-labelledby="contacts-title">
      <h3 id="contacts-title">{t('contactsTitle')}</h3>
      <ul>
        {contacts.map((contact) => (
          <li key={contact.id}>
            <a className="call" href={`tel:${contact.number}`}>
              <span className="call-number">{contact.number}</span>{' '}
              <span className="call-name">{contact.name}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
