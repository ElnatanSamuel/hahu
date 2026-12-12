/**
 * Full Ethiopic Fidel matrix, labiovelars, punctuation, and transliteration tables.
 */

export interface FidelSeriesDef {
  /** Base Unicode character (1st order). */
  readonly base: string;
  /** Phonetic consonant stem (empty string for glottal vowel-initial series). */
  readonly phonetic: string;
  /** SERA consonant stem. */
  readonly sera: string;
  /** Whether 1st order uses 'a' instead of 'e' in phonetic romanization (ሀ/ሐ/ኀ/አ/ዐ). */
  readonly laryngeal?: boolean;
  /** Optional 8th-order -wa character (e.g., ሏ, ሟ). */
  readonly wa?: string;
  /** Optional 5-form labiovelar block [Cwe, Cwi, Cwa, Cwie, Cwu] (e.g., ቈ..ቍ). */
  readonly labiovelarBase?: string;
}

/**
 * Traditional Ethiopic Fidel series in standard dictionary/Fidel order.
 */
export const FIDEL_SERIES: readonly FidelSeriesDef[] = [
  { base: 'ሀ', phonetic: 'h', sera: 'h', laryngeal: true },
  { base: 'ለ', phonetic: 'l', sera: 'l', wa: 'ሏ' },
  { base: 'ሐ', phonetic: 'h', sera: 'H', laryngeal: true, wa: 'ሗ' },
  { base: 'መ', phonetic: 'm', sera: 'm', wa: 'ሟ' },
  { base: 'ሠ', phonetic: 's', sera: 'sz', wa: 'ሧ' },
  { base: 'ረ', phonetic: 'r', sera: 'r', wa: 'ሯ' },
  { base: 'ሰ', phonetic: 's', sera: 's', wa: 'ሷ' },
  { base: 'ሸ', phonetic: 'sh', sera: 'x', wa: 'ሿ' },
  { base: 'ቀ', phonetic: 'q', sera: 'q', labiovelarBase: 'ቈ' },
  { base: 'ቐ', phonetic: 'qh', sera: 'Q', labiovelarBase: 'ቘ' },
  { base: 'በ', phonetic: 'b', sera: 'b', wa: 'ቧ' },
  { base: 'ቨ', phonetic: 'v', sera: 'v', wa: 'ቯ' },
  { base: 'ተ', phonetic: 't', sera: 't', wa: 'ቷ' },
  { base: 'ቸ', phonetic: 'ch', sera: 'c', wa: 'ቿ' },
  { base: 'ኀ', phonetic: 'h', sera: 'h2', laryngeal: true, labiovelarBase: 'ኈ' },
  { base: 'ነ', phonetic: 'n', sera: 'n', wa: 'ኗ' },
  { base: 'ኘ', phonetic: 'ny', sera: 'N', wa: 'ኟ' },
  { base: 'አ', phonetic: '', sera: "'", laryngeal: true, wa: 'ኧ' },
  { base: 'ከ', phonetic: 'k', sera: 'k', labiovelarBase: 'ኰ' },
  { base: 'ኸ', phonetic: 'kh', sera: 'K', labiovelarBase: 'ዀ' },
  { base: 'ወ', phonetic: 'w', sera: 'w' },
  { base: 'ዐ', phonetic: '', sera: '`', laryngeal: true },
  { base: 'ዘ', phonetic: 'z', sera: 'z', wa: 'ዟ' },
  { base: 'ዠ', phonetic: 'zh', sera: 'Z', wa: 'ዧ' },
  { base: 'የ', phonetic: 'y', sera: 'y' },
  { base: 'ደ', phonetic: 'd', sera: 'd', wa: 'ዷ' },
  { base: 'ዸ', phonetic: 'dd', sera: 'D', wa: 'ዿ' },
  { base: 'ጀ', phonetic: 'j', sera: 'j', wa: 'ጇ' },
  { base: 'ገ', phonetic: 'g', sera: 'g', labiovelarBase: 'ጐ' },
  { base: 'ጘ', phonetic: 'gg', sera: 'G' },
  { base: 'ጠ', phonetic: "t'", sera: 'T', wa: 'ጧ' },
  { base: 'ጨ', phonetic: "ch'", sera: 'C', wa: 'ጯ' },
  { base: 'ጰ', phonetic: "p'", sera: 'P', wa: 'ጷ' },
  { base: 'ጸ', phonetic: 'ts', sera: 'S', wa: 'ጿ' },
  { base: 'ፀ', phonetic: 'ts', sera: 'S2' },
  { base: 'ፈ', phonetic: 'f', sera: 'f', wa: 'ፏ' },
  { base: 'ፐ', phonetic: 'p', sera: 'p', wa: 'ፗ' },
] as const;

const PHONETIC_VOWELS = ['e', 'u', 'i', 'a', 'ie', '', 'o'] as const;
const SERA_VOWELS = ['e', 'u', 'i', 'a', 'E', '', 'o'] as const;
const LABIOVELAR_OFFSETS = [0, 2, 3, 4, 5] as const; // Cwe, Cwi, Cwa, Cwie, Cwu
const LABIOVELAR_VOWELS_PHONETIC = ['we', 'wi', 'wa', 'wie', 'wu'] as const;
const LABIOVELAR_VOWELS_SERA = ['We', 'Wi', 'Wa', 'WE', 'Wu'] as const;

export interface FidelCharInfo {
  readonly char: string;
  readonly rank: number;
  readonly phonetic: string;
  readonly sera: string;
  readonly isSixthOrder?: boolean;
}

const charToInfo = new Map<string, FidelCharInfo>();

let rankCounter = 0;

for (const series of FIDEL_SERIES) {
  const baseCode = series.base.codePointAt(0)!;
  for (let order = 0; order < 7; order++) {
    const char = String.fromCodePoint(baseCode + order);
    let phoneticVowel = PHONETIC_VOWELS[order]!;
    if (series.laryngeal && order === 0) {
      phoneticVowel = 'a';
    }
    const phonetic =
      series.phonetic === '' && order === 5
        ? 'e'
        : `${series.phonetic}${phoneticVowel}`;
    const sera = `${series.sera}${SERA_VOWELS[order]!}`;
    charToInfo.set(char, {
      char,
      rank: rankCounter++,
      phonetic,
      sera,
      isSixthOrder: order === 5 && series.phonetic !== '',
    });
  }

  if (series.wa) {
    charToInfo.set(series.wa, {
      char: series.wa,
      rank: rankCounter++,
      phonetic: series.phonetic === '' ? 'ea' : `${series.phonetic}wa`,
      sera: `${series.sera}Wa`,
    });
  }

  if (series.labiovelarBase) {
    const labBase = series.labiovelarBase.codePointAt(0)!;
    for (let i = 0; i < LABIOVELAR_OFFSETS.length; i++) {
      const char = String.fromCodePoint(labBase + LABIOVELAR_OFFSETS[i]!);
      charToInfo.set(char, {
        char,
        rank: rankCounter++,
        phonetic: `${series.phonetic}${LABIOVELAR_VOWELS_PHONETIC[i]!}`,
        sera: `${series.sera}${LABIOVELAR_VOWELS_SERA[i]!}`,
      });
    }
  }
}

export const FIDEL_INFO_MAP: ReadonlyMap<string, FidelCharInfo> = charToInfo;

/**
 * Ethiopic punctuation characters and their ASCII mappings.
 */
export const ETHIOPIC_PUNCTUATION_MAP: Readonly<Record<string, string>> = {
  '፠': '*',
  '፡': ' ',
  '።': '.',
  '፣': ',',
  '፤': ';',
  '፥': ':',
  '፦': ':',
  '፧': '?',
  '፨': '\n',
};

export const ETHIOPIC_PUNCTUATION_SET: ReadonlySet<string> = new Set(
  Object.keys(ETHIOPIC_PUNCTUATION_MAP),
);

/**
 * Checks if a single Unicode code point is within any Ethiopic Unicode block:
 * - Ethiopic (`U+1200`–`U+137F`)
 * - Ethiopic Supplement (`U+1380`–`U+139F`)
 * - Ethiopic Extended (`U+2D80`–`U+2DDF`)
 */
export function isEthiopicCodePoint(cp: number): boolean {
  return (
    (cp >= 0x1200 && cp <= 0x137f) ||
    (cp >= 0x1380 && cp <= 0x139f) ||
    (cp >= 0x2d80 && cp <= 0x2ddf)
  );
}
