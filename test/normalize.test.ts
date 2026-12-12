import { describe, expect, it } from 'vitest';
import {
  detectScript,
  expandSearchTerms,
  isEthiopic,
  normalizeText,
  stripPunctuation,
} from '../src/search/index.js';
import type { NormalizeOptions } from '../src/types.js';
import fixtures from './fixtures.json' with { type: 'json' };

describe('hahu/search', () => {
  it('normalizes text according to fixtures', () => {
    for (const item of fixtures.normalize) {
      expect(
        normalizeText(item.input, item.options as NormalizeOptions),
      ).toBe(item.expected);
    }
  });

  it('detects script and isEthiopic according to fixtures', () => {
    for (const item of fixtures.scriptDetection) {
      expect(detectScript(item.input)).toBe(item.script);
      expect(isEthiopic(item.input)).toBe(item.isEthiopic);
    }
  });

  it('strips Ethiopic and ASCII punctuation', () => {
    expect(stripPunctuation('ሰላም፡ዓለም። (hello)!')).toBe('ሰላም ዓለም hello');
    expect(stripPunctuation('')).toBe('');
  });

  it('expands Ethiopic and Latin search terms', () => {
    const ethiopicTerms = expandSearchTerms('ፀሐይ');
    expect(ethiopicTerms).toContain('ጸሀይ');
    expect(ethiopicTerms).toContain('ፀሐይ');
    expect(ethiopicTerms).toContain('tsehay');

    const latinTerms = expandSearchTerms('selam');
    expect(latinTerms).toContain('selam');
    expect(latinTerms).toContain('ሰላም');

    expect(expandSearchTerms('   ')).toEqual([]);
  });

  it('expands conventional spellings, multi-ejectives, wo->we, and epenthetic vowels', () => {
    expect(expandSearchTerms('ethiopia')).toContain('ኢትዮጵያ');
    expect(expandSearchTerms('ኢትዮጵያ')).toContain('ethiopia');
    expect(expandSearchTerms('ኢትዮጵያ')).toContain('ityopya');
    expect(expandSearchTerms('ማርያም')).toContain('mariam');
    expect(expandSearchTerms('Addis Ababa')).toContain('አዲስ አበባ');
    expect(expandSearchTerms('Gondar')).toContain('ጎንደር');
    expect(expandSearchTerms('Mekelle')).toContain('መቀሌ');
    expect(expandSearchTerms('doro wot')).toContain('ዶሮ ወጥ');
    expect(expandSearchTerms('papas')).toContain('ጳጳስ');
    expect(expandSearchTerms('teter')).toContain('ጠጠር');
    expect(expandSearchTerms('ትምህርት')).toContain('timihirt');
    expect(expandSearchTerms('የኢትዮጵያ')).toContain('ኢትዮጵያ');
    expect(expandSearchTerms('የኢትዮጵያ')).toContain('ethiopia');
    expect(expandSearchTerms('ቤቶች')).toContain('ቤት');
    expect(expandSearchTerms('በሰላም')).toContain('ሰላም');
    expect(expandSearchTerms('chwa')).toContain('ጯ');
    expect(expandSearchTerms('twa')).toContain('ጧ');
  });
});
