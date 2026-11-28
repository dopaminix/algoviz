import { tracePath } from '../../lib/grid';

// Depth-first search with an explicit stack (no recursion, so no stack overflow
// on big grids). Goes as deep as it can along one direction before backtracking.
// Finds a path, usually not a short one. O(V + E) time.
//
// A cell is marked visited when it is popped, not when it is pushed: that is
// what makes the order a true depth-first order. A cell can be on the stack more
// than once; the copies pushed later come off first, and stale ones are skipped.
export function* dfs(graph) {
  const prev = new Int32Array(graph.size).fill(-1);
  const visited = new Uint8Array(graph.size);
  const stack = [graph.start];

  while (stack.length > 0) {
    const cell = stack.pop();
    if (visited[cell]) continue;
    visited[cell] = 1;
    if (cell === graph.end) {
      yield { type: 'expand', cell, frontier: [] };
      return tracePath(graph, prev);
    }
    const next = graph.neighbours(cell).filter((n) => !visited[n]);
    // Push in reverse so the first direction (up) is popped, and explored, first.
    for (let k = next.length - 1; k >= 0; k--) {
      prev[next[k]] = cell;
      stack.push(next[k]);
    }
    yield { type: 'expand', cell, frontier: next };
  }
  return null;
}
