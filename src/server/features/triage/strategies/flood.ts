/** Strategy: flood danger. Move up, stay out of moving water. Source: NDMA flood guidance. */
import type { Protocol } from '../types';

/** Rising or moving floodwater. */
export const flood: Protocol = {
  id: 'flood',
  title: { en: 'Flood danger', hi: 'बाढ़ का खतरा' },
  priority: 5,
  matches: (f) => f.observations.has('floodwater'),
  severity: 'urgent',
  contacts: ['disaster', 'emergency'],
  steps: [
    {
      id: 'fl-up',
      kind: 'do',
      text: {
        en: 'Move to higher ground now. Do not wait to be told.',
        hi: 'अभी ऊँची जगह पर जाएँ। कहे जाने का इंतज़ार न करें।',
      },
      why: { en: 'Water can rise faster than you can walk.', hi: 'पानी चलने से भी तेज़ बढ़ सकता है।' },
      source: 'ndma-flood',
    },
    {
      id: 'fl-water',
      kind: 'avoid',
      text: {
        en: 'Do not walk or drive through moving water.',
        hi: 'बहते पानी में न चलें, न गाड़ी चलाएँ।',
      },
      why: {
        en: 'Ankle-deep moving water can knock an adult down.',
        hi: 'टखने तक का बहता पानी भी बड़े को गिरा सकता है।',
      },
      source: 'ndma-flood',
    },
    {
      id: 'fl-wires',
      kind: 'avoid',
      text: {
        en: 'Keep away from electric poles and fallen wires.',
        hi: 'बिजली के खंभों और गिरे तारों से दूर रहें।',
      },
      why: { en: 'Floodwater carries current.', hi: 'बाढ़ के पानी में करंट हो सकता है।' },
      source: 'ndma-flood',
    },
    {
      id: 'fl-call',
      kind: 'call',
      text: {
        en: 'If trapped, call 1078 or 112 and signal from the roof with cloth or a torch.',
        hi: 'फँस जाएँ तो 1078 या 112 पर कॉल करें और छत से कपड़ा या टॉर्च दिखाएँ।',
      },
      why: { en: 'Rescuers search rooftops first.', hi: 'बचाव दल पहले छतें देखते हैं।' },
      source: 'ndma-flood',
    },
  ],
};
