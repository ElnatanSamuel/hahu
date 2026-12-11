import { FIDEL_INFO_MAP, isEthiopicCodePoint } from '../tables/fidel.js';
import type { SortOptions } from '../types.js';

function getCharRank(char: string): { isEthiopic: boolean; rank: number } {
  const info = FIDEL_INFO_MAP.get(char);
  if (info !== undefined) {
    return { isEthiopic: true, rank: info.rank };
  }
  const cp = char.codePointAt(0)!;
  if (isEthiopicCodePoint(cp)) {
    return { isEthiopic: true, rank: 10000 + cp };
  }
  return { isEthiopic: false, rank: cp };
}

/**
 * Compares two strings in traditional Ethiopic Fidel order
 * (base consonant order, then 1st through 7th vowel orders, plus labiovelars).
 */
export function compareFidel(
  a: string,
  b: string,
  options: SortOptions = {},
): number {
  if (a === b) {
    return 0;
  }

  const nonEthiopicPlacement = options.nonEthiopicPlacement ?? 'after';
  let i = 0;
  let j = 0;

  while (i < a.length && j < b.length) {
    const cpA = a.codePointAt(i)!;
    const cpB = b.codePointAt(j)!;
    const chA = String.fromCodePoint(cpA);
    const chB = String.fromCodePoint(cpB);
    i += chA.length;
    j += chB.length;

    if (chA === chB) {
      continue;
    }

    const rankA = getCharRank(chA);
    const rankB = getCharRank(chB);

    if (rankA.isEthiopic !== rankB.isEthiopic) {
      if (nonEthiopicPlacement === 'before') {
        return rankA.isEthiopic ? 1 : -1;
      }
      return rankA.isEthiopic ? -1 : 1;
    }

    return rankA.rank < rankB.rank ? -1 : 1;
  }

  return i < a.length ? 1 : j < b.length ? -1 : 0;
}
