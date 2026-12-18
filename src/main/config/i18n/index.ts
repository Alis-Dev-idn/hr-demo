import { en } from './en';
import { id } from './id';
import type { Locale, TranslationSchema } from './types';

export const DEFAULT_LOCALE: Locale = 'id';
export const LOCALE_STORAGE_KEY = 'hr_locale';

export const SUPPORTED_LOCALES: ReadonlyArray<{ code: Locale; label: string }> = [
  { code: 'id', label: 'ID' },
  { code: 'en', label: 'EN' },
];

export const dictionaries: Record<Locale, TranslationSchema> = {
  id,
  en,
};

export type { Locale, TranslationSchema };
