import { describe, expect, it } from 'vitest';
import {
  toEthiopic,
  toLatin,
  toSlug,
} from '../src/transliterate/index.js';
import type { TransliterationScheme } from '../src/types.js';
import fixtures from './fixtures.json' with { type: 'json' };

describe('hahu/transliterate', () => {
  it('transliterates Latin to Ethiopic according to fixtures', () => {
    for (const item of fixtures.toEthiopic) {
      expect(toEthiopic(item.input)).toBe(item.expected);
    }
  });

  it('transliterates Ethiopic to Latin according to fixtures', () => {
    for (const item of fixtures.toLatin) {
      expect(
        toLatin(item.input, {
          scheme: item.scheme as TransliterationScheme,
        }),
      ).toBe(item.expected);
    }
  });

  it('generates URL slugs according to fixtures', () => {
    for (const item of fixtures.slugs) {
      expect(toSlug(item.input)).toBe(item.expected);
    }
    expect(toSlug('')).toBe('');
  });

  it('handles multi-letter clusters longest-match-first', () => {
    expect(toEthiopic('nyala')).toBe('ኛላ');
    expect(toEthiopic('gnat')).toBe('ኛት');
    expect(toEthiopic('zh')).toBe('ዥ');
    expect(toEthiopic('chaltu')).toBe('ቻልቱ');
    expect(toEthiopic('addis')).toBe('አድዲስ');
  });

  it('supports -wa forms, o-labiovelars, and SERA input scheme', () => {
    expect(toEthiopic('lwa mwa shwa')).toBe('ሏ ሟ ሿ');
    expect(toEthiopic('kwo gwo qwo hwo')).toBe('ኰ ጐ ቈ ኈ');
    expect(toEthiopic('selam', { scheme: 'sera' })).toBe('ሰላም');
    expect(toEthiopic('Hager', { scheme: 'sera' })).toBe('ሓገር');
    expect(toEthiopic('Tena', { scheme: 'sera' })).toBe('ጠና');
  });

  it('supports Sewasew phonetic digraphs (tz, dh, gh, th, ph), ejectives, palatal glides, and long vowels', () => {
    expect(toEthiopic('tz')).toBe('ፅ');
    expect(toEthiopic('dh')).toBe('ዽ');
    expect(toEthiopic('gh')).toBe('ጝ');
    expect(toEthiopic('boona')).toBe('ቡና');
    expect(toEthiopic('saat')).toBe('ሳት');
    expect(toEthiopic('sewasew')).toBe('ሰዋሰው');
    expect(toEthiopic('ethiopia')).toBe('ኢትዮጵያ');
    expect(toEthiopic('axum')).toBe('አክሱም');
    expect(toEthiopic('africa')).toBe('አፍሪካ');
    expect(toEthiopic('city')).toBe('ሲቲ');
    expect(toEthiopic('my')).toBe('ምይ');
    expect(toEthiopic('quara')).toBe('ቋራ');
    expect(toEthiopic("p'ap'as")).toBe('ጳጳስ');
    expect(toEthiopic("t'ena")).toBe('ጠና');
    expect(toEthiopic("ch'ew")).toBe('ጨው');
    expect(toEthiopic("k'al")).toBe('ቃል');
    expect(toEthiopic("s'ehay")).toBe('ጸሃይ');
  });

  it('strips ejective apostrophes in toSlug and supports epentheticVowel in toLatin', () => {
    expect(toSlug("ityop'ya")).toBe('ityopya');
    expect(toSlug("t'ena")).toBe('tena');
    expect(toSlug("p'ap'as")).toBe('papas');

    expect(toLatin('ትምህርት')).toBe('timihirt');
    expect(toLatin('ትምህርት', { epentheticVowel: false })).toBe('tmhrt');
    expect(toLatin('ሰላም')).toBe('selam');

    expect(toLatin('ኢትዮጵያ')).toBe("ityop'ya");
    expect(toEthiopic(toLatin('ኢትዮጵያ'))).toBe('ኢትዮጵያ');
    expect(toLatin('ጨው')).toBe("ch'ew");
    expect(toLatin('ጳጳስ')).toBe("p'ap'as");
    expect(toSlug('ኢትዮጵያ')).toBe('ityopya');
  });
});
