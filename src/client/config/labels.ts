/**
 * Picks the interface copy for a language and fills {placeholders}. The chosen answer language
 * also switches the interface, so a Bengali speaker sees Bengali everywhere.
 */
import type { Language } from '../../shared/schemas/context';
import { bn } from './labels/bn';
import { en, type LabelKey, type Labels } from './labels/en';
import { hi } from './labels/hi';

const BY_LANGUAGE: Readonly<Record<Language, Labels>> = { en, hi, bn };

/** Native names for the language picker, each shown in its own script. */
export const LANGUAGE_NAMES: Readonly<Record<Language, string>> = {
  en: 'English',
  hi: 'हिन्दी',
  bn: 'বাংলা',
};

/** The languages in switcher order (kept here so the header needs no schema library). */
export const LANGUAGE_ORDER: readonly Language[] = ['en', 'hi', 'bn'];

/** A translate function bound to one language. */
export type Translate = (
  key: LabelKey,
  values?: Readonly<Record<string, string | number>>,
) => string;

/** Returns `t(key, values)` for `language`. */
export function translator(language: Language): Translate {
  const labels = BY_LANGUAGE[language];
  return (key, values = {}) =>
    labels[key].replace(/\{(\w+)\}/g, (match, name: string) =>
      name in values ? String(values[name]) : match,
    );
}
