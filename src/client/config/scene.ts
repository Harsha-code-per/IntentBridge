/**
 * The landing scene's fragments: the messy inputs of a real emergency (voice notes, forwards,
 * prescriptions, alerts, photos, three scripts) that the tag turns into steps. Positions live in
 * landing.css (one class per id), so this file is only content.
 */

/** How a fragment is drawn. */
export type FragmentKind = 'voice' | 'chat' | 'slip' | 'alert' | 'photo' | 'note' | 'pin';

/** One floating fragment. */
export interface Fragment {
  id: string;
  kind: FragmentKind;
  lines: readonly string[];
  lang?: string;
}

export const FRAGMENTS: readonly Fragment[] = [
  { id: 'voice', kind: 'voice', lines: ['Voice note, 0:14'] },
  { id: 'forward', kind: 'chat', lines: ['Forwarded many times', 'Put toothpaste on the burn'] },
  { id: 'rx', kind: 'slip', lines: ['Tab. Ecosprin 75 OD', 'Tab. Glycomet 500 BD'] },
  { id: 'heat', kind: 'alert', lines: ['Heat alert', 'Feels like 44 °C'] },
  { id: 'traffic', kind: 'alert', lines: ['NH48', 'Collision, lane 2 blocked'] },
  { id: 'photo', kind: 'photo', lines: ['IMG_2041.jpg'] },
  { id: 'hindi', kind: 'note', lines: ['पापा बेहोश हैं'], lang: 'hi' },
  { id: 'bangla', kind: 'note', lines: ['শ্বাস নিচ্ছে না'], lang: 'bn' },
  { id: 'viral', kind: 'chat', lines: ['Viral', 'Onion cures snakebite'] },
  { id: 'bp', kind: 'slip', lines: ['BP 180/110'] },
  { id: 'onset', kind: 'note', lines: ['Started 21:40'] },
  { id: 'pin', kind: 'pin', lines: ['AIIMS', '2.4 km'] },
];
