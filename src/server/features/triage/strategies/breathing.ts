/** Strategy: difficulty breathing (asthma attack, allergy, infection). */
import type { Protocol } from '../types';

/** Struggling to breathe while still conscious. */
export const breathing: Protocol = {
  id: 'breathing',
  title: { en: 'Difficulty breathing', hi: 'साँस लेने में तकलीफ़' },
  priority: 3,
  matches: (f) =>
    f.observations.has('breathing_difficulty') && !f.observations.has('not_breathing'),
  severity: 'urgent',
  contacts: ['ambulance', 'emergency'],
  steps: [
    {
      id: 'br-sit',
      kind: 'do',
      text: {
        en: 'Sit them upright, leaning slightly forward. Loosen tight clothing.',
        hi: 'उन्हें सीधा बिठाएँ, थोड़ा आगे झुकाकर। तंग कपड़े ढीले करें।',
      },
      why: { en: 'This position opens the lungs.', hi: 'इस तरह बैठने से फेफड़े खुलते हैं।' },
      source: 'ircs',
    },
    {
      id: 'br-inhaler',
      kind: 'do',
      text: {
        en: 'Help them use their reliever inhaler: one puff every 30 to 60 seconds, up to 10 puffs.',
        hi: 'उनका इनहेलर इस्तेमाल करवाएँ: हर 30 से 60 सेकंड में एक पफ़, 10 पफ़ तक।',
      },
      why: {
        en: 'A reliever opens the airways within minutes.',
        hi: 'इनहेलर कुछ ही मिनटों में साँस की नली खोलता है।',
      },
      source: 'ircs',
      onlyIf: ['asthma'],
    },
    {
      id: 'br-call',
      kind: 'call',
      text: {
        en: 'Call 108 if lips turn blue, they cannot speak in full sentences, or it is not improving.',
        hi: 'होंठ नीले हों, पूरा वाक्य न बोल पाएँ, या सुधार न हो तो 108 पर कॉल करें।',
      },
      why: { en: 'These mean too little oxygen.', hi: 'इसका मतलब है ऑक्सीजन बहुत कम है।' },
      source: 'ircs',
    },
  ],
};
