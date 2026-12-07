/**
 * Dangerous first-aid myths that circulate in Indian family groups, each with the reason it harms
 * and an official source. The myth checker flags them in the user's text or forwarded messages,
 * with no network and no AI needed.
 */
import { SOURCES } from '../triage/sources';

/** One myth: how to spot it and what to say. */
export interface Myth {
  /** Any of these phrases flags the myth. */
  patterns: readonly RegExp[];
  title: string;
  detail: string;
  source: { name: string; url: string };
}

/** The myth table. */
export const MYTHS: readonly Myth[] = [
  {
    patterns: [
      /(?:toothpaste|butter|ghee|oil|ice).{0,30}burn/i,
      /burn.{0,30}(?:toothpaste|butter|ghee|oil|ice)/i,
    ],
    title: 'Myth: toothpaste, butter, oil or ice on a burn',
    detail: 'These trap heat and cause infection. Use cool running water for 20 minutes.',
    source: SOURCES['who-burns'],
  },
  {
    patterns: [
      /(?:suck|cut|tie|tourniquet|tight band).{0,30}(?:snake|venom)/i,
      /(?:snake|venom).{0,30}(?:suck|cut|tie|tourniquet)/i,
    ],
    title: 'Myth: cut, suck or tie a snakebite',
    detail: 'This spreads damage and wastes time. Keep the limb still and go for antivenom.',
    source: SOURCES['who-snake'],
  },
  {
    patterns: [
      /(?:spoon|chappal|shoe|onion|key).{0,30}(?:mouth|fits?|seizure|mirgi)/i,
      /(?:fits?|seizure|mirgi).{0,40}(?:spoon|chappal|shoe|onion|key)/i,
    ],
    title: 'Myth: put something in the mouth or make them smell a shoe during fits',
    detail:
      'It breaks teeth and blocks breathing. Clear the space and turn them on their side after.',
    source: SOURCES.ircs,
  },
  {
    patterns: [
      /(?:make|making|induce).{0,20}vomit/i,
      /(?:poison|swallow).{0,30}(?:milk|salt water)/i,
    ],
    title: 'Myth: make them vomit, or give milk or salt water, after poisoning',
    detail: 'Vomit can burn twice and enter the lungs. Call the poison helpline 1800-116-117.',
    source: SOURCES.ircs,
  },
  {
    patterns: [
      /(?:give|pour).{0,20}(?:water|drink).{0,30}(?:unconscious|behosh|fainted)/i,
      /(?:unconscious|behosh|fainted).{0,30}(?:give|pour).{0,20}(?:water|drink)/i,
    ],
    title: 'Myth: give water to someone unconscious',
    detail: 'They can choke. Nothing by mouth; turn them on their side if they are breathing.',
    source: SOURCES.ircs,
  },
  {
    patterns: [/cough.{0,20}cpr/i],
    title: 'Myth: "cough CPR" for a heart attack',
    detail: 'Widely forwarded but not supported. Call 108, rest, and chew aspirin if not allergic.',
    source: SOURCES.aha,
  },
];
