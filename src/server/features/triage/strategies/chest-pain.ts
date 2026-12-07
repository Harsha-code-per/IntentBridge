/** Strategy: chest pain, a possible heart attack. The aspirin step is dropped on allergy or blood thinners. */
import type { Protocol } from '../types';

/** Chest pain or pressure. */
export const chestPain: Protocol = {
  id: 'chest-pain',
  title: { en: 'Chest pain: possible heart attack', hi: 'सीने में दर्द: हार्ट अटैक हो सकता है' },
  priority: 3,
  matches: (f) => f.observations.has('chest_pain'),
  severity: 'critical',
  contacts: ['ambulance', 'emergency'],
  window: {
    minutes: 90,
    label: {
      en: 'Heart treatment works best within 90 minutes',
      hi: 'दिल का इलाज 90 मिनट के अंदर सबसे असरदार',
    },
  },
  steps: [
    {
      id: 'cp-call',
      kind: 'call',
      text: {
        en: 'Call 108 for an ambulance. Do not let them drive.',
        hi: 'एम्बुलेंस के लिए 108 पर कॉल करें। उन्हें गाड़ी न चलाने दें।',
      },
      why: {
        en: 'Ambulance crews can start treatment on the way.',
        hi: 'एम्बुलेंस में रास्ते में ही इलाज शुरू हो सकता है।',
      },
      source: 'ircs',
    },
    {
      id: 'cp-rest',
      kind: 'do',
      text: {
        en: 'Sit them down, keep them calm and loosen tight clothing.',
        hi: 'उन्हें बिठाएँ, शांत रखें और तंग कपड़े ढीले करें।',
      },
      why: { en: 'Rest lowers the strain on the heart.', hi: 'आराम से दिल पर ज़ोर कम होता है।' },
      source: 'ircs',
    },
    {
      id: 'cp-aspirin',
      kind: 'do',
      text: {
        en: 'If they are not allergic, give one 300 mg aspirin to chew slowly.',
        hi: 'अगर एलर्जी नहीं है, तो 300 mg की एक एस्पिरिन धीरे-धीरे चबाने को दें।',
      },
      why: {
        en: 'Aspirin can limit the clot that damages the heart.',
        hi: 'एस्पिरिन दिल को नुकसान पहुँचाने वाले थक्के को रोक सकती है।',
      },
      source: 'ircs',
      unless: ['aspirin_allergy', 'blood_thinner'],
    },
    {
      id: 'cp-watch',
      kind: 'watch',
      text: {
        en: 'If they collapse and stop breathing normally, start CPR.',
        hi: 'अगर वे गिर जाएँ और सामान्य साँस न लें, तो CPR शुरू करें।',
      },
      why: {
        en: 'A heart attack can turn into cardiac arrest.',
        hi: 'हार्ट अटैक दिल रुकने में बदल सकता है।',
      },
      source: 'aha',
    },
  ],
};
