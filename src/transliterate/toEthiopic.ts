import type { ToEthiopicOptions } from '../types.js';

interface ConsonantEntry {
  readonly base: string;
  readonly wa?: string;
  readonly labiovelarBase?: string;
}

const PHONETIC_CONSONANTS: Readonly<Record<string, ConsonantEntry>> = {
  sh: { base: 'ሸ', wa: 'ሿ' },
  ch: { base: 'ቸ', wa: 'ቿ' },
  ny: { base: 'ኘ', wa: 'ኟ' },
  gn: { base: 'ኘ', wa: 'ኟ' },
  ts: { base: 'ጸ', wa: 'ጿ' },
  zh: { base: 'ዠ', wa: 'ዧ' },
  qh: { base: 'ቐ', labiovelarBase: 'ቘ' },
  kh: { base: 'ኸ', labiovelarBase: 'ዀ' },
  kw: { base: 'ኰ', labiovelarBase: 'ኰ' },
  gw: { base: 'ጐ', labiovelarBase: 'ጐ' },
  qw: { base: 'ቈ', labiovelarBase: 'ቈ' },
  hw: { base: 'ኈ', labiovelarBase: 'ኈ' },
  h: { base: 'ሀ', labiovelarBase: 'ኈ' },
  l: { base: 'ለ', wa: 'ሏ' },
  m: { base: 'መ', wa: 'ሟ' },
  r: { base: 'ረ', wa: 'ሯ' },
  s: { base: 'ሰ', wa: 'ሷ' },
  q: { base: 'ቀ', labiovelarBase: 'ቈ' },
  b: { base: 'በ', wa: 'ቧ' },
  v: { base: 'ቨ', wa: 'ቯ' },
  t: { base: 'ተ', wa: 'ቷ' },
  n: { base: 'ነ', wa: 'ኗ' },
  k: { base: 'ከ', labiovelarBase: 'ኰ' },
  w: { base: 'ወ' },
  z: { base: 'ዘ', wa: 'ዟ' },
  y: { base: 'የ' },
  d: { base: 'ደ', wa: 'ዷ' },
  j: { base: 'ጀ', wa: 'ጇ' },
  g: { base: 'ገ', labiovelarBase: 'ጐ' },
  f: { base: 'ፈ', wa: 'ፏ' },
  p: { base: 'ፐ', wa: 'ፗ' },
};

const SERA_CONSONANTS: Readonly<Record<string, ConsonantEntry>> = {
  ...PHONETIC_CONSONANTS,
  H: { base: 'ሐ', wa: 'ሗ' },
  x: { base: 'ሸ', wa: 'ሿ' },
  Q: { base: 'ቐ', labiovelarBase: 'ቘ' },
  c: { base: 'ቸ', wa: 'ቿ' },
  N: { base: 'ኘ', wa: 'ኟ' },
  K: { base: 'ኸ', labiovelarBase: 'ዀ' },
  Z: { base: 'ዠ', wa: 'ዧ' },
  D: { base: 'ዸ', wa: 'ዿ' },
  G: { base: 'ጘ' },
  T: { base: 'ጠ', wa: 'ጧ' },
  C: { base: 'ጨ', wa: 'ጯ' },
  P: { base: 'ጰ', wa: 'ጷ' },
  S: { base: 'ጸ', wa: 'ጿ' },
  "'": { base: 'አ' },
  '`': { base: 'ዐ' },
};

// Sorted longest-first for greedy matching.
const PHONETIC_KEYS = Object.keys(PHONETIC_CONSONANTS).sort(
  (a, b) => b.length - a.length,
);
const SERA_KEYS = Object.keys(SERA_CONSONANTS).sort(
  (a, b) => b.length - a.length,
);

const VOWEL_ORDERS: ReadonlyArray<readonly [string, number]> = [
  ['ie', 4], // 5th order
  ['ee', 4], // 5th order
  ['ä', 0], // 1st order
  ['ə', 5], // 6th order
  ['e', 0], // 1st order
  ['u', 1], // 2nd order
  ['i', 2], // 3rd order
  ['a', 3], // 4th order
  ['o', 6], // 7th order
];

const STANDALONE_VOWELS: ReadonlyArray<readonly [string, string]> = [
  ['ie', 'ኤ'],
  ['ee', 'ኤ'],
  ['ea', 'ኧ'],
  ['ä', 'አ'],
  ['ə', 'እ'],
  ['a', 'አ'],
  ['u', 'ኡ'],
  ['i', 'ኢ'],
  ['e', 'እ'],
  ['o', 'ኦ'],
];

const LABIOVELAR_VOWEL_OFFSETS: ReadonlyArray<readonly [string, number]> = [
  ['ie', 4],
  ['ee', 4],
  ['e', 0],
  ['i', 2],
  ['a', 3],
  ['u', 5],
  ['o', 0],
];

function matchPrefix(
  text: string,
  index: number,
  candidates: readonly string[],
  caseInsensitive: boolean,
): string | undefined {
  const slice = text.slice(index);
  const target = caseInsensitive ? slice.toLowerCase() : slice;
  for (const key of candidates) {
    if (target.startsWith(key)) {
      return key;
    }
  }
  return undefined;
}

function matchVowelOrder(
  text: string,
  index: number,
  table: ReadonlyArray<readonly [string, number]>,
  caseInsensitive: boolean,
): readonly [string, number] | undefined {
  const slice = text.slice(index);
  const target = caseInsensitive ? slice.toLowerCase() : slice;
  for (const entry of table) {
    if (target.startsWith(entry[0])) {
      return entry;
    }
  }
  return undefined;
}

/**
 * Converts Latin (phonetic or SERA) text into Ethiopic Fidel using longest-match-first tokenization.
 * Preserves whitespace, punctuation, and unrecognized tokens safely without throwing.
 */
export function toEthiopic(
  input: string,
  options: ToEthiopicOptions = {},
): string {
  if (!input) {
    return input;
  }

  const isSera = options.scheme === 'sera';
  const caseInsensitive = !isSera;
  const consonantMap = isSera ? SERA_CONSONANTS : PHONETIC_CONSONANTS;
  const consonantKeys = isSera ? SERA_KEYS : PHONETIC_KEYS;

  let result = '';
  let i = 0;

  while (i < input.length) {
    // 1. Try matching a consonant (longest-match-first)
    const cKey = matchPrefix(input, i, consonantKeys, caseInsensitive);
    if (cKey !== undefined) {
      const entry = consonantMap[cKey]!;
      i += cKey.length;

      // Labiovelar cluster (kw, gw, qw, hw)
      if (
        cKey === 'kw' ||
        cKey === 'gw' ||
        cKey === 'qw' ||
        cKey === 'hw'
      ) {
        const labVowel = matchVowelOrder(
          input,
          i,
          LABIOVELAR_VOWEL_OFFSETS,
          caseInsensitive,
        );
        const labBase = entry.base.codePointAt(0)!;
        if (labVowel) {
          i += labVowel[0].length;
          result += String.fromCodePoint(labBase + labVowel[1]);
        } else {
          // Default 6th/u-order labiovelar (e.g. ኵ, ጕ, ቍ, ኍ)
          result += String.fromCodePoint(labBase + 5);
        }
        continue;
      }

      // Check for C + w + vowel (e.g., lwa -> ሏ, qwa -> ቋ)
      const nextChar = input[i];
      if (
        nextChar !== undefined &&
        (nextChar === 'w' || (caseInsensitive && nextChar.toLowerCase() === 'w'))
      ) {
        if (entry.labiovelarBase) {
          const labVowel = matchVowelOrder(
            input,
            i + 1,
            LABIOVELAR_VOWEL_OFFSETS,
            caseInsensitive,
          );
          if (labVowel) {
            i += 1 + labVowel[0].length;
            result += String.fromCodePoint(
              entry.labiovelarBase.codePointAt(0)! + labVowel[1],
            );
            continue;
          }
        } else if (entry.wa) {
          const afterW = input[i + 1];
          if (
            afterW !== undefined &&
            (afterW === 'a' || (caseInsensitive && afterW.toLowerCase() === 'a'))
          ) {
            i += 2;
            result += entry.wa;
            continue;
          }
        }
      }

      // Standard vowel order
      const vowelMatch = matchVowelOrder(
        input,
        i,
        VOWEL_ORDERS,
        caseInsensitive,
      );
      if (vowelMatch) {
        i += vowelMatch[0].length;
        // Handle SERA 'E' (uppercase E = 5th order)
        const order =
          isSera && input[i - 1] === 'E' ? 4 : vowelMatch[1];
        result += String.fromCodePoint(entry.base.codePointAt(0)! + order);
      } else {
        // Bare consonant -> 6th order (schwa/consonant)
        result += String.fromCodePoint(entry.base.codePointAt(0)! + 5);
      }
      continue;
    }

    // 2. Try matching a standalone vowel
    const slice = caseInsensitive
      ? input.slice(i).toLowerCase()
      : input.slice(i);
    let matchedStandalone = false;
    for (const [vKey, vChar] of STANDALONE_VOWELS) {
      if (slice.startsWith(vKey)) {
        result += vChar;
        i += vKey.length;
        matchedStandalone = true;
        break;
      }
    }
    if (matchedStandalone) {
      continue;
    }

    // 3. Preserve unrecognized characters (whitespace, punctuation, numbers, etc.)
    const cp = input.codePointAt(i)!;
    const ch = String.fromCodePoint(cp);
    result += ch;
    i += ch.length;
  }

  return result;
}
