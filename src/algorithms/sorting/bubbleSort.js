import { swap } from './swap';

// Each pass swaps neighbours that are out of order, which carries the largest
// remaining value to the end. Stops early after a pass with no swaps, so an
// already sorted array takes one pass: O(n) best, O(n²) average and worst.
export function* bubbleSort(a) {
  for (let end = a.length - 1; end > 0; end--) {
    let swapped = false;
    for (let i = 0; i < end; i++) {
      yield { type: 'compare', i, j: i + 1 };
      if (a[i] > a[i + 1]) {
        swap(a, i, i + 1);
        swapped = true;
        yield { type: 'swap', i, j: i + 1 };
      }
    }
    yield { type: 'sorted', i: end };
    if (!swapped) return;
  }
}
