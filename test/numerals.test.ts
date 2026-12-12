import { describe, expect, it } from 'vitest';
import { HahuError } from '../src/errors.js';
import { fromGeezNumeral, toGeezNumeral } from '../src/numerals/index.js';
import fixtures from './fixtures.json' with { type: 'json' };

describe('hahu/numerals', () => {
  it('converts between Arabic and Ge\'ez numerals according to fixtures', () => {
    for (const item of fixtures.numerals) {
      expect(toGeezNumeral(item.arabic)).toBe(item.geez);
      expect(fromGeezNumeral(item.geez)).toBe(item.arabic);
    }
  });

  it('throws HahuError(UNSUPPORTED_NUMERAL) for invalid numbers', () => {
    for (const invalid of [0, -1, 1.5, NaN, Infinity]) {
      expect(() => toGeezNumeral(invalid)).toThrow(HahuError);
      try {
        toGeezNumeral(invalid);
      } catch (err) {
        expect(err).toBeInstanceOf(HahuError);
        expect((err as HahuError).code).toBe('UNSUPPORTED_NUMERAL');
      }
    }
  });

  it('throws HahuError(MALFORMED_GEEZ_NUMERAL) for malformed Ge\'ez numerals', () => {
    for (const malformed of ['', '   ', '123', '፩፩', '፩፲', '፲፳', '፻፻', '፩፻', '፩፼']) {
      expect(() => fromGeezNumeral(malformed)).toThrow(HahuError);
      try {
        fromGeezNumeral(malformed);
      } catch (err) {
        expect(err).toBeInstanceOf(HahuError);
        expect((err as HahuError).code).toBe('MALFORMED_GEEZ_NUMERAL');
      }
    }
    expect(() => fromGeezNumeral('፼፼፼፼')).toThrow(HahuError);
  });
});
