import { ETHIOPIC_PUNCTUATION_MAP } from '../tables/fidel.js';
import {
  FIRST_FOURTH_COLLAPSE_MAP,
  HOMOPHONE_MAP,
} from '../tables/homophones.js';
import { toEthiopic } from '../transliterate/toEthiopic.js';
import { toLatin } from '../transliterate/toLatin.js';
import type { ExpandOptions, NormalizeOptions } from '../types.js';
import { detectScript } from './detect.js';

/**
 * Normalizes Amharic or Ge'ez text according to the specified mode and options.
 */
export function normalizeText(
  input: string,
  options: NormalizeOptions = {},
): string {
  if (!input) {
    return input;
  }

  const mode = options.mode ?? 'amharic';
  const defaultRelaxed = mode === 'amharic';
  const homophones = options.homophones ?? defaultRelaxed;
  const collapseFirstFourth = options.collapseFirstFourth ?? defaultRelaxed;
  const normalizePunctuation = options.normalizePunctuation ?? false;
  const lowercase = options.lowercase ?? true;

  let result = '';

  for (const char of input) {
    let ch = char;

    if (homophones) {
      ch = HOMOPHONE_MAP[ch] ?? ch;
    }

    if (collapseFirstFourth) {
      ch = FIRST_FOURTH_COLLAPSE_MAP[ch] ?? ch;
    }

    if (normalizePunctuation) {
      ch = ETHIOPIC_PUNCTUATION_MAP[ch] ?? ch;
    }

    result += ch;
  }

  if (normalizePunctuation) {
    result = result.replace(/ {2,}/g, ' ');
  }

  if (lowercase) {
    result = result.toLowerCase();
  }

  return result;
}

const DOUBLE_CHAR_RE = /([a-z])\1+/gi;

function shiftFirstInSeries(text: string, fromBase: string, toBase: string): string {
  const fromCode = fromBase.codePointAt(0)!;
  const toCode = toBase.codePointAt(0)!;
  let shifted = false;
  let out = '';
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    if (!shifted && cp >= fromCode && cp < fromCode + 7) {
      out += String.fromCodePoint(toCode + (cp - fromCode));
      shifted = true;
    } else {
      out += ch;
    }
  }
  return out;
}

function addLatinSearchVariants(
  latin: string,
  mode: 'amharic' | 'geez',
  addTerm: (term: string) => void,
): void {
  const candidates = new Set<string>([latin]);
  const degeminated = latin.replace(DOUBLE_CHAR_RE, '$1');
  candidates.add(degeminated);
  if (latin.toLowerCase().includes('oo')) {
    candidates.add(degeminated.replace(/oo/gi, 'u'));
    candidates.add(latin.replace(/oo/gi, 'u'));
  }

  // Common English/Latin spelling equivalences in Amharic search:
  // - c (not ch) -> k (carot, avocado), x -> ks (axum)
  // - k -> q (meskel -> mesqel)
  // - all non-initial 'i' dropped for 6th-order epenthetic 'i' (midir -> mdr, tikikil -> tkkl)
  // - 'wu' -> 'w' for 6th-order 'ው' (wuha -> wha -> ውሃ)
  for (const base of Array.from(candidates)) {
    const normalizedLatin = base
      .replace(/x/gi, 'ks')
      .replace(/c(?!h)/gi, 'k')
      .replace(/wu/gi, 'w')
      .replace(/ua/gi, 'wa');
    candidates.add(normalizedLatin);
    candidates.add(normalizedLatin.replace(/(?<=.)i/gi, 'ə'));
    if (normalizedLatin.toLowerCase().includes('k')) {
      const qForm = normalizedLatin.replace(/k/gi, 'q');
      candidates.add(qForm);
      candidates.add(qForm.replace(/(?<=.)i/gi, 'ə'));
    }
    if (normalizedLatin.toLowerCase().includes('q')) {
      const kForm = normalizedLatin.replace(/q/gi, 'k');
      candidates.add(kForm);
      candidates.add(kForm.replace(/(?<=.)i/gi, 'ə'));
    }
  }

  // Single-step vowel & e<->ie (1st vs 5th order) substitutions
  for (const cand of Array.from(candidates)) {
    const lower = cand.toLowerCase();
    for (let i = 0; i < lower.length; i++) {
      const ch = lower[i]!;
      if (ch === 'a' && i > 0) {
        candidates.add(`${cand.slice(0, i)}e${cand.slice(i + 1)}`);
      } else if (ch === 'i' && i > 0) {
        candidates.add(`${cand.slice(0, i)}${cand.slice(i + 1)}`);
      } else if (ch === 'e') {
        candidates.add(`${cand.slice(0, i)}ie${cand.slice(i + 1)}`);
      }
    }
  }

  const pushEthiopic = (eth: string): void => {
    addTerm(normalizeText(eth, { mode }));
    addTerm(eth);
    if (eth.startsWith('ኢ')) {
      const alt = `እ${eth.slice(1)}`;
      addTerm(normalizeText(alt, { mode }));
      addTerm(alt);
    } else if (eth.startsWith('እ')) {
      const alt = `ኢ${eth.slice(1)}`;
      addTerm(normalizeText(alt, { mode }));
      addTerm(alt);
    }
  };

  for (const cand of candidates) {
    const ethiopic = toEthiopic(cand);
    pushEthiopic(ethiopic);
    // Ejective equivalents often typed without distinction in Latin (t->ጠ, ch->ጨ, p->ጰ)
    if (/[\u1270-\u1276]/.test(ethiopic)) {
      pushEthiopic(shiftFirstInSeries(ethiopic, 'ተ', 'ጠ'));
    }
    if (/[\u1278-\u127E]/.test(ethiopic)) {
      pushEthiopic(shiftFirstInSeries(ethiopic, 'ቸ', 'ጨ'));
    }
    if (/[\u1350-\u1356]/.test(ethiopic)) {
      pushEthiopic(shiftFirstInSeries(ethiopic, 'ፐ', 'ጰ'));
    }
  }
}

/**
 * Expands a search query (in Ethiopic or phonetic Latin) into deduplicated
 * normalized candidate terms for search matching.
 */
export function expandSearchTerms(
  query: string,
  options: ExpandOptions = {},
): string[] {
  const trimmed = query.trim();
  if (!trimmed) {
    return [];
  }

  const mode = options.mode ?? 'amharic';
  const includeTransliterations = options.includeTransliterations ?? true;
  const terms = new Set<string>();

  const addTerm = (term: string): void => {
    const clean = term.trim();
    if (clean) {
      terms.add(clean);
    }
  };

  const normalized = normalizeText(trimmed, { mode });
  addTerm(normalized);
  addTerm(trimmed);

  if (includeTransliterations) {
    const script = detectScript(trimmed);
    if (script === 'latin' || script === 'mixed') {
      addLatinSearchVariants(trimmed, mode, addTerm);
    }
    if (script === 'ethiopic' || script === 'mixed') {
      addTerm(toLatin(normalized, { scheme: 'phonetic' }).toLowerCase());
      if (normalized !== trimmed) {
        addTerm(toLatin(trimmed, { scheme: 'phonetic' }).toLowerCase());
      }
    }
  }

  return Array.from(terms);
}
