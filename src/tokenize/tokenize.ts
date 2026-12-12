const WORD_DELIMITER_RE = /[\s\u1360-\u1368.,!?;:"()[\]{}<>/\\|@#$%^&*_+=~`]+/u;
const SENTENCE_DELIMITER_RE = /(?:።|፡፡|፧|፨|[.!?])+/u;

/**
 * Splits text on whitespace and Ethiopic/ASCII delimiters while keeping valid words intact.
 */
export function tokenizeWords(text: string): string[] {
  if (!text) {
    return [];
  }

  return text
    .split(WORD_DELIMITER_RE)
    .map((token) => token.replace(/^['’]+|['’]+$/g, '').trim())
    .filter((token) => token.length > 0);
}

/**
 * Splits text into sentences on `።`, `፡፡`, `.`, `!`, and `?`, trimming empty segments.
 */
export function splitSentences(text: string): string[] {
  if (!text) {
    return [];
  }

  return text
    .split(SENTENCE_DELIMITER_RE)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0);
}
