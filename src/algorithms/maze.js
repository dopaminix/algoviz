import { toIndex } from '../lib/grid';

const DIRECTIONS = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];

// Randomized depth-first search ("recursive backtracker"), with an explicit stack.
// Rooms are the cells with an odd row and an odd column; everything else starts
// as wall. From the current room, pick a random unvisited room two cells away and
// open the wall cell between them; when there is none, backtrack. Every room is
// reached exactly once, so the result is a perfect maze: one path between any two
// rooms (a spanning tree). On a 21 × 41 grid: 200 rooms + 199 openings.
//
// Yields { open: [cells] } for each carving step, so the page can animate it.
export function* recursiveBacktracker(rows, cols, random = Math.random) {
  const visited = new Uint8Array(rows * cols);
  const first = toIndex(1, 1, cols);
  visited[first] = 1;
  const stack = [[1, 1]];
  yield { open: [first] };

  while (stack.length > 0) {
    const [row, col] = stack[stack.length - 1];
    const options = [];
    for (const [dr, dc] of DIRECTIONS) {
      const r = row + 2 * dr;
      const c = col + 2 * dc;
      if (r > 0 && r < rows - 1 && c > 0 && c < cols - 1 && !visited[toIndex(r, c, cols)]) {
        options.push([r, c, dr, dc]);
      }
    }
    if (options.length === 0) {
      stack.pop();
      continue;
    }
    const [r, c, dr, dc] = options[Math.floor(random() * options.length)];
    visited[toIndex(r, c, cols)] = 1;
    stack.push([r, c]);
    yield { open: [toIndex(row + dr, col + dc, cols), toIndex(r, c, cols)] };
  }
}
