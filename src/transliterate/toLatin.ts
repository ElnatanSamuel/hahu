import {
  ETHIOPIC_PUNCTUATION_MAP,
  FIDEL_INFO_MAP,
} from '../tables/fidel.js';
import type { ToLatinOptions } from '../types.js';

/**
 * Converts Ethiopic Fidel text into readable Latin using either `'phonetic'` (default)
 * or `'sera'` romanization.
 */
export function toLatin(input: string, options: ToLatinOptions = {}): string {
  if (!input) {
    return input;
  }

  const scheme = options.scheme ?? 'phonetic';
  const epentheticVowel =
    scheme === 'phonetic' && (options.epentheticVowel ?? true);
  const chars = Array.from(input);
  let result = '';

  for (let i = 0; i < chars.length; i++) {
    const char = chars[i]!;
    const info = FIDEL_INFO_MAP.get(char);
    if (info) {
      result += scheme === 'sera' ? info.sera : info.phonetic;
      if (epentheticVowel && info.isSixthOrder) {
        const nextChar = chars[i + 1];
        const nextInfo = nextChar ? FIDEL_INFO_MAP.get(nextChar) : undefined;
        if (nextInfo && !(nextChar! >= '\u12E8' && nextChar! <= '\u12EE')) {
          const prevChar = chars[i - 1];
          const afterNextChar = chars[i + 2];
          const isWordFinalCoda =
            prevChar !== undefined &&
            FIDEL_INFO_MAP.has(prevChar) &&
            Boolean(nextInfo.isSixthOrder) &&
            (afterNextChar === undefined || !FIDEL_INFO_MAP.has(afterNextChar));
          if (!isWordFinalCoda) {
            result += 'i';
          }
        }
      }
      continue;
    }

    const punct = ETHIOPIC_PUNCTUATION_MAP[char];
    if (punct !== undefined) {
      result += punct;
      continue;
    }

    result += char;
  }

  return result;
}

/**
 * Transliterates Ethiopic or mixed text into a lowercase hyphen-separated ASCII URL slug.
 */
export function toSlug(input: string): string {
  if (!input) {
    return '';
  }

  const latin = toLatin(input, { scheme: 'phonetic' });
  return latin
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
