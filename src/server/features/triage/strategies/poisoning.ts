/** Strategy: swallowed poison or overdose. Poison helpline first; never induce vomiting. */
import type { Protocol } from '../types';

/** Swallowed poison, pesticide, chemicals or too many pills. */
export const poisoning: Protocol = {
  id: 'poisoning',
  title: { en: 'Poison or overdose', hi: 'ज़हर या दवा की ओवरडोज़' },
  priority: 5,
  matches: (f) => f.observations.has('poison_ingested'),
  severity: 'urgent',
  contacts: ['poison', 'ambulance'],
  steps: [
    {
      id: 'po-call',
      kind: 'call',
      text: {
        en: 'Call the AIIMS poison helpline 1800-116-117 or 108.',
        hi: 'AIIMS ज़हर हेल्पलाइन 1800-116-117 या 108 पर कॉल करें।',
      },
      why: {
        en: 'They tell you exactly what to do for that substance.',
        hi: 'वे उस चीज़ के लिए सही उपाय बताते हैं।',
      },
      source: 'ircs',
    },
    {
      id: 'po-no-vomit',
      kind: 'avoid',
      text: {
        en: 'Do not make them vomit or give milk, salt water or oil.',
        hi: 'उल्टी न कराएँ, और दूध, नमक का पानी या तेल न दें।',
      },
      why: {
        en: 'Corrosives burn twice, and liquids can enter the lungs.',
        hi: 'तेज़ाब दोबारा जलाता है, और तरल फेफड़ों में जा सकता है।',
      },
      source: 'ircs',
    },
    {
      id: 'po-keep',
      kind: 'do',
      text: {
        en: 'Keep the bottle, strip or packet to show the doctor.',
        hi: 'बोतल, पत्ता या पैकेट डॉक्टर को दिखाने के लिए रखें।',
      },
      why: { en: 'The exact name decides the antidote.', hi: 'सही नाम से इलाज तय होता है।' },
      source: 'ircs',
    },
    {
      id: 'po-side',
      kind: 'watch',
      text: {
        en: 'If they get drowsy or have fits, lay them on their side.',
        hi: 'अगर उन्हें नींद आए या दौरे पड़ें, तो करवट लिटाएँ।',
      },
      why: { en: 'This keeps the airway open.', hi: 'इससे साँस का रास्ता खुला रहता है।' },
      source: 'ircs',
    },
  ],
};
