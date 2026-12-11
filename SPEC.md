# Project Spec: `hahu`

## 1. Overview & Goal
Build `hahu` (ሃሁ), a modern, zero-dependency TypeScript/JavaScript text-processing and search utility library for **Amharic** and **Ge'ez** (`U+1200`–`U+137F`, plus Ethiopic Supplement `U+1380`–`U+139F` and Ethiopic Extended `U+2D80`–`U+2DDF` blocks where applicable).
Target environments: Browsers, Node 20+, Edge runtimes (Cloudflare Workers, Vercel Edge), React/Next.js, and React Native/Expo.

## 2. Core Design Principles
- **Zero runtime dependencies** in core modules.
- **Strict TypeScript** (`strict: true`) with exported types for every function and option object.
- **Tree-shakeable subpath exports** (`hahu`, `hahu/search`, `hahu/transliterate`, `hahu/sort`, `hahu/numerals`, `hahu/tokenize`) with `"sideEffects": false`.
- **Deterministic & mode-aware**: Distinguish between `mode: "amharic"` (default, forgiving search/normalization) and `mode: "geez"` (preserves classical distinctions).
- **Fixture-driven testing**: All transformations and edge cases are verified against shared JSON test fixtures in `test/fixtures.json`.

## 3. Repository & Module Structure
```text
hahu/
├── package.json
├── tsconfig.json
├── tsup.config.ts
├── src/
│   ├── index.ts
│   ├── types.ts
│   ├── errors.ts
│   ├── tables/
│   │   ├── fidel.ts            # Full 7-order Fidel matrix + labiovelars + punctuation
│   │   ├── homophones.ts       # Homophone families (ሀ/ሐ/ኀ, ሰ/ሠ, አ/ዐ, ጸ/ፀ) & vowel-order maps
│   │   └── numerals.ts         # Ge'ez numerals (፩..፱, ፲..፺, ፻, ፼) & Arabic equivalents
│   ├── search/
│   │   ├── index.ts
│   │   ├── normalize.ts        # normalizeText(), expandSearchTerms()
│   │   └── detect.ts           # detectScript(), isEthiopic(), stripPunctuation()
│   ├── transliterate/
│   │   ├── index.ts
│   │   ├── toEthiopic.ts       # Latin -> Ethiopic longest-match phonetic/SERA converter
│   │   └── toLatin.ts          # Ethiopic -> Latin phonetic/SERA romanizer & toSlug()
│   ├── sort/
│   │   ├── index.ts
│   │   └── compareFidel.ts     # Fidel-order comparator
│   ├── numerals/
│   │   ├── index.ts
│   │   └── numerals.ts         # toGeezNumeral(), fromGeezNumeral()
│   └── tokenize/
│       ├── index.ts
│       └── tokenize.ts         # tokenizeWords(), splitSentences()
├── test/
│   ├── fixtures.json
│   ├── normalize.test.ts
│   ├── transliterate.test.ts
│   ├── compareFidel.test.ts
│   ├── numerals.test.ts
│   └── tokenize.test.ts
└── README.md
4. Public API & Behavioral Requirements
A. hahu/search

    normalizeText(input: string, options?: NormalizeOptions): string

        options.mode: 'amharic' | 'geez' (default 'amharic').

        options.homophones: boolean (default true in 'amharic', false in 'geez'). Collapses homophone series across all 7 orders (ሀ/ሐ/ኀ -> ሀ, ሰ/ሠ -> ሰ, አ/ዐ -> አ, ጸ/ፀ -> ጸ across each vowel order).

        options.collapseFirstFourth: boolean (default true in 'amharic', false in 'geez'). Collapses 1st-order (ə) and 4th-order (a) variants where commonly interchanged in casual Amharic spelling (e.g., ሀ/ሃ, አ/ኣ).

        options.normalizePunctuation: boolean (default false). Maps Ethiopic word space (፡), full stop (።), and comma (፣) to standard ASCII equivalents or spaces cleanly.

        options.lowercase: boolean (default true). Lowercases any embedded Latin characters.

    expandSearchTerms(query: string, options?: ExpandOptions): string[]

        Given a user search query in Ethiopic or phonetic Latin, returns deduplicated candidate/normalized search forms (e.g., handling ፀሐይ, ጸሃይ, and Latin input like tsehay / selam).

    detectScript(text: string): 'ethiopic' | 'latin' | 'mixed' | 'other'

    isEthiopic(text: string): boolean

    stripPunctuation(text: string): string

B. hahu/transliterate

    toEthiopic(input: string, options?: ToEthiopicOptions): string

        Uses longest-match-first tokenization so multi-letter clusters (sh, ch, ny, gn, ts, zh, kw, gw, qw, hw) resolve before single consonants.

        Supports vowel endings (a, u, i, e/ie, o) across orders and handles default/schwa (ə) cleanly.

        Preserves whitespace, punctuation, and unrecognized tokens safely without throwing.

    toLatin(input: string, options?: ToLatinOptions): string

        Converts Ethiopic syllables/marks into readable Latin (scheme?: 'phonetic' | 'sera', default 'phonetic').

    toSlug(input: string): string

        Transliterates Ethiopic/mixed text into lowercase hyphen-separated ASCII URL slugs.

C. hahu/sort

    compareFidel(a: string, b: string, options?: SortOptions): number

        Compares strings in traditional Ethiopic Fidel order (base consonant order, then 1st through 7th vowel orders, plus labiovelars).

        Configurable placement for non-Ethiopic characters (nonEthiopicPlacement?: 'before' | 'after', default 'after').

D. hahu/numerals

    toGeezNumeral(value: number): string

        Converts positive integers into standard Ge'ez numeral strings (፩..፺፱, ፻, ፼, compound values). Throws a typed HahuError on invalid/unsupported numbers (e.g., <= 0 or non-integers).

    fromGeezNumeral(ethiopicNumeral: string): number

        Parses Ge'ez numeral strings back into standard numbers; throws a typed HahuError on malformed sequences.

E. hahu/tokenize

    tokenizeWords(text: string): string[]

        Splits text on whitespace and Ethiopic/ASCII delimiters while keeping valid words intact.

    splitSentences(text: string): string[]

        Splits on ።, ፡፡, ., !, ? while trimming empty segments.

5. Error Handling & Build Setup

    Export a custom error class HahuError with machine-readable code values (INVALID_INPUT, UNSUPPORTED_NUMERAL, MALFORMED_GEEZ_NUMERAL).

    Configure package.json with "name": "hahu", "type": "module", "sideEffects": false, exports map for root (.) and all subpaths (./search, ./transliterate, ./sort, ./numerals, ./tokenize), files: ["dist"], and scripts for build (tsup), test (vitest run), typecheck (tsc --noEmit), and lint.

    Build with tsup generating ESM (.js), CJS (.cjs), and .d.ts declaration files for every entry point.

    Keep all code modular, readable, and well-commented with JSDoc on public functions.

6. Milestone 1 Deliverable

Generate the complete initial repository files (package.json, tsconfig.json, tsup.config.ts, src/errors.ts, src/types.ts, src/tables/*, src/search/*, src/transliterate/*, src/sort/*, src/numerals/*, src/tokenize/*, src/index.ts, test/fixtures.json, test/*.test.ts, and README.md) ready to install dependencies and pass npm test, npm run typecheck, and npm run build.


### Quick Setup

```bash
mkdir hahu && cd hahu
# paste the markdown above into SPEC.md

Then run your terminal agent (agy or claude) inside hahu/ with:

    Read SPEC.md and implement Milestone 1 completely, then install dependencies and run npm test, npm run typecheck, and npm run build until everything passes cleanly.