import { swap } from './swap';

// Finds the smallest remaining value and swaps it into the next position.
// Always n(n-1)/2 comparisons but at most n - 1 swaps. Not stable: the long
// swap can jump a value over an equal one.
export function* selectionSort(a) {
  for (let i = 0; i < a.length - 1; i++) {
    let min = i;
    yield { type: 'pointer', i: min };
    for (let j = i + 1; j < a.length; j++) {
      yield { type: 'compare', i: min, j };
      if (a[j] < a[min]) {
        min = j;
        yield { type: 'pointer', i: min };
      }
    }
    if (min !== i) {
      swap(a, i, min);
      yield { type: 'swap', i, j: min };
    }
    yield { type: 'sorted', i };
  }
  yield { type: 'pointer', i: null };
}
