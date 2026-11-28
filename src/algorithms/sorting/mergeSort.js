// Sorts each half, then merges the two sorted halves through a buffer.
// O(n log n) in every case, O(n) extra space, stable (ties take the left value).
export function* mergeSort(a) {
  yield* sortRange(a, 0, a.length - 1, new Array(a.length));
}

function* sortRange(a, lo, hi, buffer) {
  if (lo >= hi) return;
  const mid = (lo + hi) >> 1;
  yield* sortRange(a, lo, mid, buffer);
  yield* sortRange(a, mid + 1, hi, buffer);

  for (let k = lo; k <= hi; k++) buffer[k] = a[k];
  let i = lo;
  let j = mid + 1;
  for (let k = lo; k <= hi; k++) {
    let value;
    if (i > mid) value = buffer[j++];
    else if (j > hi) value = buffer[i++];
    else {
      // Positions i and j are where the two values started; earlier writes may
      // have moved what is drawn there, since the merge reads from the buffer.
      yield { type: 'compare', i, j };
      value = buffer[i] <= buffer[j] ? buffer[i++] : buffer[j++];
    }
    a[k] = value;
    yield { type: 'write', i: k, value };
  }
}
