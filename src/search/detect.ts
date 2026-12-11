import {
  ETHIOPIC_PUNCTUATION_SET,
  isEthiopicCodePoint,
} from '../tables/fidel.js';
import type { ScriptType } from '../types.js';

const LATIN_CHAR_RE = /\p{Script=Latin}/u;
const PUNCTUATION_RE = /[\p{P}]/gu;

/**
 * Detects the dominant script of the given text.
 * Returns `'ethiopic'`, `'latin'`, `'mixed'`, or `'other'`.
 */
export function detectScript(text: string): ScriptType {
  let hasEthiopic = false;
  let hasLatin = false;

  for (const char of text) {
    const cp = char.codePointAt(0)!;
    if (isEthiopicCodePoint(cp) && !ETHIOPIC_PUNCTUATION_SET.has(char)) {
      hasEthiopic = true;
    } else if (LATIN_CHAR_RE.test(char)) {
      hasLatin = true;
    }
    if (hasEthiopic && hasLatin) {
      return 'mixed';
    }
  }

  if (hasEthiopic) {
    return 'ethiopic';
  }
  if (hasLatin) {
    return 'latin';
  }
  return 'other';
}

/**
 * Returns `true` if the text contains Ethiopic characters and no Latin characters.
 */
export function isEthiopic(text: string): boolean {
  return detectScript(text) === 'ethiopic';
}

/**
 * Strips both Ethiopic and standard punctuation from text while preserving word boundaries.
 */
export function stripPunctuation(text: string): string {
  if (!text) {
    return text;
  }

  let out = '';
  for (const char of text) {
    if (char === '፡' || char === '፨') {
      out += ' ';
    } else if (ETHIOPIC_PUNCTUATION_SET.has(char)) {
      continue;
    } else {
      out += char;
    }
  }

  return out
    .replace(PUNCTUATION_RE, '')
    .replace(/\s+/g, ' ')
    .trim();
}
