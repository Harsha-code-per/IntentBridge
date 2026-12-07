/**
 * The chosen language, shared by every component. It is also the answer language sent to the API,
 * so switching it re-labels the interface and changes the plan's wording in one move.
 */
import { createContext, useContext } from 'react';
import type { Language } from '../../shared/schemas/context';
import { translator, type Translate } from '../config/labels';

/** The language and its translate function. */
export interface LanguageState {
  language: Language;
  setLanguage: (language: Language) => void;
  t: Translate;
}

/** Provided once in App.tsx. */
export const LanguageContext = createContext<LanguageState>({
  language: 'en',
  setLanguage: () => undefined,
  t: translator('en'),
});

/** Reads the current language and its labels. */
export function useLanguage(): LanguageState {
  return useContext(LanguageContext);
}
