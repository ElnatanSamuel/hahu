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
});
