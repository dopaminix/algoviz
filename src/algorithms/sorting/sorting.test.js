import { describe, expect, it } from 'vitest';
import { sortingAlgorithms } from './index';

// Deterministic pseudo-random numbers, so a failure can be reproduced.
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

// Run a sort on a copy and collect its steps.
function run(sort, input) {
  const array = [...input];
  const steps = [...sort(array)];
  return { array, steps };
}

// Apply the steps to another copy, the way the page does.
function replay(input, steps) {
  const a = [...input];
  for (const step of steps) {
    if (step.type === 'swap') [a[step.i], a[step.j]] = [a[step.j], a[step.i]];
    if (step.type === 'write') a[step.i] = step.value;
  }
  return a;
}

const count = (steps, type) => steps.filter((s) => s.type === type).length;

const inputs = [];
const random = rng(42);
for (let t = 0; t < 300; t++) {
  const n = Math.floor(random() * 60);
  inputs.push(Array.from({ length: n }, () => Math.floor(random() * (t % 3 === 0 ? 5 : 100))));
}
inputs.push([], [7], [2, 1], [1, 2, 3, 4, 5], [5, 4, 3, 2, 1], [3, 3, 3, 3]);

describe.each(Object.entries(sortingAlgorithms))('%s', (key, { run: sort }) => {
  it('sorts every input, and its steps replay to the same result', () => {
    for (const input of inputs) {
      const expected = [...input].sort((x, y) => x - y);
      const { array, steps } = run(sort, input);
      expect(array).toEqual(expected);
      expect(replay(input, steps)).toEqual(expected);
    }
  });

  it('only refers to indexes inside the array', () => {
    const bad = [];
    for (const input of inputs) {
      for (const step of run(sort, input).steps) {
        for (const index of [step.i, step.j]) {
          if (index === undefined || index === null) continue;
          if (!(index >= 0 && index < input.length)) bad.push({ input, step });
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it('marks a position sorted only once it holds its final value', () => {
    for (const input of inputs) {
      const expected = [...input].sort((x, y) => x - y);
      const a = [...input];
      for (const step of sortingAlgorithms[key].run(a)) {
        if (step.type === 'sorted') {
          // `a` is the algorithm's own array, so at this moment it holds the current state.
          expect(a[step.i]).toBe(expected[step.i]);
        }
      }
    }
  });
});

describe('operation counts match the textbook formulas', () => {
  const n = 10;
  const sorted = Array.from({ length: n }, (_, i) => i);
  const reversed = [...sorted].reverse();
  const comparisons = (key, input) => count(run(sortingAlgorithms[key].run, input).steps, 'compare');
  const swaps = (key, input) => count(run(sortingAlgorithms[key].run, input).steps, 'swap');

  it('bubble sort: n(n-1)/2 comparisons when reversed, n-1 when already sorted', () => {
    expect(comparisons('bubble', reversed)).toBe((n * (n - 1)) / 2);
    expect(swaps('bubble', reversed)).toBe((n * (n - 1)) / 2);
    expect(comparisons('bubble', sorted)).toBe(n - 1);
  });

  it('insertion sort: n-1 comparisons when already sorted', () => {
    expect(comparisons('insertion', sorted)).toBe(n - 1);
    expect(swaps('insertion', sorted)).toBe(0);
  });

  it('selection sort: always n(n-1)/2 comparisons, at most n-1 swaps', () => {
    for (const input of [sorted, reversed, inputs[1]]) {
      const m = input.length;
      expect(comparisons('selection', input)).toBe((m * (m - 1)) / 2);
      expect(swaps('selection', input)).toBeLessThanOrEqual(Math.max(m - 1, 0));
    }
  });

  it('quick sort with the last element as pivot: n(n-1)/2 comparisons on sorted input', () => {
    expect(comparisons('quick', sorted)).toBe((n * (n - 1)) / 2);
  });

  it('merge sort: n log n writes, at most n log n comparisons', () => {
    const big = Array.from({ length: 64 }, (_, i) => (i * 37) % 64);
    const { steps } = run(sortingAlgorithms.merge.run, big);
    expect(count(steps, 'write')).toBe(64 * 6);
    expect(count(steps, 'compare')).toBeLessThanOrEqual(64 * 6);
  });
});
