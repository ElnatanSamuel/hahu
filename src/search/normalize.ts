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

const WA_SHIFT_MAP: Readonly<Record<string, string>> = {
  'ቷ': 'ጧ',
  'ቿ': 'ጯ',
  'ፗ': 'ጷ',
};

function shiftInSeries(
  text: string,
  fromBase: string,
  toBase: string,
  shiftAll = false,
): string {
  const fromCode = fromBase.codePointAt(0)!;
  const toCode = toBase.codePointAt(0)!;
  let shifted = false;
  let out = '';
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    const waTarget = cp === fromCode ? undefined : WA_SHIFT_MAP[ch];
    if ((shiftAll || !shifted) && cp >= fromCode && cp < fromCode + 7) {
      out += String.fromCodePoint(toCode + (cp - fromCode));
      shifted = true;
    } else if (
      (shiftAll || !shifted) &&
      waTarget !== undefined &&
      ((fromBase === 'ተ' && ch === 'ቷ') ||
        (fromBase === 'ቸ' && ch === 'ቿ') ||
        (fromBase === 'ፐ' && ch === 'ፗ'))
    ) {
      out += waTarget;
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
    if (normalizedLatin.toLowerCase().includes('wo')) {
      candidates.add(normalizedLatin.replace(/wo/gi, 'we'));
    }
    if (normalizedLatin.toLowerCase().includes('ph')) {
      candidates.add(normalizedLatin.replace(/ph/gi, 'p'));
    }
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

  // Single-step vowel & e<->ie (1st vs 5th order) substitutions on short single-word bases
  if (!latin.includes(' ') && latin.length <= 20) {
    const primaryBases = Array.from(candidates).slice(0, 3);
    for (const cand of primaryBases) {
      if (candidates.size >= 40) {
        break;
      }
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
        if (candidates.size >= 40) {
          break;
        }
      }
    }
  }

  const seenEthiopic = new Set<string>();
  const pushEthiopic = (eth: string): void => {
    if (seenEthiopic.has(eth)) {
      return;
    }
    seenEthiopic.add(eth);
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
    if (/[\u1270-\u1276ቷ]/.test(ethiopic)) {
      const first = shiftInSeries(ethiopic, 'ተ', 'ጠ', false);
      pushEthiopic(first);
      pushEthiopic(shiftInSeries(ethiopic, 'ተ', 'ጠ', true));
    }
    if (/[\u1278-\u127Eቿ]/.test(ethiopic)) {
      const first = shiftInSeries(ethiopic, 'ቸ', 'ጨ', false);
      pushEthiopic(first);
      pushEthiopic(shiftInSeries(ethiopic, 'ቸ', 'ጨ', true));
    }
    if (/[\u1350-\u1356ፗ]/.test(ethiopic)) {
      const first = shiftInSeries(ethiopic, 'ፐ', 'ጰ', false);
      pushEthiopic(first);
      pushEthiopic(shiftInSeries(ethiopic, 'ፐ', 'ጰ', true));
    }
  }
}

function addEthiopicLatinVariants(
  latin: string,
  addTerm: (term: string) => void,
): void {
  const variants = new Set<string>([latin]);
  const plain = latin.replace(/['’`]/g, '');
  if (plain !== latin) {
    variants.add(plain);
  }

  // Initial i <-> e (e.g. 'ityopya' <-> 'etyopya', 'enjera' <-> 'injera')
  for (const base of Array.from(variants)) {
    if (base.startsWith('i')) {
      variants.add(`e${base.slice(1)}`);
    } else if (base.startsWith('e')) {
      variants.add(`i${base.slice(1)}`);
    }
  }

  // Palatal glide Cy[aou] <-> Ci[aou] after a consonant (e.g. 'tyo' -> 'tio', 'pya' -> 'pia', 'rya' -> 'ria')
  for (const base of Array.from(variants)) {
    const glide = base.replace(/(?<=[bcdfghjklmnpqrstvwxz])y([aou])/g, 'i$1');
    if (glide !== base) {
      variants.add(glide);
    }
  }

  // Common Latin digraph / consonant equivalences (t <-> th, q <-> k)
  for (const base of Array.from(variants)) {
    if (base.includes('t') && !base.includes('th')) {
      variants.add(base.replace(/t/g, 'th'));
    }
    if (base.includes('q')) {
      variants.add(base.replace(/q/g, 'k'));
    }
  }

  for (const v of variants) {
    addTerm(v);
  }
}

const AMHARIC_PROCLITIC_PREFIXES = ['ስለ', 'እንደ', 'ወደ', 'የ', 'በ', 'ለ', 'ከ'] as const;

function extractEthiopicStems(word: string): string[] {
  if (!word || /\s/.test(word)) {
    return [];
  }
  const stems = new Set<string>();

  const stripAffixes = (w: string): void => {
    // Plural -oCH (C_7 + ች -> C_6, e.g., ቤቶች -> ቤት, ሀገሮች -> ሀገር)
    const chars = Array.from(w);
    if (chars.length >= 3 && chars[chars.length - 1] === 'ች') {
      const penult = chars[chars.length - 2]!;
      const cp = penult.codePointAt(0)!;
      // Check 7th-order Ethiopic syllables (base + 6 where base is multiple of 8 in U+1200..U+1357)
      if (cp >= 0x1200 && cp <= 0x1357 && (cp - 0x1200) % 8 === 6) {
        const sixthOrder = String.fromCodePoint(cp - 1);
        const singular = chars.slice(0, -2).join('') + sixthOrder;
        if (Array.from(singular).length >= 2) {
          stems.add(singular);
        }
      }
      if (chars[chars.length - 2] === 'ዎ' && chars.length >= 3) {
        const singularW = `${chars.slice(0, -2).join('')}ው`;
        if (Array.from(singularW).length >= 2) {
          stems.add(singularW);
        }
      }
    }

    // Trailing conjunction/object suffixes (-ን, -ም, -ና)
    const last = chars[chars.length - 1];
    if (chars.length >= 3 && (last === 'ን' || last === 'ም' || last === 'ና')) {
      stems.add(chars.slice(0, -1).join(''));
    }
  };

  stripAffixes(word);

  for (const prefix of AMHARIC_PROCLITIC_PREFIXES) {
    if (word.startsWith(prefix)) {
      const rest = word.slice(prefix.length);
      if (Array.from(rest).length >= 2) {
        stems.add(rest);
        stripAffixes(rest);
      }
    }
  }

  return Array.from(stems);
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
      const candidates = [normalized];
      if (normalized !== trimmed) {
        candidates.push(trimmed);
      }
      if (mode === 'amharic') {
        for (const stem of extractEthiopicStems(normalized)) {
          addTerm(stem);
          candidates.push(stem);
        }
      }
      for (const item of candidates) {
        const baseLatin = toLatin(item, {
          scheme: 'phonetic',
          epentheticVowel: false,
        }).toLowerCase();
        addEthiopicLatinVariants(baseLatin, addTerm);
        addTerm(
          toLatin(item, {
            scheme: 'phonetic',
            epentheticVowel: true,
          }).toLowerCase(),
        );
      }
    }
  }

  return Array.from(terms);
}
