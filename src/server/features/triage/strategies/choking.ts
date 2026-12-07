/** Strategy: choking. Back blows and abdominal thrusts. Source: Indian First Aid Manual. */
import type { Protocol } from '../types';

/** Choking on food or an object. */
export const choking: Protocol = {
  id: 'choking',
  title: { en: 'Choking', hi: 'गले में कुछ फँसना' },
  priority: 1,
  matches: (f) => f.observations.has('choking'),
  severity: 'critical',
  contacts: ['emergency', 'ambulance'],
  steps: [
    {
      id: 'ch-cough',
      kind: 'do',
      text: {
        en: 'If they can cough or speak, tell them to keep coughing.',
        hi: 'अगर वे खाँस या बोल सकते हैं, तो खाँसते रहने को कहें।',
      },
      why: {
        en: 'A strong cough clears most blockages.',
        hi: 'ज़ोरदार खाँसी से ज़्यादातर रुकावट निकल जाती है।',
      },
      source: 'ircs',
    },
    {
      id: 'ch-blows',
      kind: 'do',
      text: {
        en: 'If they cannot breathe: 5 firm back blows between the shoulder blades, then 5 abdominal thrusts. Repeat.',
        hi: 'अगर साँस नहीं ले पा रहे: कंधों के बीच पीठ पर 5 ज़ोरदार थपकी, फिर पेट पर 5 झटके। दोहराएँ।',
      },
      why: {
        en: 'Pressure from behind and below pushes the object out.',
        hi: 'पीछे और नीचे से दबाव चीज़ को बाहर धकेलता है।',
      },
      source: 'ircs',
    },
    {
      id: 'ch-call',
      kind: 'call',
      text: {
        en: 'Call 112 if it does not clear within a minute.',
        hi: 'एक मिनट में न निकले तो 112 पर कॉल करें।',
      },
      why: {
        en: 'The brain needs oxygen within minutes.',
        hi: 'दिमाग़ को कुछ ही मिनटों में ऑक्सीजन चाहिए।',
      },
      source: 'ircs',
    },
    {
      id: 'ch-cpr',
      kind: 'watch',
      text: {
        en: 'If they go limp and stop breathing, start CPR.',
        hi: 'अगर वे ढीले पड़ जाएँ और साँस रुक जाए, तो CPR शुरू करें।',
      },
      why: {
        en: 'Compressions can also push the object out.',
        hi: 'दबाव से भी चीज़ बाहर निकल सकती है।',
      },
      source: 'aha',
    },
  ],
};
