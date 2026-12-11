import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'search/index': 'src/search/index.ts',
    'transliterate/index': 'src/transliterate/index.ts',
    'sort/index': 'src/sort/index.ts',
    'numerals/index': 'src/numerals/index.ts',
    'tokenize/index': 'src/tokenize/index.ts',
  },
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  splitting: false,
  treeshake: true,
  sourcemap: true,
  target: 'es2022',
});
