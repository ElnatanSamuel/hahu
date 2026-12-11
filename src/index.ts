export { HahuError } from './errors.js';
export type { HahuErrorCode } from './errors.js';

export type {
  ExpandOptions,
  HahuMode,
  NormalizeOptions,
  ScriptType,
  SortOptions,
  ToEthiopicOptions,
  ToLatinOptions,
  TransliterationScheme,
} from './types.js';

export {
  detectScript,
  expandSearchTerms,
  isEthiopic,
  normalizeText,
  stripPunctuation,
} from './search/index.js';

export { toEthiopic, toLatin, toSlug } from './transliterate/index.js';

export { compareFidel } from './sort/index.js';

export { fromGeezNumeral, toGeezNumeral } from './numerals/index.js';

export { splitSentences, tokenizeWords } from './tokenize/index.js';
