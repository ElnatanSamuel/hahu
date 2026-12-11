# hahu (ሃሁ)

Zero-dependency TypeScript/JavaScript text-processing and search utility library for **Amharic** and **Ge'ez**.

## Features

- **Search & Normalization (`hahu/search`)**: Amharic/Ge'ez mode-aware normalization, homophone series collapsing, 1st/4th-order collapsing, search term expansion, script detection, and punctuation stripping.
- **Transliteration (`hahu/transliterate`)**: Longest-match-first Latin-to-Ethiopic converter, phonetic and SERA Ethiopic-to-Latin romanization, and URL slug generation.
- **Sorting (`hahu/sort`)**: Traditional Ethiopic Fidel-order string comparator.
- **Numerals (`hahu/numerals`)**: Bidirectional Ge'ez (`፩`..`፼`) and Arabic integer conversion with typed `HahuError` validation.
- **Tokenization (`hahu/tokenize`)**: Word tokenization and sentence splitting for Ethiopic and mixed text.

## Installation

```bash
npm install hahu
```

## Quick Start

```ts
import {
  normalizeText,
  expandSearchTerms,
  toEthiopic,
  toLatin,
  toSlug,
  compareFidel,
  toGeezNumeral,
  fromGeezNumeral,
  tokenizeWords,
  splitSentences,
} from 'hahu';

normalizeText('ፀሐይ'); // 'ጸሀይ'
normalizeText('ፀሐይ', { mode: 'geez' }); // 'ፀሐይ'
toEthiopic('selam'); // 'ሰላም'
toLatin('ሰላም'); // 'selam'
toSlug('አዲስ አበባ'); // 'adis-abeba'
toGeezNumeral(2016); // '፳፻፲፮'
fromGeezNumeral('፳፻፲፮'); // 2016
```

## Subpath Exports

Tree-shakeable subpath imports are available for all modules:

- `hahu/search`
- `hahu/transliterate`
- `hahu/sort`
- `hahu/numerals`
- `hahu/tokenize`

## Scripts

```bash
npm test
npm run typecheck
npm run build
```
