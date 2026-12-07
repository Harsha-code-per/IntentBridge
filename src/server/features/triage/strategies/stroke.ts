/** Strategy: stroke, by F.A.S.T. signs. The 4.5 h window drives the golden-hour clock. */
import type { Protocol } from '../types';

/** Face droop, arm weakness or speech difficulty. */
export const stroke: Protocol = {
  id: 'stroke',
  title: { en: 'Stroke signs (F.A.S.T.)', hi: 'स्ट्रोक के लक्षण (F.A.S.T.)' },
  priority: 2,
  matches: (f) =>
    f.observations.has('face_droop') ||
    f.observations.has('arm_weakness') ||
    f.observations.has('speech_difficulty'),
  severity: 'critical',
  contacts: ['ambulance', 'emergency'],
  window: {
    minutes: 270,
    label: {
      en: 'Clot-busting treatment window (4.5 hours)',
      hi: 'थक्का घोलने वाले इलाज का समय (4.5 घंटे)',
    },
  },
  steps: [
    {
      id: 'st-call',
      kind: 'call',
      text: {
        en: 'Call 108 and say "stroke". Note the time it started.',
        hi: '108 पर कॉल करें और "स्ट्रोक" बोलें। शुरू होने का समय लिख लें।',
      },
      why: {
        en: 'Doctors decide treatment from the start time.',
        hi: 'डॉक्टर शुरू होने के समय से इलाज तय करते हैं।',
      },
      source: 'stroke',
    },
    {
      id: 'st-ct',
      kind: 'do',
      text: {
        en: 'Go to a hospital with a CT scanner, not the nearest clinic.',
        hi: 'CT स्कैन वाले अस्पताल जाएँ, नज़दीकी क्लिनिक नहीं।',
      },
      why: {
        en: 'A scan is needed before clot-busting treatment.',
        hi: 'थक्का घोलने के इलाज से पहले स्कैन ज़रूरी है।',
      },
      source: 'stroke',
    },
    {
      id: 'st-nothing-by-mouth',
      kind: 'avoid',
      text: {
        en: 'Give no food, water or medicine, not even aspirin.',
        hi: 'कुछ भी खाने-पीने या दवा न दें, एस्पिरिन भी नहीं।',
      },
      why: {
        en: 'Swallowing may be weak, and some strokes are bleeds.',
        hi: 'निगलना कमज़ोर हो सकता है, और कुछ स्ट्रोक में खून बहता है।',
      },
      source: 'stroke',
    },
    {
      id: 'st-position',
      kind: 'do',
      text: {
        en: 'Lay them on their side with the head slightly raised.',
        hi: 'उन्हें करवट लिटाएँ और सिर थोड़ा ऊँचा रखें।',
      },
      why: {
        en: 'This keeps the airway clear if they vomit.',
        hi: 'उल्टी होने पर साँस की नली साफ़ रहती है।',
      },
      source: 'ircs',
    },
  ],
};
