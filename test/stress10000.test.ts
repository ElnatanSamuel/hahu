import { describe, expect, it } from 'vitest';
import {
  compareFidel,
  expandSearchTerms,
  fromGeezNumeral,
  normalizeText,
  splitSentences,
  toEthiopic,
  toGeezNumeral,
  toLatin,
  tokenizeWords,
  toSlug,
} from '../src/index.js';
import { FIDEL_INFO_MAP } from '../src/tables/fidel.js';

const AMHARIC_ROOTS: readonly string[] = [
  'ሰላም', 'ዓለም', 'ፀሐይ', 'ሀገር', 'አበባ', 'ቡና', 'እንጀራ', 'ውሃ', 'ዳቦ', 'ወተት',
  'ቤት', 'መንገድ', 'ተራራ', 'ወንዝ', 'ባህር', 'ሰማይ', 'ምድር', 'ጨረቃ', 'ኮከብ', 'ንፋስ',
  'ዝናብ', 'ብርሃን', 'ጨለማ', 'እሳት', 'አየር', 'ዛፍ', 'ቅጠል', 'ፍሬ', 'ዘር', 'አፈር',
  'ድንጋይ', 'ወርቅ', 'ብር', 'ብረት', 'ነሐስ', 'መጽሐፍ', 'ብዕር', 'ወረቀት', 'ትምህርት', 'ዕውቀት',
  'ጥበብ', 'ፍቅር', 'ተስፋ', 'እምነት', 'ሰላምታ', 'ደስታ', 'ሀዘን', 'ትዕግስት', 'ምስጋና', 'ይቅርታ',
  'እናት', 'አባት', 'ልጅ', 'ወንድም', 'እህት', 'ጓደኛ', 'ጎረቤት', 'ቤተሰብ', 'ህዝብ', 'ሰው',
  'መምህር', 'ተማሪ', 'ሐኪም', 'ገበሬ', 'ነጋዴ', 'ሠራተኛ', 'ጸሐፊ', 'ገጣሚ', 'አዲስ', 'አሮጌ',
  'ትልቅ', 'ትንሽ', 'ረጅም', 'አጭር', 'ሰፊ', 'ጠባብ', 'ቀላል', 'ከባድ', 'ፈጣን', 'ጥሩ',
  'ቆንጆ', 'ትክክል', 'እውነት', 'ነፃነት', 'ፍትህ', 'አንድነት', 'ልማት', 'ኢትዮጵያ', 'ጎንደር', 'ላሊበላ',
  'አክሱም', 'ሐረር', 'ሐዋሳ', 'መቀሌ', 'ጅማ', 'አዳማ', 'ድሬዳዋ', 'መስቀል', 'ጥምቀት', 'ፋሲካ',
];

const LATIN_ROOTS: readonly string[] = [
  'selam', 'alem', 'tsehay', 'hager', 'abeba', 'buna', 'injera', 'wuha', 'dabo', 'wetet',
  'bet', 'menged', 'terara', 'wenz', 'bahir', 'semay', 'midir', 'chereka', 'kokeb', 'nifas',
  'zinab', 'birhan', 'chelema', 'isat', 'ayer', 'zaf', 'qitel', 'fire', 'zer', 'afer',
  'dingay', 'werq', 'bir', 'biret', 'nehas', 'metshaf', 'bir', 'wereqet', 'timihirt', 'iwqet',
  'tibeb', 'fiqir', 'tesfa', 'imnet', 'selamta', 'desta', 'hazen', 'tigist', 'misgana', 'yiqirta',
  'inat', 'abat', 'lij', 'wendim', 'ihit', 'gwadenya', 'gorebet', 'beteseb', 'hizb', 'sew',
  'memhir', 'temari', 'hakim', 'gebere', 'negade', 'seratenya', 'tsehafi', 'getami', 'adis', 'aroge',
  'tilik', 'tinish', 'rejim', 'achir', 'sefi', 'tebab', 'qelal', 'kebad', 'fetan', 'tiru',
  'qonjo', 'tikikil', 'iwnet', 'netsanet', 'fitih', 'andinet', 'limat', 'ethiopia', 'gondar', 'lalibela',
  'axum', 'harar', 'hawassa', 'mekelle', 'jima', 'adama', 'diredawa', 'meskel', 'timkat', 'fasika',
  'addis ababa', 'doro wot', 'africa', 'city', 'my', 'quara', "t'ena", "ch'ew", "p'ap'as", "ityop'ya",
];

const PREFIXES = ['', 'የ', 'በ', 'ለ', 'ከ', 'ስለ', 'እንደ', 'ወደ'] as const;
const SUFFIXES = ['', 'ን', 'ም', 'ና', 'ስ'] as const;

const AMHARIC_5000: readonly string[] = (() => {
  const items = new Set<string>(AMHARIC_ROOTS);
  for (const ch of FIDEL_INFO_MAP.keys()) {
    items.add(ch);
  }
  for (const root of AMHARIC_ROOTS) {
    for (const pre of PREFIXES) {
      for (const suf of SUFFIXES) {
        items.add(`${pre}${root}${suf}`);
      }
    }
  }
  let i = 0;
  while (items.size < 5000) {
    const a = AMHARIC_ROOTS[i % AMHARIC_ROOTS.length]!;
    const b = AMHARIC_ROOTS[(i * 13 + 7) % AMHARIC_ROOTS.length]!;
    const c = AMHARIC_ROOTS[(i * 5 + 11) % AMHARIC_ROOTS.length]!;
    items.add(`${a} ${b} ${c}`);
    i++;
  }
  return Array.from(items).slice(0, 5000);
})();

const LATIN_5000: readonly string[] = (() => {
  const items = new Set<string>(LATIN_ROOTS);
  let i = 0;
  while (items.size < 5000) {
    const a = LATIN_ROOTS[i % LATIN_ROOTS.length]!;
    const b = LATIN_ROOTS[(i * 17 + 3) % LATIN_ROOTS.length]!;
    const c = LATIN_ROOTS[(i * 7 + 19) % LATIN_ROOTS.length]!;
    items.add(i % 2 === 0 ? `${a} ${b}` : `${a} ${b} ${c}`);
    i++;
  }
  return Array.from(items).slice(0, 5000);
})();

describe('10,000+ item bidirectional Amharic <-> Latin/English stress suite', () => {
  it('processes 5,000 Amharic -> Latin/English words & sentences', () => {
    expect(AMHARIC_5000.length).toBe(5000);

    for (const item of AMHARIC_5000) {
      const norm = normalizeText(item);
      expect(norm.length).toBeGreaterThan(0);

      const latin = toLatin(item);
      expect(latin.length).toBeGreaterThan(0);

      const slug = toSlug(item);
      expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

      const expanded = expandSearchTerms(item);
      expect(expanded).toContain(norm);
    }

    const sorted = [...AMHARIC_5000].slice(0, 1000).sort(compareFidel);
    for (let i = 0; i < sorted.length - 1; i++) {
      expect(compareFidel(sorted[i]!, sorted[i + 1]!)).toBeLessThanOrEqual(0);
    }
  });

  it('processes 5,000 Latin/English -> Amharic words & sentences', () => {
    expect(LATIN_5000.length).toBe(5000);

    for (const item of LATIN_5000) {
      const eth = toEthiopic(item);
      expect(eth.length).toBeGreaterThan(0);
      expect(eth).not.toMatch(/[a-zA-Z]/);

      const slug = toSlug(item);
      expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

      const expanded = expandSearchTerms(item);
      expect(expanded.length).toBeGreaterThanOrEqual(2);
    }

    // Sentence + numeral check on 500 mixed Latin/Ethiopic sentences
    for (let i = 1; i <= 500; i++) {
      const geez = toGeezNumeral(i);
      const ethSentence = `${geez}፡ ${toEthiopic(LATIN_5000[i]!)}.`;
      const words = tokenizeWords(ethSentence);
      expect(words[0]).toBe(geez);
      expect(fromGeezNumeral(words[0]!)).toBe(i);
      expect(splitSentences(ethSentence).length).toBe(1);
    }
  });
});
