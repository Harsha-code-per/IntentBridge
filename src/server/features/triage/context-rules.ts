/**
 * Context rules: extra steps that depend on WHO is helping, WHERE, and the patient's background.
 * This is where "the same message, a different plan" comes from. Each rule is a small strategy;
 * `first` rules go before the protocol steps, the rest after.
 */
import type { UserContext } from '../../../shared/schemas/context';
import type { ObservationId } from '../../../shared/schemas/situation';
import type { Facts, StepTemplate } from './types';

/** One context-dependent step. */
export interface ContextRule {
  applies(facts: Facts, context: UserContext): boolean;
  first: boolean;
  step: StepTemplate;
}

const INJURIES: readonly ObservationId[] = ['heavy_bleeding', 'head_injury', 'vehicle_collision'];

const injured = (f: Facts): boolean => INJURIES.some((o) => f.observations.has(o));

/** Signs that mean nothing may be given by mouth (choking risk, or a stroke that affects swallowing). */
export const NOTHING_BY_MOUTH: readonly ObservationId[] = [
  'unresponsive',
  'not_breathing',
  'choking',
  'seizure',
  'face_droop',
  'arm_weakness',
  'speech_difficulty',
  'poison_ingested',
];

const mouthSafe = (f: Facts): boolean => !NOTHING_BY_MOUTH.some((o) => f.observations.has(o));

/** All context rules, in display order. */
export const CONTEXT_RULES: readonly ContextRule[] = [
  {
    applies: (_f, c) => c.setting === 'remote',
    first: true,
    step: {
      id: 'cx-remote',
      kind: 'call',
      text: {
        en: 'You are far from a hospital: call 108 now AND arrange a vehicle in case the ambulance is far.',
        hi: 'आप अस्पताल से दूर हैं: अभी 108 पर कॉल करें और साथ में गाड़ी का इंतज़ाम भी करें।',
      },
      why: {
        en: 'Rural ambulances can take longer; a backup saves time.',
        hi: 'गाँव में एम्बुलेंस देर से आ सकती है; दूसरा इंतज़ाम समय बचाता है।',
      },
      source: 'ircs',
    },
  },
  {
    applies: (f, c) => c.setting === 'road' && !f.observations.has('vehicle_collision'),
    first: true,
    step: {
      id: 'cx-road',
      kind: 'do',
      text: {
        en: 'On a road: switch on hazard lights and keep everyone off the carriageway.',
        hi: 'सड़क पर: हैज़र्ड लाइट जलाएँ और सबको सड़क से दूर रखें।',
      },
      why: { en: 'Traffic is the next danger.', hi: 'ट्रैफ़िक अगला खतरा है।' },
      source: 'who-road',
    },
  },
  {
    applies: (_f, c) => c.helper === 'self',
    first: false,
    step: {
      id: 'cx-alone',
      kind: 'do',
      text: {
        en: 'If you are alone: share your live location with family and unlock the door for responders.',
        hi: 'अगर आप अकेले हैं: परिवार को अपनी लाइव लोकेशन भेजें और मदद के लिए दरवाज़ा खोल दें।',
      },
      why: {
        en: 'Help reaches you even if you cannot speak later.',
        hi: 'बाद में बोल न पाएँ तब भी मदद पहुँच सके।',
      },
      source: 'ircs',
    },
  },
  {
    applies: (f) => f.risks.has('pregnant'),
    first: false,
    step: {
      id: 'cx-pregnant',
      kind: 'do',
      text: {
        en: 'She is pregnant: tell the dispatcher, and lay her on her left side if she must lie down.',
        hi: 'वह गर्भवती है: डिस्पैचर को बताएँ, और लिटाना हो तो बाईं करवट लिटाएँ।',
      },
      why: {
        en: 'The left side keeps blood flowing to the baby.',
        hi: 'बाईं करवट से बच्चे तक खून पहुँचता रहता है।',
      },
      source: 'ircs',
    },
  },
  {
    applies: (f) => f.risks.has('blood_thinner') && injured(f),
    first: false,
    step: {
      id: 'cx-thinner',
      kind: 'watch',
      text: {
        en: 'They take a blood thinner: tell the doctor, because bleeding inside the head can appear hours later.',
        hi: 'वे खून पतला करने की दवा लेते हैं: डॉक्टर को बताएँ, सिर के अंदर खून घंटों बाद दिख सकता है।',
      },
      why: {
        en: 'Blood thinners make every injury bleed more.',
        hi: 'ऐसी दवा से हर चोट में ज़्यादा खून बहता है।',
      },
      source: 'ircs',
    },
  },
  {
    applies: (f) => f.risks.has('diabetic') && mouthSafe(f),
    first: false,
    step: {
      id: 'cx-sugar',
      kind: 'do',
      text: {
        en: 'They are diabetic: if awake and able to swallow, give a sugary drink in case sugar is low.',
        hi: 'उन्हें डायबिटीज़ है: होश में हों और निगल सकें तो मीठा पेय दें, शुगर कम हो सकती है।',
      },
      why: {
        en: 'Low sugar mimics many emergencies and is quick to fix.',
        hi: 'कम शुगर कई इमरजेंसी जैसी लगती है और जल्दी ठीक होती है।',
      },
      source: 'ircs',
    },
  },
];
