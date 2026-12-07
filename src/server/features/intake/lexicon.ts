/**
 * The rules extractor's vocabulary: English, Hindi (Devanagari and Hinglish) and Bengali phrases
 * for each observation and risk factor. It runs on every request, so the plan never depends on the
 * AI being up, and it catches signs the model might miss (the engine takes the union).
 */
import type { ObservationId, RiskFactorId } from '../../../shared/schemas/situation';

/** Phrase pattern per observation. */
export const OBSERVATION_PATTERNS: Readonly<Record<ObservationId, RegExp>> = {
  unresponsive:
    /unconscious|unresponsive|not responding|collapsed|fainted|passed out|बेहोश|behosh|অজ্ঞান|জ্ঞান নেই/i,
  not_breathing:
    /not breathing|stopped breathing|no breath|साँस नहीं|सांस नहीं|saans nahi|শ্বাস নিচ্ছে না/i,
  chest_pain:
    /chest pain|pain in (?:his|her|my) chest|chest (?:tight|pressure)|सीने में दर्द|छाती में दर्द|seene me(?:in)? dard|বুকে ব্যথা/i,
  face_droop:
    /face (?:is )?droop|droop(?:ing|y)? face|mouth (?:droop|twisted)|मुँह टेढ़ा|muh tedha|মুখ বেঁকে/i,
  arm_weakness:
    /arm (?:is )?(?:weak|numb)|can'?t (?:lift|raise) (?:his|her|my) arm|हाथ (?:कमज़ोर|सुन्न)|হাত অবশ/i,
  speech_difficulty:
    /slurr|can'?t speak|speech (?:is )?(?:slurred|unclear)|बोल नहीं पा|ज़ुबान लड़खड़ा|কথা জড়িয়ে/i,
  heavy_bleeding:
    /bleeding (?:heavily|a lot|badly|profusely)|lots of blood|blood (?:everywhere|won'?t stop)|बहुत खून|bahut khoon|রক্ত পড়ছে/i,
  choking: /chok(?:ing|ed)|stuck in (?:his|her|my) throat|गले में (?:कुछ )?फँस|গলায় আটকে/i,
  breathing_difficulty:
    /(?:difficulty|trouble|hard to) breath|breathless|short of breath|wheez|साँस (?:लेने में|फूल)|শ্বাসকষ্ট/i,
  burn: /\bburn(?:t|ed|s)?\b|scald|जल गय|जल गई|পুড়ে/i,
  poison_ingested:
    /poison|overdose|pesticide|drank (?:acid|kerosene|phenyl)|swallowed (?:pills|tablets|acid)|ज़हर|जहर|zeher|বিষ/i,
  vehicle_collision:
    /accident|crash|collision|hit by (?:a )?(?:car|bus|truck|bike)|एक्सीडेंट|दुर्घटना|দুর্ঘটনা/i,
  head_injury: /head (?:injury|wound)|hit (?:his|her|my) head|सिर (?:में|पर) चोट|মাথায় আঘাত/i,
  heat_exposure: /heat ?stroke|sun ?stroke|in the (?:sun|heat)|लू लग|loo lag|হিটস্ট্রোক/i,
  floodwater: /flood|water (?:is )?rising|बाढ़|पानी भर|বন্যা/i,
  electric_shock: /electric(?:al)? shock|electrocut|करंट|current lag|বিদ্যুৎ/i,
  snake_bite: /snake ?bite|bitten by a snake|साँप|सांप|saanp|সাপ/i,
  seizure: /seizure|\bfits\b|having a fit|convuls|मिर्गी|दौरा|খিঁচুনি/i,
};

/** Phrase pattern per stated risk factor (medicines and age add more, see triage/facts.ts). */
export const RISK_PATTERNS: Readonly<Record<RiskFactorId, RegExp>> = {
  child: /\b(?:baby|child|kid|toddler|infant|son|daughter)\b|बच्चा|बच्ची|শিশু/i,
  elderly:
    /\b(?:grandfather|grandmother|grandpa|grandma|elderly|old (?:man|woman))\b|दादा|दादी|नाना|नानी|বৃদ্ধ/i,
  pregnant: /pregnan|गर्भवती|গর্ভবতী/i,
  diabetic: /diabet|sugar patient|शुगर|ডায়াবেটিস/i,
  heart_disease: /heart (?:patient|disease|problem)|bypass|stent|दिल की बीमारी/i,
  blood_thinner: /blood thinner|खून पतला/i,
  asthma: /asthma|दमा|হাঁপানি/i,
  aspirin_allergy: /allergic to aspirin|aspirin allergy/i,
};

/** Age phrases: "72 years", "72 yrs", "72 साल", "72 বছর". */
export const AGE_PATTERN = /(\d{1,3})\s*(?:-\s*)?(?:years?|yrs?|y\/o|year-old|साल|বছর)/i;

/** "allergic to X" and "X allergy". */
export const ALLERGY_PATTERN = /allergic to ([a-z][a-z-]{2,30})|([a-z][a-z-]{2,30}) allergy/gi;
