/** Strategy: cardiac arrest (unresponsive and not breathing). Starts the CPR coach. Source: AHA. */
import type { Protocol } from '../types';

/** Not breathing, or unresponsive with no normal breathing. */
export const cardiacArrest: Protocol = {
  id: 'cardiac-arrest',
  title: { en: 'Not breathing: start CPR', hi: 'साँस नहीं: CPR शुरू करें' },
  priority: 1,
  matches: (f) => f.observations.has('not_breathing'),
  severity: 'critical',
  contacts: ['emergency', 'ambulance'],
  cpr: true,
  window: {
    minutes: 10,
    label: {
      en: 'Every minute without CPR lowers survival',
      hi: 'CPR के बिना हर मिनट जान का खतरा बढ़ाता है',
    },
  },
  steps: [
    {
      id: 'ca-call',
      kind: 'call',
      text: {
        en: 'Call 112 now and put the phone on speaker.',
        hi: 'अभी 112 पर कॉल करें और फ़ोन स्पीकर पर रखें।',
      },
      why: {
        en: 'The dispatcher sends help and coaches you while you push.',
        hi: 'डिस्पैचर मदद भेजेगा और CPR में आपकी मदद करेगा।',
      },
      source: 'aha',
    },
    {
      id: 'ca-push',
      kind: 'do',
      text: {
        en: 'Push hard and fast in the centre of the chest: 100 to 120 a minute, about 5 cm deep. Follow the beat below.',
        hi: 'छाती के बीच में ज़ोर से और तेज़ दबाएँ: एक मिनट में 100 से 120 बार, लगभग 5 सेमी गहरा। नीचे की ताल का पालन करें।',
      },
      why: {
        en: 'Compressions keep blood moving to the brain.',
        hi: 'दबाव से दिमाग़ तक खून पहुँचता रहता है।',
      },
      source: 'aha',
    },
    {
      id: 'ca-aed',
      kind: 'do',
      text: {
        en: 'Send someone for an AED (defibrillator): metro stations, malls and airports often have one.',
        hi: 'किसी को AED (डिफ़िब्रिलेटर) लाने भेजें: मेट्रो स्टेशन, मॉल और एयरपोर्ट पर अक्सर होता है।',
      },
      why: {
        en: 'A shock in the first minutes can restart the heart.',
        hi: 'शुरुआती मिनटों में झटका दिल को फिर चला सकता है।',
      },
      source: 'aha',
    },
    {
      id: 'ca-continue',
      kind: 'watch',
      text: {
        en: 'Do not stop until help takes over or they breathe normally.',
        hi: 'जब तक मदद न आ जाए या वे सामान्य साँस न लेने लगें, रुकें नहीं।',
      },
      why: { en: 'Pauses drop blood flow to zero.', hi: 'रुकने से खून का बहाव बंद हो जाता है।' },
      source: 'aha',
    },
  ],
};
