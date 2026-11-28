import { createGraph } from './grid';

// What a search has shown on the grid so far.
export const NONE = 0;
export const FRONTIER = 1; // discovered, waiting to be expanded
export const VISITED = 2; // expanded
export const PATH = 3;

// A search's own steps followed by one 'path' step per path cell (start -> end).
// Composing generators with yield* keeps the path animation out of every algorithm.
export function* withPath(search, graph) {
  const result = yield* search(graph);
  if (result) for (const cell of result.path) yield { type: 'path', cell };
  return result;
}

export const emptyView = (size) => ({
  marks: new Uint8Array(size),
  expanded: 0,
  pathCells: 0,
  found: null, // true / false once the search has finished
  cost: null,
});

export const copyView = (view) => ({ ...view, marks: view.marks.slice() });

export function applySearchStep(view, step) {
  if (step.type === 'expand') {
    view.marks[step.cell] = VISITED;
    for (const cell of step.frontier) if (view.marks[cell] === NONE) view.marks[cell] = FRONTIER;
    view.expanded++;
  } else if (step.type === 'path') {
    view.marks[step.cell] = PATH;
    view.pathCells++;
  }
}

export function finishView(view, result) {
  view.found = result !== null;
  view.cost = result ? result.cost : null;
}

// Moves on the path so far (the start cell is not a move).
export const pathMoves = (view) => Math.max(0, view.pathCells - 1);

// Run a search to the end at once, without animation.
export function solve(search, grid) {
  const graph = createGraph(grid);
  const view = emptyView(graph.size);
  const steps = withPath(search, graph);
  for (;;) {
    const { value, done } = steps.next();
    if (done) {
      finishView(view, value);
      return view;
    }
    applySearchStep(view, value);
  }
}
