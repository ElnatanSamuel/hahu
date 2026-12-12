import type { ToEthiopicOptions } from '../types.js';

interface ConsonantEntry {
  readonly base: string;
  readonly wa?: string;
  readonly labiovelarBase?: string;
}

const PHONETIC_CONSONANTS: Readonly<Record<string, ConsonantEntry>> = {
  "ch'": { base: 'ጨ', wa: 'ጯ' },
  "č'": { base: 'ጨ', wa: 'ጯ' },
  "ts'": { base: 'ፀ', wa: 'ጿ' },
  "t'": { base: 'ጠ', wa: 'ጧ' },
  "p'": { base: 'ጰ', wa: 'ጷ' },
  "c'": { base: 'ጨ', wa: 'ጯ' },
  "k'": { base: 'ቀ', labiovelarBase: 'ቈ' },
  "s'": { base: 'ጸ', wa: 'ጿ' },
  'ṭ': { base: 'ጠ', wa: 'ጧ' },
  'ጰ': { base: 'ጰ', wa: 'ጷ' },
  'p̣': { base: 'ጰ', wa: 'ጷ' },
  'č': { base: 'ቸ', wa: 'ቿ' },
  'ḳ': { base: 'ቀ', labiovelarBase: 'ቈ' },
  'ṣ': { base: 'ጸ', wa: 'ጿ' },
  'š': { base: 'ሸ', wa: 'ሿ' },
  'ž': { base: 'ዠ', wa: 'ዧ' },
  'ñ': { base: 'ኘ', wa: 'ኟ' },
  'ḫ': { base: 'ኸ', labiovelarBase: 'ዀ' },
  sh: { base: 'ሸ', wa: 'ሿ' },
  ch: { base: 'ቸ', wa: 'ቿ' },
  ny: { base: 'ኘ', wa: 'ኟ' },
  gn: { base: 'ኘ', wa: 'ኟ' },
  ts: { base: 'ጸ', wa: 'ጿ' },
  tz: { base: 'ፀ', wa: 'ጿ' },
  zh: { base: 'ዠ', wa: 'ዧ' },
  th: { base: 'ተ', wa: 'ቷ' },
  ph: { base: 'ፈ', wa: 'ፏ' },
  dh: { base: 'ዸ', wa: 'ዿ' },
  gh: { base: 'ጘ' },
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
  ['aa', 3], // 4th order (long a)
  ['uu', 1], // 2nd order (long u)
  ['oo', 1], // 2nd order (/uː/)
  ['ii', 2], // 3rd order (long i)
  ['ä', 0], // 1st order
  ['ə', 5], // 6th order
  ['e', 0], // 1st order
  ['u', 1], // 2nd order
  ['i', 2], // 3rd order
  ['a', 3], // 4th order
  ['o', 6], // 7th order
];

// Palatal glide clusters after a consonant: e.g. 'pia' -> 'ፕያ', 'tio' -> 'ትዮ'
const PALATAL_GLIDES: Readonly<Record<string, string>> = {
  ia: 'ያ',
  io: 'ዮ',
  iu: 'ዩ',
};

const STANDALONE_VOWELS: ReadonlyArray<readonly [string, string]> = [
  ['ie', 'ኤ'],
  ['ee', 'ኤ'],
  ['ea', 'ኧ'],
  ['aa', 'አ'],
  ['uu', 'ኡ'],
  ['oo', 'ኡ'],
  ['ii', 'ኢ'],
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
  const source = isSera ? input : input.replace(/’/g, "'");
  const consonantMap = isSera ? SERA_CONSONANTS : PHONETIC_CONSONANTS;
  const consonantKeys = isSera ? SERA_KEYS : PHONETIC_KEYS;

  let result = '';
  let i = 0;

  while (i < source.length) {
    // Context-aware word-initial 'eth' + 'i' (English /iːθ/ -> 'ኢ' instead of 'እ')
    if (
      !isSera &&
      (i === 0 || !/[a-zA-Z]/.test(source[i - 1]!)) &&
      source.slice(i, i + 4).toLowerCase() === 'ethi'
    ) {
      result += 'ኢ';
      i += 1;
      continue;
    }

    // 1. Try matching a consonant (longest-match-first)
    let cKey = matchPrefix(source, i, consonantKeys, caseInsensitive);
    let entry: ConsonantEntry | undefined =
      cKey !== undefined ? consonantMap[cKey] : undefined;

    // Context-aware fallback for English 'c' (soft before e/i/y -> ሰ, hard -> ከ) and 'x' (-> ክስ)
    if (!entry && !isSera) {
      const ch = source[i]!.toLowerCase();
      if (ch === 'c') {
        const next = source[i + 1]?.toLowerCase();
        cKey = 'c';
        entry =
          next === 'e' || next === 'i' || next === 'y'
            ? { base: 'ሰ', wa: 'ሷ' }
            : { base: 'ከ', labiovelarBase: 'ኰ' };
      } else if (ch === 'x') {
        result += 'ክ';
        cKey = 'x';
        entry = { base: 'ሰ', wa: 'ሷ' };
      }
    }

    if (cKey !== undefined && entry) {
      i += cKey.length;

      // Labiovelar cluster (kw, gw, qw, hw)
      if (
        cKey === 'kw' ||
        cKey === 'gw' ||
        cKey === 'qw' ||
        cKey === 'hw'
      ) {
        const labVowel = matchVowelOrder(
          source,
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

      // Check for C + w + vowel (or qu + vowel), e.g., lwa -> ሏ, qwa -> ቋ, qua -> ቋ
      const nextChar = source[i];
      if (
        nextChar !== undefined &&
        (nextChar === 'w' ||
          (caseInsensitive && nextChar.toLowerCase() === 'w') ||
          (!isSera && cKey === 'q' && nextChar.toLowerCase() === 'u'))
      ) {
        if (entry.labiovelarBase) {
          const labVowel = matchVowelOrder(
            source,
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
          const afterW = source[i + 1];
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

      // Palatal glide after consonant in phonetic mode (ia -> 6th-order + ያ, io -> 6th-order + ዮ, iu -> 6th-order + ዩ)
      if (!isSera) {
        const two = source.slice(i, i + 2).toLowerCase();
        const glide = PALATAL_GLIDES[two];
        if (glide) {
          // Non-initial 'p' after 'o' before palatal glide uses ejective 'ጰ' (e.g., 'ethiopia' -> 'ኢትዮጵያ')
          const baseChar =
            cKey === 'p' && i >= 2 && source[i - 2]?.toLowerCase() === 'o'
              ? 'ጰ'
              : entry.base;
          i += 2;
          result += String.fromCodePoint(baseChar.codePointAt(0)! + 5) + glide;
          continue;
        }
      }

      // Word-final 'y' after a consonant in multi-syllable words (already has an earlier vowel in the word) -> 3rd-order /i/ (e.g., 'city' -> 'ሲቲ', but 'my' -> 'ምይ')
      if (
        !isSera &&
        source[i]?.toLowerCase() === 'y' &&
        (i + 1 === source.length || !/[a-zA-Z]/.test(source[i + 1]!))
      ) {
        let wordStart = i - cKey.length;
        while (wordStart > 0 && /[a-zA-Z]/.test(source[wordStart - 1]!)) {
          wordStart--;
        }
        if (/[aeiou]/i.test(source.slice(wordStart, i - cKey.length))) {
          i += 1;
          result += String.fromCodePoint(entry.base.codePointAt(0)! + 2);
          continue;
        }
      }

      // Standard vowel order
      const vowelMatch = matchVowelOrder(
        source,
        i,
        VOWEL_ORDERS,
        caseInsensitive,
      );
      if (vowelMatch) {
        i += vowelMatch[0].length;
        // Handle SERA 'E' (uppercase E = 5th order)
        const order =
          isSera && source[i - 1] === 'E' ? 4 : vowelMatch[1];
        result += String.fromCodePoint(entry.base.codePointAt(0)! + order);
      } else {
        // Bare consonant -> 6th order (schwa/consonant)
        result += String.fromCodePoint(entry.base.codePointAt(0)! + 5);
      }
      continue;
    }

    // 2. Try matching a standalone vowel
    const slice = caseInsensitive
      ? source.slice(i).toLowerCase()
      : source.slice(i);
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
    const cp = source.codePointAt(i)!;
    const ch = String.fromCodePoint(cp);
    result += ch;
    i += ch.length;
  }

  return result;
}
