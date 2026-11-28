import { bfs } from './bfs';
import { dfs } from './dfs';
import { astar, dijkstra, greedy } from './bestFirst';

// Every search the Pathfinding page offers; its algorithm list is built from this
// table, so adding a search is one generator plus one entry here.
//
// A search is a generator function `(graph) => Generator<step, result>`:
//   graph:  see createGraph in src/lib/grid.js (start, end, neighbours, cost, estimate)
//   yields: { type: 'expand', cell, frontier } each time it expands a cell, where
//           `frontier` lists the cells it discovered from there
//   return: { path, cost } (path runs start -> end) or null if the end is unreachable
// The page animates the steps and then the path; the search only computes.
//
// `optimal`: 'cost' = always the cheapest path, 'moves' = the fewest moves
// (cheapest only without weights), null = no guarantee.
export const pathfindingAlgorithms = {
  dijkstra: {
    name: "Dijkstra's Algorithm",
    description: 'Expands the open cell with the lowest cost from the start. Uses a binary heap.',
    optimal: 'cost',
    run: dijkstra,
  },
  astar: {
    name: 'A* Search',
    description:
      'Like Dijkstra, but adds the Manhattan distance to the end, so it heads towards the end and expands fewer cells.',
    optimal: 'cost',
    run: astar,
  },
  greedy: {
    name: 'Greedy Best-First',
    description: 'Expands the open cell closest to the end, ignoring the cost so far. Fast, but the path can be expensive.',
    optimal: null,
    run: greedy,
  },
  bfs: {
    name: 'Breadth-First Search',
    description: 'Expands cells in rings of equal distance from the start, using a queue. Ignores weights.',
    optimal: 'moves',
    run: bfs,
  },
  dfs: {
    name: 'Depth-First Search',
    description: 'Follows one direction as far as it can, then backtracks, using a stack.',
    optimal: null,
    run: dfs,
  },
};
