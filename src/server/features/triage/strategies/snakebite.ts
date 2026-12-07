/** Strategy: snakebite. Keep still, get to antivenom; no cutting or tight bands. Source: WHO. */
import type { Protocol } from '../types';

/** Snakebite. */
export const snakebite: Protocol = {
  id: 'snakebite',
  title: { en: 'Snakebite', hi: 'साँप का काटना' },
  priority: 3,
  matches: (f) => f.observations.has('snake_bite'),
  severity: 'critical',
  contacts: ['ambulance', 'emergency'],
  steps: [
    {
      id: 'sn-go',
      kind: 'call',
      text: {
        en: 'Call 108 and go to a hospital that has antivenom now.',
        hi: '108 पर कॉल करें और अभी एंटीवेनम वाले अस्पताल जाएँ।',
      },
      why: { en: 'Antivenom is the only treatment that works.', hi: 'एंटीवेनम ही असली इलाज है।' },
      source: 'who-snake',
    },
    {
      id: 'sn-still',
      kind: 'do',
      text: {
        en: 'Keep them calm and still, the bitten limb still; take off rings and watches.',
        hi: 'उन्हें शांत और स्थिर रखें, काटा हुआ अंग न हिलाएँ; अंगूठी और घड़ी उतार दें।',
      },
      why: {
        en: 'Movement spreads venom; swelling traps jewellery.',
        hi: 'हिलने से ज़हर फैलता है; सूजन से गहने फँस जाते हैं।',
      },
      source: 'who-snake',
    },
    {
      id: 'sn-myths',
      kind: 'avoid',
      text: {
        en: 'Do not cut, suck, burn or tie a tight band. No herbs, no ice.',
        hi: 'न काटें, न चूसें, न जलाएँ, न कसकर बाँधें। जड़ी-बूटी या बर्फ़ नहीं।',
      },
      why: { en: 'These cause harm and waste time.', hi: 'इनसे नुकसान होता है और समय बर्बाद होता है।' },
      source: 'who-snake',
    },
    {
      id: 'sn-time',
      kind: 'do',
      text: {
        en: 'Note the time of the bite. Do not try to catch the snake.',
        hi: 'काटने का समय लिखें। साँप पकड़ने की कोशिश न करें।',
      },
      why: {
        en: 'Doctors track symptoms from the bite time.',
        hi: 'डॉक्टर काटने के समय से लक्षण देखते हैं।',
      },
      source: 'who-snake',
    },
  ],
};
