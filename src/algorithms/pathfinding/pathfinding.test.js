import { describe, expect, it } from 'vitest';
import { pathfindingAlgorithms } from './index';
import { createGraph, EMPTY, WALL, WEIGHT, WEIGHT_COST } from '../../lib/grid';

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

// Reference answer: plain O(V²) Dijkstra over the same graph, no heap, no early exit.
function reference(graph, unitCost = false) {
  const dist = new Array(graph.size).fill(Infinity);
  const done = new Array(graph.size).fill(false);
  dist[graph.start] = 0;
  for (;;) {
    let best = -1;
    for (let i = 0; i < graph.size; i++) if (!done[i] && dist[i] < Infinity && (best === -1 || dist[i] < dist[best])) best = i;
    if (best === -1) break;
    done[best] = true;
    for (const n of graph.neighbours(best)) {
      const d = dist[best] + (unitCost ? 1 : graph.cost(n));
      if (d < dist[n]) dist[n] = d;
    }
  }
  return dist[graph.end];
}

function randomGrid(random, rows, cols) {
  const cells = new Uint8Array(rows * cols);
  for (let i = 0; i < cells.length; i++) {
    const r = random();
    cells[i] = r < 0.25 ? WALL : r < 0.4 ? WEIGHT : EMPTY;
  }
  const start = Math.floor(random() * cells.length);
  let end = Math.floor(random() * cells.length);
  if (end === start) end = (end + 1) % cells.length;
  cells[start] = EMPTY;
  cells[end] = EMPTY;
  return { rows, cols, cells, start, end };
}

function runSearch(search, graph) {
  const it = search(graph);
  const expanded = [];
  for (;;) {
    const { value, done } = it.next();
    if (done) return { result: value, expanded };
    expanded.push(value.cell);
  }
}

function checkPath(graph, cells, result) {
  const { path, cost } = result;
  expect(path[0]).toBe(graph.start);
  expect(path[path.length - 1]).toBe(graph.end);
  let total = 0;
  for (let k = 1; k < path.length; k++) {
    expect(graph.neighbours(path[k - 1])).toContain(path[k]); // adjacent and not a wall
    total += cells[path[k]] === WEIGHT ? WEIGHT_COST : 1;
  }
  expect(cost).toBe(total);
}

const grids = [];
const random = rng(7);
for (let t = 0; t < 250; t++) grids.push(randomGrid(random, 5 + Math.floor(random() * 12), 5 + Math.floor(random() * 20)));

describe.each(Object.entries(pathfindingAlgorithms))('%s', (key, algo) => {
  it('finds a valid path exactly when one exists, expanding each cell at most once', () => {
    for (const spec of grids) {
      const graph = createGraph(spec);
      const best = reference(graph);
      const { result, expanded } = runSearch(algo.run, graph);
      expect(new Set(expanded).size).toBe(expanded.length);
      if (best === Infinity) {
        expect(result).toBeNull();
      } else {
        expect(result).not.toBeNull();
        checkPath(graph, spec.cells, result);
        if (algo.optimal === 'cost') expect(result.cost).toBe(best);
        if (algo.optimal === 'moves') expect(result.path.length - 1).toBe(reference(graph, true));
      }
    }
  });
});

describe('comparisons the page is meant to show', () => {
  const rows = 21, cols = 41;
  const empty = { rows, cols, cells: new Uint8Array(rows * cols), start: 10 * cols + 5, end: 10 * cols + 35 };
  const expandedCount = (key, spec) => runSearch(pathfindingAlgorithms[key].run, createGraph(spec)).expanded.length;

  it('on an empty grid A* expands far fewer cells than Dijkstra and BFS', () => {
    expect(expandedCount('astar', empty)).toBeLessThan(expandedCount('dijkstra', empty) / 5);
    expect(expandedCount('astar', empty)).toBeLessThan(expandedCount('bfs', empty) / 5);
  });

  it('with weights, BFS can find a path with fewer moves but a higher cost than Dijkstra', () => {
    // A band of weights 7 cells wide across the direct route (7 × 4 = 28 extra),
    // with a gap at the top that costs 16 extra moves to reach.
    const cells = new Uint8Array(rows * cols);
    for (let r = 3; r < rows; r++) for (let c = 17; c <= 23; c++) cells[r * cols + c] = WEIGHT;
    const spec = { ...empty, cells };
    const graph = createGraph(spec);
    const viaBfs = runSearch(pathfindingAlgorithms.bfs.run, graph).result;
    const viaDijkstra = runSearch(pathfindingAlgorithms.dijkstra.run, graph).result;
    expect(viaBfs.cost).toBeGreaterThan(viaDijkstra.cost);
    expect(viaBfs.path.length).toBeLessThan(viaDijkstra.path.length);
  });
});
