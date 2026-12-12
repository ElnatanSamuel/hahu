import { HahuError } from '../errors.js';
import {
  GEEZ_HUNDRED,
  GEEZ_NUMERAL_VALUES,
  GEEZ_TEN_THOUSAND,
  GEEZ_TENS,
  GEEZ_TENS_VALUES,
  GEEZ_UNITS,
  GEEZ_UNIT_VALUES,
} from '../tables/numerals.js';

function formatUnder100(n: number): string {
  const tens = Math.floor(n / 10);
  const units = n % 10;
  let out = '';
  if (tens > 0) {
    out += GEEZ_TENS[tens - 1]!;
  }
  if (units > 0) {
    out += GEEZ_UNITS[units - 1]!;
  }
  return out;
}

function formatUnder10000(n: number): string {
  const hundreds = Math.floor(n / 100);
  const rem = n % 100;
  let out = '';
  if (hundreds > 0) {
    if (hundreds > 1) {
      out += formatUnder100(hundreds);
    }
    out += GEEZ_HUNDRED;
  }
  if (rem > 0) {
    out += formatUnder100(rem);
  }
  return out;
}

/**
 * Converts a positive safe integer into a standard Ge'ez numeral string.
 * Throws `HahuError` with code `'UNSUPPORTED_NUMERAL'` for non-integers or values `<= 0`.
 */
export function toGeezNumeral(value: number): string {
  if (!Number.isInteger(value) || value <= 0 || value > Number.MAX_SAFE_INTEGER) {
    throw new HahuError(
      'UNSUPPORTED_NUMERAL',
      `Unsupported numeral value: ${String(value)}. Expected a positive safe integer.`,
    );
  }

  if (value < 10000) {
    return formatUnder10000(value);
  }

  const high = Math.floor(value / 10000);
  const low = value % 10000;
  const highStr = high === 1 ? '' : toGeezNumeral(high);
  const lowStr = low > 0 ? formatUnder10000(low) : '';
  return `${highStr}${GEEZ_TEN_THOUSAND}${lowStr}`;
}

/**
 * Parses a Ge'ez numeral string back into a standard number.
 * Throws `HahuError` with code `'MALFORMED_GEEZ_NUMERAL'` on invalid or malformed input.
 */
export function fromGeezNumeral(ethiopicNumeral: string): number {
  if (typeof ethiopicNumeral !== 'string') {
    throw new HahuError(
      'MALFORMED_GEEZ_NUMERAL',
      'Expected a string for Ge\'ez numeral.',
    );
  }

  const trimmed = ethiopicNumeral.trim();
  if (!trimmed) {
    throw new HahuError(
      'MALFORMED_GEEZ_NUMERAL',
      'Ge\'ez numeral string cannot be empty.',
    );
  }

  let total = 0;
  let currentGroup = 0;
  let currentSub = 0;
  let seenTen = false;
  let seenUnit = false;
  let seenHundredInGroup = false;

  for (const ch of trimmed) {
    if (GEEZ_NUMERAL_VALUES[ch] === undefined) {
      throw new HahuError(
        'MALFORMED_GEEZ_NUMERAL',
        `Invalid Ge'ez numeral character: "${ch}" in "${ethiopicNumeral}".`,
      );
    }

    const tenVal = GEEZ_TENS_VALUES[ch];
    if (tenVal !== undefined) {
      if (seenTen || seenUnit) {
        throw new HahuError(
          'MALFORMED_GEEZ_NUMERAL',
          `Malformed Ge'ez numeral sequence: "${ethiopicNumeral}".`,
        );
      }
      currentSub += tenVal;
      seenTen = true;
      continue;
    }

    const unitVal = GEEZ_UNIT_VALUES[ch];
    if (unitVal !== undefined) {
      if (seenUnit) {
        throw new HahuError(
          'MALFORMED_GEEZ_NUMERAL',
          `Malformed Ge'ez numeral sequence: "${ethiopicNumeral}".`,
        );
      }
      currentSub += unitVal;
      seenUnit = true;
      continue;
    }

    if (ch === GEEZ_HUNDRED) {
      if (seenHundredInGroup || currentSub === 1) {
        throw new HahuError(
          'MALFORMED_GEEZ_NUMERAL',
          `Malformed Ge'ez numeral sequence: unexpected "${GEEZ_HUNDRED}" in "${ethiopicNumeral}".`,
        );
      }
      const mult = currentSub === 0 ? 1 : currentSub;
      currentGroup += mult * 100;
      currentSub = 0;
      seenTen = false;
      seenUnit = false;
      seenHundredInGroup = true;
      continue;
    }

    if (ch === GEEZ_TEN_THOUSAND) {
      const block = currentGroup + currentSub;
      if (block === 1) {
        throw new HahuError(
          'MALFORMED_GEEZ_NUMERAL',
          `Malformed Ge'ez numeral sequence: unexpected "${GEEZ_TEN_THOUSAND}" after "፩" in "${ethiopicNumeral}".`,
        );
      }
      const base = total === 0 && block === 0 ? 1 : total + block;
      if (base > Math.floor(Number.MAX_SAFE_INTEGER / 10000)) {
        throw new HahuError(
          'UNSUPPORTED_NUMERAL',
          `Ge'ez numeral exceeds safe integer range: "${ethiopicNumeral}".`,
        );
      }
      total = base * 10000;
      currentGroup = 0;
      currentSub = 0;
      seenTen = false;
      seenUnit = false;
      seenHundredInGroup = false;
    }
  }

  return total + currentGroup + currentSub;
}
