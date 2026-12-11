/**
 * Ge'ez numeral character tables and value mappings.
 */

export const GEEZ_UNITS: readonly string[] = [
  '፩',
  '፪',
  '፫',
  '፬',
  '፭',
  '፮',
  '፯',
  '፰',
  '፱',
] as const;

export const GEEZ_TENS: readonly string[] = [
  '፲',
  '፳',
  '፴',
  '፵',
  '፶',
  '፷',
  '፸',
  '፹',
  '፺',
] as const;

export const GEEZ_HUNDRED = '፻';
export const GEEZ_TEN_THOUSAND = '፼';

export const GEEZ_UNIT_VALUES: Readonly<Record<string, number>> = {
  '፩': 1,
  '፪': 2,
  '፫': 3,
  '፬': 4,
  '፭': 5,
  '፮': 6,
  '፯': 7,
  '፰': 8,
  '፱': 9,
};

export const GEEZ_TENS_VALUES: Readonly<Record<string, number>> = {
  '፲': 10,
  '፳': 20,
  '፴': 30,
  '፵': 40,
  '፶': 50,
  '፷': 60,
  '፸': 70,
  '፹': 80,
  '፺': 90,
};

export const GEEZ_NUMERAL_VALUES: Readonly<Record<string, number>> = {
  ...GEEZ_UNIT_VALUES,
  ...GEEZ_TENS_VALUES,
  [GEEZ_HUNDRED]: 100,
  [GEEZ_TEN_THOUSAND]: 10000,
};
