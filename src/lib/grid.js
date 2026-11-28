// The board is a rows × cols grid stored row by row in flat typed arrays:
// the cell at (row, col) has index row * cols + col.

export const ROWS = 21;
export const COLS = 41;

// What a cell contains.
export const EMPTY = 0;
export const WALL = 1;
export const WEIGHT = 2;

// Entering a weighted cell costs this much; entering any other cell costs 1.
export const WEIGHT_COST = 5;

export const toIndex = (row, col, cols = COLS) => row * cols + col;
export const toRowCol = (i, cols = COLS) => [Math.floor(i / cols), i % cols];

// The graph the search algorithms work on. It is plain data plus functions, with
// no React in it, so the algorithms can run in tests exactly as in the browser.
// The grid is an implicit graph: neighbours are computed, not stored.
export function createGraph({ rows = ROWS, cols = COLS, cells, start, end }) {
  const [endRow, endCol] = toRowCol(end, cols);
  return {
    rows,
    cols,
    size: rows * cols,
    start,
    end,
    cost: (i) => (cells[i] === WEIGHT ? WEIGHT_COST : 1),
    // Up, right, down, left. The order decides which of several equally good paths is found.
    neighbours(i) {
      const row = Math.floor(i / cols);
      const col = i % cols;
      const out = [];
      if (row > 0 && cells[i - cols] !== WALL) out.push(i - cols);
      if (col < cols - 1 && cells[i + 1] !== WALL) out.push(i + 1);
      if (row < rows - 1 && cells[i + cols] !== WALL) out.push(i + cols);
      if (col > 0 && cells[i - 1] !== WALL) out.push(i - 1);
      return out;
    },
    // Manhattan distance to the end. Every move costs at least 1, so this never
    // overestimates the remaining cost: A* with it finds the cheapest path.
    estimate(i) {
      return Math.abs(Math.floor(i / cols) - endRow) + Math.abs((i % cols) - endCol);
    },
  };
}

// Follow parent pointers back from the end. Returns { path, cost } with the path
// running start -> end, or null if the end was never reached.
export function tracePath(graph, prev) {
  const path = [];
  for (let i = graph.end; i !== -1; i = prev[i]) path.push(i);
  path.reverse();
  if (path[0] !== graph.start) return null;
  let cost = 0;
  for (let k = 1; k < path.length; k++) cost += graph.cost(path[k]);
  return { path, cost };
}
