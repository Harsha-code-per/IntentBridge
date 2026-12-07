/** Strategy: unresponsive but breathing (or breathing unknown). Check, then recovery position. */
import type { Protocol } from '../types';

/** Unresponsive, without a report that breathing has stopped. */
export const unresponsive: Protocol = {
  id: 'unresponsive',
  title: { en: 'Unresponsive', hi: 'बेहोश' },
  priority: 2,
  matches: (f) => f.observations.has('unresponsive') && !f.observations.has('not_breathing'),
  severity: 'critical',
  contacts: ['emergency', 'ambulance'],
  steps: [
    {
      id: 'un-call',
      kind: 'call',
      text: { en: 'Call 112 now.', hi: 'अभी 112 पर कॉल करें।' },
      why: {
        en: 'Someone who does not respond needs a hospital.',
        hi: 'जो जवाब नहीं दे रहा, उसे अस्पताल चाहिए।',
      },
      source: 'ircs',
    },
    {
      id: 'un-check',
      kind: 'do',
      text: {
        en: 'Tilt the head back and look, listen and feel for breathing for 10 seconds.',
        hi: 'सिर पीछे झुकाएँ और 10 सेकंड तक साँस देखें, सुनें और महसूस करें।',
      },
      why: {
        en: 'This decides between CPR and the recovery position.',
        hi: 'इससे तय होता है कि CPR देना है या करवट लिटाना है।',
      },
      source: 'ircs',
    },
    {
      id: 'un-recovery',
      kind: 'do',
      text: {
        en: 'If they are breathing, roll them onto their side.',
        hi: 'अगर साँस चल रही है, तो उन्हें करवट लिटा दें।',
      },
      why: {
        en: 'The tongue and vomit cannot block the airway.',
        hi: 'जीभ या उल्टी से साँस का रास्ता बंद नहीं होता।',
      },
      source: 'ircs',
    },
    {
      id: 'un-cpr',
      kind: 'watch',
      text: {
        en: 'If they are not breathing normally, start CPR.',
        hi: 'अगर साँस सामान्य नहीं है, तो CPR शुरू करें।',
      },
      why: { en: 'Gasping is not breathing.', hi: 'हाँफना साँस लेना नहीं है।' },
      source: 'aha',
    },
  ],
};
