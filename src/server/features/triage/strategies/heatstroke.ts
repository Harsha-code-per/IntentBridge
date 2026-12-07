/** Strategy: heat illness. Cool first, fast. Source: NDMA heat wave guidance. */
import type { Protocol } from '../types';

/** Collapse or illness after heat exposure. */
export const heatstroke: Protocol = {
  id: 'heatstroke',
  title: { en: 'Heat illness', hi: 'लू लगना' },
  priority: 5,
  matches: (f) => f.observations.has('heat_exposure'),
  severity: 'urgent',
  contacts: ['ambulance', 'emergency'],
  window: {
    minutes: 30,
    label: { en: 'Cool the body within 30 minutes', hi: '30 मिनट में शरीर ठंडा करें' },
  },
  steps: [
    {
      id: 'he-shade',
      kind: 'do',
      text: { en: 'Move them into shade or a cool room.', hi: 'उन्हें छाँव या ठंडे कमरे में ले जाएँ।' },
      why: { en: 'Stop the heat gain first.', hi: 'पहले गर्मी बढ़ना रोकें।' },
      source: 'ndma-heat',
    },
    {
      id: 'he-cool',
      kind: 'do',
      text: {
        en: 'Wet the skin and fan them; put cold packs on the neck, armpits and groin.',
        hi: 'त्वचा गीली करें और हवा करें; गर्दन, बगल और जाँघ के जोड़ पर ठंडी पट्टी रखें।',
      },
      why: {
        en: 'Evaporation and big blood vessels cool fastest.',
        hi: 'भाप बनने और बड़ी नसों से सबसे जल्दी ठंडक मिलती है।',
      },
      source: 'ndma-heat',
    },
    {
      id: 'he-fluids',
      kind: 'do',
      text: {
        en: 'If fully awake, give sips of water or ORS.',
        hi: 'अगर पूरी तरह होश में हैं, तो पानी या ORS घूँट-घूँट दें।',
      },
      why: { en: 'Replaces lost salt and water.', hi: 'खोया नमक और पानी वापस मिलता है।' },
      source: 'ndma-heat',
    },
    {
      id: 'he-call',
      kind: 'call',
      text: {
        en: 'Call 108 if they are confused, vomiting or have stopped sweating.',
        hi: 'अगर वे उलझन में हैं, उल्टी कर रहे हैं या पसीना बंद है, तो 108 पर कॉल करें।',
      },
      why: {
        en: 'These are signs of heatstroke, which can kill.',
        hi: 'ये लू के गंभीर लक्षण हैं, जो जानलेवा हो सकते हैं।',
      },
      source: 'ndma-heat',
    },
  ],
};
