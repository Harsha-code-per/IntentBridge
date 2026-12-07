/** Strategy: the safe default when no specific protocol matches. Always last in the registry. */
import type { Protocol } from '../types';

/** Matches anything; used only when nothing more specific does. */
export const general: Protocol = {
  id: 'general',
  title: { en: 'Stay with them and watch', hi: 'उनके साथ रहें और ध्यान रखें' },
  priority: 99,
  matches: () => true,
  severity: 'advice',
  contacts: ['emergency', 'ambulance'],
  steps: [
    {
      id: 'ge-call',
      kind: 'call',
      text: {
        en: 'If you are unsure or it gets worse, call 112.',
        hi: 'अगर पक्का न हो या हालत बिगड़े, तो 112 पर कॉल करें।',
      },
      why: {
        en: 'Dispatchers would rather come early than late.',
        hi: 'मदद देर से आने से बेहतर है जल्दी आए।',
      },
      source: 'ircs',
    },
    {
      id: 'ge-stay',
      kind: 'do',
      text: {
        en: 'Stay with the person and keep them comfortable.',
        hi: 'व्यक्ति के साथ रहें और उन्हें आराम से रखें।',
      },
      why: { en: 'Changes are noticed early.', hi: 'बदलाव जल्दी पता चलते हैं।' },
      source: 'ircs',
    },
    {
      id: 'ge-watch',
      kind: 'watch',
      text: {
        en: 'Watch their breathing and alertness; note the time anything changes.',
        hi: 'उनकी साँस और होश पर नज़र रखें; कुछ बदले तो समय लिखें।',
      },
      why: { en: 'Doctors need the timeline.', hi: 'डॉक्टर को घटनाओं का समय चाहिए।' },
      source: 'ircs',
    },
  ],
};
