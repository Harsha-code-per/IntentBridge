/** Strategy: burns. 20 minutes of cool running water; no home remedies. Source: WHO. */
import type { Protocol } from '../types';

/** Any burn or scald. */
export const burns: Protocol = {
  id: 'burns',
  title: { en: 'Burn', hi: 'जलना' },
  priority: 6,
  matches: (f) => f.observations.has('burn'),
  severity: 'urgent',
  contacts: ['ambulance', 'fire'],
  window: {
    minutes: 20,
    label: { en: 'Cool the burn for 20 minutes', hi: 'जले हिस्से को 20 मिनट ठंडा करें' },
  },
  steps: [
    {
      id: 'bu-cool',
      kind: 'do',
      text: {
        en: 'Hold the burn under cool running water for 20 minutes.',
        hi: 'जले हिस्से को 20 मिनट तक ठंडे बहते पानी के नीचे रखें।',
      },
      why: { en: 'Cooling stops the burn from going deeper.', hi: 'ठंडा करने से जलन गहरी नहीं होती।' },
      source: 'who-burns',
    },
    {
      id: 'bu-remedies',
      kind: 'avoid',
      text: {
        en: 'Do not put ice, toothpaste, butter or oil on it.',
        hi: 'बर्फ़, टूथपेस्ट, मक्खन या तेल न लगाएँ।',
      },
      why: {
        en: 'They trap heat and cause infection.',
        hi: 'इनसे गर्मी अंदर रुकती है और इन्फ़ेक्शन होता है।',
      },
      source: 'who-burns',
    },
    {
      id: 'bu-cover',
      kind: 'do',
      text: {
        en: 'Take off rings and tight items, then cover loosely with cling film or a clean cloth.',
        hi: 'अंगूठी और तंग चीज़ें उतारें, फिर क्लिंग फ़िल्म या साफ़ कपड़े से हल्के से ढकें।',
      },
      why: {
        en: 'Swelling starts fast; a loose cover keeps it clean.',
        hi: 'सूजन जल्दी आती है; ढीला ढकना साफ़ रखता है।',
      },
      source: 'who-burns',
    },
    {
      id: 'bu-call',
      kind: 'call',
      text: {
        en: 'Call 108 if it is bigger than their palm, on the face, hands or genitals, or from electricity or chemicals.',
        hi: 'अगर जला हिस्सा हथेली से बड़ा है, चेहरे, हाथ या गुप्तांग पर है, या बिजली या केमिकल से है, तो 108 पर कॉल करें।',
      },
      why: { en: 'These burns need hospital care.', hi: 'ऐसे जलने में अस्पताल ज़रूरी है।' },
      source: 'who-burns',
    },
  ],
};
