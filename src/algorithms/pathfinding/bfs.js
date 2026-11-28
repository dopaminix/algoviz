import { tracePath } from '../../lib/grid';

// Breadth-first search: expands cells in order of the number of moves from the
// start, using a FIFO queue. Ignores weights, so it finds the path with the
// fewest moves, which is the cheapest path only when no cell is weighted.
// O(V + E) time; each cell enters the queue at most once.
export function* bfs(graph) {
  const prev = new Int32Array(graph.size).fill(-1);
  const seen = new Uint8Array(graph.size);
  const queue = [graph.start];
  let head = 0; // read position: dequeue is O(1) without shifting the array
  seen[graph.start] = 1;

  while (head < queue.length) {
    const cell = queue[head++];
    if (cell === graph.end) {
      yield { type: 'expand', cell, frontier: [] };
      return tracePath(graph, prev);
    }
    const frontier = [];
    for (const next of graph.neighbours(cell)) {
      // Marked when queued, not when expanded, so no cell is queued twice.
      if (seen[next]) continue;
      seen[next] = 1;
      prev[next] = cell;
      queue.push(next);
      frontier.push(next);
    }
    yield { type: 'expand', cell, frontier };
  }
  return null;
}
