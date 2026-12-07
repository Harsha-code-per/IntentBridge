/** Strategy: seizure. Protect, do not restrain, recovery position. Source: Indian First Aid Manual. */
import type { Protocol } from '../types';

/** Fits or convulsions. */
export const seizure: Protocol = {
  id: 'seizure',
  title: { en: 'Seizure (fits)', hi: 'दौरा (मिर्गी)' },
  priority: 5,
  matches: (f) => f.observations.has('seizure'),
  severity: 'urgent',
  contacts: ['ambulance', 'emergency'],
  window: {
    minutes: 5,
    label: {
      en: 'Call if the seizure lasts over 5 minutes',
      hi: 'दौरा 5 मिनट से ज़्यादा चले तो कॉल करें',
    },
  },
  steps: [
    {
      id: 'se-space',
      kind: 'do',
      text: {
        en: 'Clear the space around them and cushion the head.',
        hi: 'आसपास की जगह खाली करें और सिर के नीचे कुछ मुलायम रखें।',
      },
      why: {
        en: 'Most injuries come from hitting things.',
        hi: 'ज़्यादातर चोट चीज़ों से टकराने से लगती है।',
      },
      source: 'ircs',
    },
    {
      id: 'se-mouth',
      kind: 'avoid',
      text: {
        en: 'Do not hold them down or put anything in their mouth, not even a spoon.',
        hi: 'उन्हें दबाएँ नहीं और मुँह में कुछ न डालें, चम्मच भी नहीं।',
      },
      why: { en: 'It breaks teeth and blocks breathing.', hi: 'इससे दाँत टूटते हैं और साँस रुकती है।' },
      source: 'ircs',
    },
    {
      id: 'se-side',
      kind: 'do',
      text: {
        en: 'When the shaking stops, roll them onto their side.',
        hi: 'झटके रुकने पर उन्हें करवट लिटा दें।',
      },
      why: { en: 'This keeps the airway clear.', hi: 'इससे साँस का रास्ता साफ़ रहता है।' },
      source: 'ircs',
    },
    {
      id: 'se-call',
      kind: 'call',
      text: {
        en: 'Call 108 if it lasts over 5 minutes, happens again, or they are hurt or pregnant.',
        hi: 'दौरा 5 मिनट से ज़्यादा चले, फिर आए, या वे घायल या गर्भवती हों, तो 108 पर कॉल करें।',
      },
      why: { en: 'Long seizures need medicine to stop.', hi: 'लंबे दौरे को रोकने के लिए दवा चाहिए।' },
      source: 'ircs',
    },
  ],
};
