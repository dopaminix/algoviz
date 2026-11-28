import { swap } from './swap';

// Lomuto partition with the last value as the pivot: everything smaller ends up
// left of it, and the pivot lands in its final position. O(n log n) on average,
// but O(n²) when the input is already sorted or reversed (every pivot is an
// extreme), which the "Reversed" preset shows. Not stable.
export function* quickSort(a) {
  yield* sortRange(a, 0, a.length - 1);
  yield { type: 'pointer', i: null };
}

function* sortRange(a, lo, hi) {
  if (lo > hi) return;
  if (lo === hi) {
    yield { type: 'sorted', i: lo };
    return;
  }
  const pivot = a[hi];
  yield { type: 'pointer', i: hi };
  let store = lo;
  for (let j = lo; j < hi; j++) {
    yield { type: 'compare', i: j, j: hi };
    if (a[j] < pivot) {
      if (store !== j) {
        swap(a, store, j);
        yield { type: 'swap', i: store, j };
      }
      store++;
    }
  }
  if (store !== hi) {
    swap(a, store, hi);
    yield { type: 'swap', i: store, j: hi };
  }
  yield { type: 'sorted', i: store };
  yield* sortRange(a, lo, store - 1);
  yield* sortRange(a, store + 1, hi);
}
