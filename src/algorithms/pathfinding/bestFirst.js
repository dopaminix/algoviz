import { MinHeap } from '../../lib/MinHeap';
import { tracePath } from '../../lib/grid';

// Dijkstra, A* and Greedy Best-First Search are the same loop: always expand the
// open cell with the lowest priority. Only the priority differs:
//   Dijkstra  g          (cost from the start)
//   A*        g + h      (h = Manhattan distance to the end, never an overestimate)
//   Greedy    h          (ignores the cost so far: fast, but not the cheapest path)
// Open cells live in a binary heap, so each push/pop is O(log V) and the search is
// O(E log V). When a cheaper route to a queued cell is found it is pushed again,
// and the stale entry is skipped when it comes out ("lazy deletion").
// Ties go to the cell nearer the end, then to the one queued first.
function* bestFirst(graph, priority) {
  const cost = new Float64Array(graph.size).fill(Infinity);
  const prev = new Int32Array(graph.size).fill(-1);
  const closed = new Uint8Array(graph.size);
  const open = new MinHeap((a, b) => {
    if (a.priority !== b.priority) return a.priority < b.priority;
    if (a.estimate !== b.estimate) return a.estimate < b.estimate;
    return a.order < b.order;
  });
  let order = 0;

  const enqueue = (cell) => {
    const estimate = graph.estimate(cell);
    open.push({ cell, priority: priority(cost[cell], estimate), estimate, order: order++ });
  };

  cost[graph.start] = 0;
  enqueue(graph.start);

  while (open.size > 0) {
    const { cell } = open.pop();
    if (closed[cell]) continue; // stale entry
    closed[cell] = 1;
    if (cell === graph.end) {
      yield { type: 'expand', cell, frontier: [] };
      return tracePath(graph, prev);
    }
    const frontier = [];
    for (const next of graph.neighbours(cell)) {
      if (closed[next]) continue;
      const newCost = cost[cell] + graph.cost(next);
      if (newCost < cost[next]) {
        if (cost[next] === Infinity) frontier.push(next);
        cost[next] = newCost;
        prev[next] = cell;
        enqueue(next);
      }
    }
    yield { type: 'expand', cell, frontier };
  }
  return null;
}

export const dijkstra = (graph) => bestFirst(graph, (g) => g);
export const astar = (graph) => bestFirst(graph, (g, h) => g + h);
export const greedy = (graph) => bestFirst(graph, (g, h) => h);
