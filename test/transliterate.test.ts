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
});
