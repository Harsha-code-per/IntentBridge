/** Strategy: road accident or head injury. Golden hour; protect the neck. Source: WHO, Indian First Aid Manual. */
import type { Protocol } from '../types';

/** Vehicle collision or a blow to the head. */
export const roadAccident: Protocol = {
  id: 'road-accident',
  title: { en: 'Road accident or head injury', hi: 'सड़क दुर्घटना या सिर में चोट' },
  priority: 1,
  matches: (f) => f.observations.has('vehicle_collision') || f.observations.has('head_injury'),
  severity: 'critical',
  contacts: ['emergency', 'ambulance'],
  window: {
    minutes: 60,
    label: { en: 'The golden hour for trauma care', hi: 'चोट के इलाज का गोल्डन आवर' },
  },
  steps: [
    {
      id: 'ra-safe',
      kind: 'do',
      text: {
        en: 'Make the scene safe: hazard lights on, stand clear of traffic.',
        hi: 'जगह सुरक्षित करें: हैज़र्ड लाइट जलाएँ, ट्रैफ़िक से दूर रहें।',
      },
      why: { en: 'A second crash hurts more people.', hi: 'दूसरी टक्कर से और लोग घायल होते हैं।' },
      source: 'who-road',
    },
    {
      id: 'ra-call',
      kind: 'call',
      text: {
        en: 'Call 112 and give the nearest landmark.',
        hi: '112 पर कॉल करें और पास की पहचान वाली जगह बताएँ।',
      },
      why: { en: 'A clear location saves minutes.', hi: 'साफ़ पता बताने से मिनट बचते हैं।' },
      source: 'who-road',
    },
    {
      id: 'ra-neck',
      kind: 'avoid',
      text: {
        en: 'Do not move them or take off a helmet unless there is fire or danger.',
        hi: 'आग या खतरा न हो तो उन्हें न हिलाएँ और हेलमेट न उतारें।',
      },
      why: { en: 'Moving can injure the spine.', hi: 'हिलाने से रीढ़ को चोट लग सकती है।' },
      source: 'ircs',
    },
    {
      id: 'ra-bleeding',
      kind: 'do',
      text: {
        en: 'Press firmly on any bleeding, keep them warm and talking.',
        hi: 'खून बहे तो ज़ोर से दबाएँ, उन्हें गरम रखें और बात करते रहें।',
      },
      why: {
        en: 'Blood loss and shock are the early killers.',
        hi: 'खून बहना और शॉक सबसे पहले जान लेते हैं।',
      },
      source: 'ircs',
    },
  ],
};
