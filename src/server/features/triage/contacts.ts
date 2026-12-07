/**
 * The reviewed directory of Indian emergency numbers. The model never supplies a phone number:
 * protocols name contact ids and the engine resolves them here, so a hallucinated number cannot
 * reach the user. Numbers checked against the official sources listed in PROBLEM_ALIGNMENT.md.
 */
import type { Contact } from '../../../shared/schemas/plan';

/** Ids protocols may reference. */
export type ContactId = 'emergency' | 'ambulance' | 'fire' | 'poison' | 'disaster';

/** The directory: number and purpose for each id. */
export const CONTACTS: Readonly<Record<ContactId, Contact>> = {
  emergency: {
    id: 'emergency',
    name: 'Emergency Response (ERSS)',
    number: '112',
    purpose: 'Police, fire and ambulance, from any phone',
  },
  ambulance: {
    id: 'ambulance',
    name: 'Ambulance',
    number: '108',
    purpose: 'Free emergency ambulance in most states',
  },
  fire: { id: 'fire', name: 'Fire', number: '101', purpose: 'Fire, electrical fire, rescue' },
  poison: {
    id: 'poison',
    name: 'AIIMS Poison Information Centre',
    number: '1800116117',
    purpose: 'Advice on swallowed poisons and overdoses',
  },
  disaster: {
    id: 'disaster',
    name: 'NDMA Disaster Helpline',
    number: '1078',
    purpose: 'Floods and other disasters',
  },
};
