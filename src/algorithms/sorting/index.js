import { bubbleSort } from './bubbleSort';
import { insertionSort } from './insertionSort';
import { selectionSort } from './selectionSort';
import { mergeSort } from './mergeSort';
import { quickSort } from './quickSort';
import { heapSort } from './heapSort';

// Every sort the Sorting page offers; its algorithm list is built from this
// table, so adding a sort is one generator plus one entry here.
//
// A sort is a generator function `(array) => Generator<step>` that sorts `array`
// (a copy) in place and yields a step for everything it does:
//   { type: 'compare', i, j }      compared the values at i and j
//   { type: 'swap', i, j }         swapped them
//   { type: 'write', i, value }    wrote a value at i (merge sort)
//   { type: 'pointer', i }         highlight i (pivot, current minimum...); null clears it
//   { type: 'sorted', i }          i holds its final value
// The page replays the steps on the displayed array and counts comparisons and
// writes from them, so a sort contains no counting or drawing code.
// `pointer` names what the highlighted bar means for this sort (shown in the legend).
export const sortingAlgorithms = {
  bubble: {
    name: 'Bubble Sort',
    description: 'Swaps neighbours that are out of order; each pass carries the largest remaining value to the end.',
    time: { best: 'n', average: 'n²', worst: 'n²' },
    space: '1',
    stable: true,
    run: bubbleSort,
  },
  insertion: {
    name: 'Insertion Sort',
    description: 'Takes each value in turn and moves it left until it fits into the sorted part.',
    time: { best: 'n', average: 'n²', worst: 'n²' },
    space: '1',
    stable: true,
    pointer: 'Value being inserted (start of the pass)',
    run: insertionSort,
  },
  selection: {
    name: 'Selection Sort',
    description: 'Finds the smallest remaining value and swaps it into the next position.',
    time: { best: 'n²', average: 'n²', worst: 'n²' },
    space: '1',
    stable: false,
    pointer: 'Smallest so far',
    run: selectionSort,
  },
  merge: {
    name: 'Merge Sort',
    description: 'Sorts each half, then merges the two sorted halves.',
    time: { best: 'n log n', average: 'n log n', worst: 'n log n' },
    space: 'n',
    stable: true,
    run: mergeSort,
  },
  quick: {
    name: 'Quick Sort',
    description: 'Partitions around the last value (the pivot), then sorts each side.',
    time: { best: 'n log n', average: 'n log n', worst: 'n²' },
    space: 'log n',
    stable: false,
    pointer: 'Pivot',
    run: quickSort,
  },
  heap: {
    name: 'Heap Sort',
    description: 'Builds a max-heap, then repeatedly moves the largest value to the end.',
    time: { best: 'n log n', average: 'n log n', worst: 'n log n' },
    space: '1',
    stable: false,
    run: heapSort,
  },
};
