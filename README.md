# @hahu/core

Zero dependency TypeScript and JavaScript toolkit for Amharic and Ge'ez text. Works in Node 20+, browsers, Cloudflare Workers, Vercel Edge, React, Next.js, and Expo.

## Install

```bash
npm install @hahu/core
```

## Quick example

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
} from '@hahu/core';

normalizeText('ፀሐይ'); // 'ጸሀይ'
normalizeText('ፀሐይ', { mode: 'geez' }); // 'ፀሐይ'

expandSearchTerms('injera'); // ['injera', 'ኢንጀራ', 'እንጀራ', ...]

toEthiopic('selam'); // 'ሰላም'
toLatin('ሰላም'); // 'selam'
toSlug('አዲስ አበባ'); // 'adis abeba'

['ፐ', 'ለ', 'ሀ'].sort(compareFidel); // ['ሀ', 'ለ', 'ፐ']

toGeezNumeral(2016); // '፳፻፲፮'
fromGeezNumeral('፳፻፲፮'); // 2016

tokenizeWords('ሰላም፡ለኩልክሙ።'); // ['ሰላም', 'ለኩልክሙ']
splitSentences('ሰላም ነው። እንዴት ነህ?'); // ['ሰላም ነው', 'እንዴት ነህ']
```

## Modules

Every module can be imported on its own so bundlers only ship what you use.

### Search and normalization (`@hahu/core/search`)

Amharic has homophone letters (`ሀ/ሐ/ኀ`, `ሰ/ሠ`, `አ/ዐ`, `ጸ/ፀ`) and 1st/4th order pairs (`ሀ/ሃ`, `አ/ኣ`) that people mix up when typing. `normalizeText` collapses those by default in `amharic` mode, while `geez` mode keeps classical spelling intact.

```ts
import {
  normalizeText,
  expandSearchTerms,
  detectScript,
  isEthiopic,
  stripPunctuation,
} from '@hahu/core/search';

normalizeText('ሠላም ዓለም'); // 'ሰላም አለም'
normalizeText('ሠላም ዓለም', { mode: 'geez' }); // 'ሠላም ዓለም'
normalizeText('ሰላም፡ዓለም።', { normalizePunctuation: true }); // 'ሰላም አለም.'

detectScript('ሰላም'); // 'ethiopic'
detectScript('ሰላም selam'); // 'mixed'
isEthiopic('ሰላም'); // true

stripPunctuation('ሰላም፡ዓለም።'); // 'ሰላም ዓለም'
```

Use `expandSearchTerms` in a search bar so users can type either Latin or Ethiopic and still find matches:

```ts
const query = 'hawassa';
const terms = expandSearchTerms(query);

const results = items.filter((item) => {
  const title = normalizeText(item.title);
  return terms.some((term) => title.includes(normalizeText(term)));
});
```

### Transliteration (`@hahu/core/transliterate`)

Converts between Latin (phonetic or SERA) and Ethiopic Fidel, and builds ASCII URL slugs.

```ts
import { toEthiopic, toLatin, toSlug } from '@hahu/core/transliterate';

toEthiopic('tsehay'); // 'ጸሃይ'
toEthiopic('lwa mwa shwa'); // 'ሏ ሟ ሿ'
toEthiopic('Hager', { scheme: 'sera' }); // 'ሓገር'

toLatin('ፀሐይ'); // 'tsehay'
toLatin('ፀሐይ', { scheme: 'sera' }); // 'S2eHey'

toSlug('አዲስ አበባ 2026!'); // 'adis abeba 2026'
```

### Fidel sorting (`@hahu/core/sort`)

Sorts strings in traditional Ethiopic Fidel order (`ሀ` through `ፐ`, plus vowel orders 1 through 7 and labiovelars) instead of raw UTF16 code points.

```ts
import { compareFidel } from '@hahu/core/sort';

['አበባ', 'ሀገር', 'ለምለም'].sort(compareFidel);
// ['ሀገር', 'ለምለም', 'አበባ']

['abc', 'ሀ', '123'].sort((a, b) =>
  compareFidel(a, b, { nonEthiopicPlacement: 'before' }),
);
// ['123', 'abc', 'ሀ']
```

### Ge'ez numerals (`@hahu/core/numerals`)

Converts between positive integers and Ge'ez numerals (`፩`..`፺፱`, `፻`, `፼`). Invalid inputs throw `HahuError`.

```ts
import { toGeezNumeral, fromGeezNumeral } from '@hahu/core/numerals';
import { HahuError } from '@hahu/core';

toGeezNumeral(1999); // '፲፱፻፺፱'
toGeezNumeral(20304); // '፪፼፫፻፬'
fromGeezNumeral('፳፻፲፮'); // 2016

try {
  toGeezNumeral(0);
} catch (err) {
  if (err instanceof HahuError) {
    console.log(err.code); // 'UNSUPPORTED_NUMERAL'
  }
}
```

### Tokenization (`@hahu/core/tokenize`)

Splits text on Ethiopic (`፡`, `።`, `፣`, `፧`, `፨`) and ASCII delimiters.

```ts
import { tokenizeWords, splitSentences } from '@hahu/core/tokenize';

tokenizeWords('ሰላም፡ለኩልክሙ። እንዴት ናችሁ?');
// ['ሰላም', 'ለኩልክሙ', 'እንዴት', 'ናችሁ']

splitSentences('ሰላም ነው። እንዴት ነህ፧ ደህና ነኝ!');
// ['ሰላም ነው', 'እንዴት ነህ', 'ደህና ነኝ']
```

## Development

```bash
npm test
npm run typecheck
npm run build
```

## License

MIT
