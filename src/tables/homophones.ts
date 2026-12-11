/**
 * Homophone series and 1st/4th-order normalization tables for Amharic.
 *
 * Homophone families:
 * - ሀ / ሐ / ኀ -> ሀ (plus ሗ / ኋ -> ኋ)
 * - ሰ / ሠ     -> ሰ (plus ሧ -> ሷ)
 * - አ / ዐ     -> አ
 * - ጸ / ፀ     -> ጸ
 */

function buildOrderMap(
  sources: readonly string[],
  targetBase: string,
): Record<string, string> {
  const map: Record<string, string> = {};
  const targetCode = targetBase.codePointAt(0)!;
  for (const src of sources) {
    const srcCode = src.codePointAt(0)!;
    for (let order = 0; order < 7; order++) {
      map[String.fromCodePoint(srcCode + order)] = String.fromCodePoint(
        targetCode + order,
      );
    }
  }
  return map;
}

export const HOMOPHONE_MAP: Readonly<Record<string, string>> = {
  // ሀ (U+1200) <- ሐ (U+1210), ኀ (U+1280)
  ...buildOrderMap(['ሐ', 'ኀ'], 'ሀ'),
  'ሗ': 'ኋ',
  // ሰ (U+1230) <- ሠ (U+1220)
  ...buildOrderMap(['ሠ'], 'ሰ'),
  'ሧ': 'ሷ',
  // አ (U+12A0) <- ዐ (U+12D0)
  ...buildOrderMap(['ዐ'], 'አ'),
  // ጸ (U+1338) <- ፀ (U+1340)
  ...buildOrderMap(['ፀ'], 'ጸ'),
};

/**
 * Collapses 4th-order (a) to 1st-order (ə) for laryngal/glottal series
 * where casual Amharic spelling frequently interchanges them (ሀ/ሃ, ሐ/ሓ, ኀ/ኃ, አ/ኣ, ዐ/ዓ).
 */
export const FIRST_FOURTH_COLLAPSE_MAP: Readonly<Record<string, string>> = {
  'ሃ': 'ሀ',
  'ሓ': 'ሐ',
  'ኃ': 'ኀ',
  'ኣ': 'አ',
  'ዓ': 'ዐ',
};
