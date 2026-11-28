import { swap } from './swap';

// Builds a max-heap in the array (children of i at 2i+1 and 2i+2), then
// repeatedly swaps the largest value (the root) to the end and restores the heap.
// O(n log n) in every case, O(1) extra space, not stable.
export function* heapSort(a) {
  const n = a.length;
  for (let i = (n >> 1) - 1; i >= 0; i--) yield* siftDown(a, i, n);
  for (let end = n - 1; end > 0; end--) {
    swap(a, 0, end);
    yield { type: 'swap', i: 0, j: end };
    yield { type: 'sorted', i: end };
    yield* siftDown(a, 0, end);
  }
  if (n > 0) yield { type: 'sorted', i: 0 };
}

// Move a[i] down until it is larger than both children (within the first n values).
function* siftDown(a, i, n) {
  for (;;) {
    const left = 2 * i + 1;
    const right = left + 1;
    let largest = i;
    if (left < n) {
      yield { type: 'compare', i: left, j: largest };
      if (a[left] > a[largest]) largest = left;
    }
    if (right < n) {
      yield { type: 'compare', i: right, j: largest };
      if (a[right] > a[largest]) largest = right;
    }
    if (largest === i) return;
    swap(a, i, largest);
    yield { type: 'swap', i, j: largest };
    i = largest;
  }
}
