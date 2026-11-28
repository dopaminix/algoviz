import { swap } from './swap';

// Grows a sorted prefix: each new value moves left past the larger values until
// it fits. O(n) on sorted input (one comparison per value), O(n²) worst case.
// Moved with adjacent swaps so every frame shows a full array; the textbook
// version shifts values right and writes the key once (same comparisons, fewer writes).
export function* insertionSort(a) {
  for (let i = 1; i < a.length; i++) {
    yield { type: 'pointer', i };
    for (let j = i; j > 0; j--) {
      yield { type: 'compare', i: j - 1, j };
      if (a[j - 1] <= a[j]) break; // <= keeps equal values in order: stable
      swap(a, j - 1, j);
      yield { type: 'swap', i: j - 1, j };
    }
  }
  yield { type: 'pointer', i: null };
}
