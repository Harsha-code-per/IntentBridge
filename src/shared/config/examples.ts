/**
 * The one-tap examples on the bridge screen. They are realistic, messy and multilingual, so anyone
 * (including a judge) sees the product work in five seconds. The e2e AI fixtures replay answers
 * for exactly these texts, so the examples and the tests cannot drift apart.
 */
import type { UserContext } from '../schemas/context';

/** One example: a label, the message and the context it comes with. */
export interface Example {
  id: string;
  label: string;
  /** BCP 47 tag of the text, so screen readers pronounce it right. */
  lang: string;
  text: string;
  context: Partial<UserContext>;
}

/** Four examples: stroke (English), road accident (Hinglish), burn with a myth, collapse (Bengali). */
export const EXAMPLES: readonly Example[] = [
  {
    id: 'stroke',
    lang: 'en',
    label: 'Papa can’t lift his arm',
    text: 'Papa is 68. He suddenly can’t lift his right arm and his speech is slurred. He takes Ecosprin 75 and metformin daily.',
    context: { helper: 'family', setting: 'home', onsetMinutesAgo: 40 },
  },
  {
    id: 'accident',
    lang: 'hi-Latn',
    label: 'Bike accident on the highway',
    text: 'Highway pe bike accident hua hai, aadmi behosh hai aur sir se bahut khoon beh raha hai. Helmet abhi bhi pehna hai.',
    context: { helper: 'bystander', setting: 'road', onsetMinutesAgo: 5 },
  },
  {
    id: 'burn',
    lang: 'en',
    label: 'Boiling water burn + a forward',
    text: 'My daughter is 6, she spilled boiling water on her arm. Grandma says to put toothpaste on the burn, is that right?',
    context: { helper: 'family', setting: 'home', onsetMinutesAgo: 2 },
  },
  {
    id: 'collapse',
    lang: 'bn',
    label: 'বাবা অজ্ঞান (Bengali)',
    text: 'বাবা হঠাৎ পড়ে গেছেন, অজ্ঞান, শ্বাস নিচ্ছে না। বয়স 70।',
    context: { helper: 'family', setting: 'home', language: 'bn', onsetMinutesAgo: 1 },
  },
];
