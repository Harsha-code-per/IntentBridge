/** Strategy: heavy bleeding. Firm direct pressure first. Source: Indian First Aid Manual. */
import type { Protocol } from '../types';

/** Heavy or spurting bleeding. */
export const severeBleeding: Protocol = {
  id: 'severe-bleeding',
  title: { en: 'Heavy bleeding', hi: 'बहुत ज़्यादा खून बहना' },
  priority: 4,
  matches: (f) => f.observations.has('heavy_bleeding'),
  severity: 'critical',
  contacts: ['emergency', 'ambulance'],
  steps: [
    {
      id: 'bl-press',
      kind: 'do',
      text: {
        en: 'Press hard on the wound with a clean cloth and keep pressing for 10 minutes.',
        hi: 'घाव पर साफ़ कपड़े से ज़ोर से दबाएँ और 10 मिनट तक दबाए रखें।',
      },
      why: { en: 'Steady pressure lets the blood clot.', hi: 'लगातार दबाव से खून जमने लगता है।' },
      source: 'ircs',
    },
    {
      id: 'bl-call',
      kind: 'call',
      text: { en: 'Call 112 while you keep pressing.', hi: 'दबाते हुए 112 पर कॉल करें।' },
      why: {
        en: 'Large blood loss needs a hospital fast.',
        hi: 'ज़्यादा खून बहने पर जल्दी अस्पताल ज़रूरी है।',
      },
      source: 'ircs',
    },
    {
      id: 'bl-layer',
      kind: 'avoid',
      text: {
        en: 'If blood soaks through, add more cloth on top. Do not lift the first layer.',
        hi: 'खून कपड़े से बाहर आए तो ऊपर और कपड़ा रखें। पहली परत न हटाएँ।',
      },
      why: {
        en: 'Lifting it tears the clot that is forming.',
        hi: 'हटाने से बनता हुआ थक्का टूट जाता है।',
      },
      source: 'ircs',
    },
    {
      id: 'bl-lie',
      kind: 'do',
      text: { en: 'Lay them down and keep them warm.', hi: 'उन्हें लिटाएँ और गरम रखें।' },
      why: { en: 'This helps against shock.', hi: 'इससे शॉक से बचाव होता है।' },
      source: 'ircs',
    },
  ],
};
