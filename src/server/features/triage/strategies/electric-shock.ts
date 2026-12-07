/** Strategy: electric shock. Power off before touching. Source: Indian First Aid Manual. */
import type { Protocol } from '../types';

/** Electric shock or electrocution. */
export const electricShock: Protocol = {
  id: 'electric-shock',
  title: { en: 'Electric shock', hi: 'बिजली का झटका' },
  priority: 1,
  matches: (f) => f.observations.has('electric_shock'),
  severity: 'critical',
  contacts: ['emergency', 'fire'],
  steps: [
    {
      id: 'el-power',
      kind: 'avoid',
      text: {
        en: 'Do not touch them until the power is off. Switch off the mains or push them free with dry wood.',
        hi: 'बिजली बंद होने तक उन्हें न छुएँ। मेन स्विच बंद करें या सूखी लकड़ी से अलग करें।',
      },
      why: { en: 'The current can pass into you.', hi: 'करंट आप में भी आ सकता है।' },
      source: 'ircs',
    },
    {
      id: 'el-call',
      kind: 'call',
      text: { en: 'Call 112.', hi: '112 पर कॉल करें।' },
      why: {
        en: 'Shocks can upset the heart rhythm hours later.',
        hi: 'झटके से घंटों बाद भी दिल की धड़कन बिगड़ सकती है।',
      },
      source: 'ircs',
    },
    {
      id: 'el-breathing',
      kind: 'watch',
      text: {
        en: 'Check breathing. If they are not breathing, start CPR.',
        hi: 'साँस देखें। साँस नहीं चल रही तो CPR शुरू करें।',
      },
      why: { en: 'Electricity can stop the heart.', hi: 'बिजली से दिल रुक सकता है।' },
      source: 'aha',
    },
    {
      id: 'el-burns',
      kind: 'do',
      text: {
        en: 'Cool any burns under running water for 20 minutes.',
        hi: 'जले हिस्सों को 20 मिनट बहते पानी में ठंडा करें।',
      },
      why: {
        en: 'Electrical burns are deeper than they look.',
        hi: 'बिजली से जलना दिखने से ज़्यादा गहरा होता है।',
      },
      source: 'who-burns',
    },
  ],
};
