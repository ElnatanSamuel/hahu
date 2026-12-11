import { describe, expect, it } from 'vitest';
import { compareFidel } from '../src/sort/index.js';

describe('hahu/sort', () => {
  it('sorts Ethiopic strings in traditional Fidel order', () => {
    const words = ['ፐ', 'ለ', 'ሀ', 'ሰ', 'ሐ', 'አ'];
    const sorted = [...words].sort((a, b) => compareFidel(a, b));
    expect(sorted).toEqual(['ሀ', 'ለ', 'ሐ', 'ሰ', 'አ', 'ፐ']);
  });

  it('sorts vowel orders 1 through 7 within a series', () => {
    const orders = ['ሆ', 'ሂ', 'ሀ', 'ሄ', 'ሁ', 'ህ', 'ሃ'];
    const sorted = [...orders].sort((a, b) => compareFidel(a, b));
    expect(sorted).toEqual(['ሀ', 'ሁ', 'ሂ', 'ሃ', 'ሄ', 'ህ', 'ሆ']);
  });

  it('places non-Ethiopic characters after by default and before when configured', () => {
    const mixed = ['abc', 'ሀ', '123', 'ለ'];
    expect([...mixed].sort((a, b) => compareFidel(a, b))).toEqual([
      'ሀ',
      'ለ',
      '123',
      'abc',
    ]);
    expect(
      [...mixed].sort((a, b) =>
        compareFidel(a, b, { nonEthiopicPlacement: 'before' }),
      ),
    ).toEqual(['123', 'abc', 'ሀ', 'ለ']);
  });

  it('handles equal strings and prefixes', () => {
    expect(compareFidel('ሰላም', 'ሰላም')).toBe(0);
    expect(compareFidel('ሰላ', 'ሰላም')).toBe(-1);
    expect(compareFidel('ሰላም', 'ሰላ')).toBe(1);
  });
});
