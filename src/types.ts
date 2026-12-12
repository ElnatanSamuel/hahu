/**
 * Processing mode controlling strictness of Ge'ez vs. Amharic normalization.
 */
export type HahuMode = 'amharic' | 'geez';

/**
 * Detected script classification for a text string.
 */
export type ScriptType = 'ethiopic' | 'latin' | 'mixed' | 'other';

/**
 * Romanization scheme for Ethiopic-to-Latin transliteration.
 */
export type TransliterationScheme = 'phonetic' | 'sera';

/**
 * Options for `normalizeText`.
 */
export interface NormalizeOptions {
  /**
   * Processing mode: `'amharic'` (default, forgiving search/normalization)
   * or `'geez'` (preserves classical distinctions).
   */
  mode?: HahuMode;
  /**
   * Collapse homophone series (`ሀ/ሐ/ኀ -> ሀ`, `ሰ/ሠ -> ሰ`, `አ/ዐ -> አ`, `ጸ/ፀ -> ጸ`).
   * Defaults to `true` in `'amharic'` mode and `false` in `'geez'` mode.
   */
  homophones?: boolean;
  /**
   * Collapse 1st-order (ə) and 4th-order (a) variants where commonly interchanged
   * in casual Amharic spelling (e.g., `ሀ/ሃ`, `አ/ኣ`).
   * Defaults to `true` in `'amharic'` mode and `false` in `'geez'` mode.
   */
  collapseFirstFourth?: boolean;
  /**
   * Map Ethiopic punctuation (`፡`, `።`, `፣`, etc.) to standard ASCII equivalents.
   * Defaults to `false`.
   */
  normalizePunctuation?: boolean;
  /**
   * Lowercase any embedded Latin characters.
   * Defaults to `true`.
   */
  lowercase?: boolean;
}

/**
 * Options for `expandSearchTerms`.
 */
export interface ExpandOptions {
  /** Processing mode. Defaults to `'amharic'`. */
  mode?: HahuMode;
  /** Include transliterated counterparts (Latin <-> Ethiopic). Defaults to `true`. */
  includeTransliterations?: boolean;
}

/**
 * Options for `toEthiopic`.
 */
export interface ToEthiopicOptions {
  /** Transliteration scheme hint. Defaults to `'phonetic'`. */
  scheme?: TransliterationScheme;
}

/**
 * Options for `toLatin`.
 */
export interface ToLatinOptions {
  /** Output romanization scheme. Defaults to `'phonetic'`. */
  scheme?: TransliterationScheme;
  /**
   * Insert epenthetic `'i'` after 6th-order (ሳድስ) consonants before another
   * Ethiopic character in `'phonetic'` mode (e.g., `'ትምህርት'` -> `'timihirt'`).
   * Defaults to `true`.
   */
  epentheticVowel?: boolean;
}

/**
 * Options for `compareFidel`.
 */
export interface SortOptions {
  /**
   * Where to place non-Ethiopic characters relative to Ethiopic characters.
   * Defaults to `'after'`.
   */
  nonEthiopicPlacement?: 'before' | 'after';
}
