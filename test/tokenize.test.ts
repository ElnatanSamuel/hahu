import { describe, expect, it } from 'vitest';
import { splitSentences, tokenizeWords } from '../src/tokenize/index.js';
import fixtures from './fixtures.json' with { type: 'json' };

describe('hahu/tokenize', () => {
  it('tokenizes words according to fixtures', () => {
    for (const item of fixtures.tokenizeWords) {
      expect(tokenizeWords(item.input)).toEqual(item.expected);
    }
    expect(tokenizeWords('')).toEqual([]);
    expect(tokenizeWords("t'ena yistilign, 'selam'!")).toEqual([
      "t'ena",
      'yistilign',
      'selam',
    ]);
  });

  it('splits sentences according to fixtures', () => {
    for (const item of fixtures.splitSentences) {
      expect(splitSentences(item.input)).toEqual(item.expected);
    }
    expect(splitSentences('')).toEqual([]);
  });
});
