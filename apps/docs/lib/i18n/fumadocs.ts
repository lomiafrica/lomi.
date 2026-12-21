/* @proprietary license */

import { defineI18n } from 'fumadocs-core/i18n';

/**
 * Five platform languages. `hideLocale: 'always'` keeps public URLs free of a locale
 * segment; locale is selected via the `lomi.language` cookie in server components.
 * Missing locale MDX falls back to English.
 */
export const fumadocsI18n = defineI18n({
  defaultLanguage: 'en',
  languages: ['en', 'fr', 'es', 'pt', 'zh'],
  hideLocale: 'always',
  parser: 'dot',
  fallbackLanguage: 'en',
});
