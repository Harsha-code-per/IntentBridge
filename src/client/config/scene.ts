/**
 * The message tags caught in the landing page's tangled lifeline: the messy inputs of a real
 * emergency, in three scripts. Positions live in landing.css (one class per id), so this file is
 * only content.
 */

/** One tag caught in the line. */
export interface LifelineTag {
  id: string;
  text: string;
  lang?: string;
}

export const LIFELINE_TAGS: readonly LifelineTag[] = [
  { id: 'voice', text: 'Voice note, 0:14' },
  { id: 'hindi', text: 'पापा बेहोश हैं', lang: 'hi' },
  { id: 'bangla', text: 'শ্বাস নিচ্ছে না', lang: 'bn' },
  { id: 'forward', text: 'Forwarded: toothpaste on the burn' },
  { id: 'bp', text: 'BP 180/110' },
];
