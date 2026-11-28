# AlgoViz

Sorting and pathfinding algorithms, step by step: pause on any step, draw walls and weighted cells, and
compare algorithms on the same input. Built with React 19, Tailwind CSS 4 and Vite; runs entirely in the browser.

**Live demo:** https://dopaminix.github.io/algoviz/

## Features

**Sorting:** Bubble, Insertion, Selection, Merge, Quick and Heap Sort
- Play, pause, step one operation at a time, stop; speed from 1 to 4000 steps per second
- Input presets: random, nearly sorted, reversed, few unique (shows best and worst cases)
- Live comparison and write counts; every run uses the same input, so a table compares the algorithms
- Bars coloured by value; compared, moved and pivot bars highlighted; bars brighten once in their final position
- Each algorithm's best/average/worst time, extra space and stability

**Pathfinding:** Dijkstra, A*, Greedy Best-First, BFS and DFS
- Draw walls and weighted cells (cost 5), drag the start and end, carve a random maze
- Watch the frontier spread and the path traced; play, pause, step, stop
- After a run, drag the start or end and the path is recomputed instantly
- A table solves every algorithm on the current grid: cells expanded, moves and cost
- Weights show the difference between the cheapest path (Dijkstra, A*) and the fewest moves (BFS)

Keyboard: Space plays or pauses, → steps, Esc stops.

## How it works

Every algorithm is a **generator function**. It only computes, and `yield`s a description of each step:
a sort yields `{ type: 'compare' | 'swap' | 'write' | 'pointer' | 'sorted', ... }`, a search yields
`{ type: 'expand', cell, frontier }` and returns the path. One shared **player** (`src/lib/player.js`) pulls
steps on `requestAnimationFrame`, applies as many as the speed allows, and re-renders once per frame. Pause,
step and stop are just "stop pulling", "pull one" and "drop the generator", so no algorithm contains timing,
drawing or counting code, and the same generators run unchanged in the unit tests.

- **Dijkstra, A\* and Greedy** are one best-first loop over a binary heap (`bestFirst.js`) with different
  priorities: `g`, `g + h`, `h` (h = Manhattan distance, which never overestimates since every move costs ≥ 1).
- **BFS** uses a queue with a moving head index (O(1) dequeue); **DFS** uses an explicit stack and marks cells
  when popped, which gives true depth-first order.
- **Maze:** randomized depth-first search (recursive backtracker) with an explicit stack: a perfect maze,
  every room reachable by exactly one path.
- **Grid** cells are flat typed arrays; the grid is an implicit graph (neighbours computed, not stored).
  Cells are memoized React components, so a frame re-renders only the cells that changed.

## Adding an algorithm

Write a generator with the contract documented at the top of `src/algorithms/sorting/index.js` or
`src/algorithms/pathfinding/index.js` and add one entry to that registry. The page lists, the Home page,
the comparison tables and the tests pick it up automatically.

## Running locally

Requires Node.js 18+. The quickest way:

```bash
python3 run.py            # installs dependencies if needed, starts the dev server, opens the browser
python3 run.py preview    # production build, served as GitHub Pages will serve it
python3 run.py test       # lint + unit tests
```

Or with npm directly:

```bash
npm install
npm run dev       # http://localhost:5173/algoviz/
npm test          # unit tests (Vitest)
npm run lint
npm run build     # production build in dist/
```

## Tests

`npm test` runs Vitest on the algorithms:
- every sort on 300+ random and edge-case arrays; its steps, replayed on a copy, must give the same sorted array;
  operation counts match the textbook formulas (e.g. bubble sort on reversed input: n(n−1)/2 comparisons)
- every search on 250 random grids with walls and weights, against a reference O(V²) Dijkstra: a path is found
  exactly when one exists, it is valid, and Dijkstra/A* find the cheapest one, BFS the fewest moves
- 300 generated mazes are perfect (200 rooms, 199 openings, all connected)

## Deployment

`.github/workflows/deploy.yml` lints, tests and builds on every push to `main`, then publishes `dist/` to
GitHub Pages (Settings → Pages → Source: GitHub Actions). The build copies `index.html` to `404.html`, so
links like `/algoviz/pathfinding` work on Pages, which has no server-side routing.

## Project structure

```
src/
├── algorithms/
│   ├── sorting/        # 6 sort generators + registry (index.js) + tests
│   ├── pathfinding/    # bfs, dfs, bestFirst (Dijkstra, A*, Greedy) + registry + tests
│   └── maze.js         # recursive backtracker (+ test)
├── lib/
│   ├── player.js       # step player on requestAnimationFrame (play, pause, step, stop, speed)
│   ├── grid.js         # grid model, implicit graph, path tracing
│   ├── search.js       # applies search steps to what the grid shows; instant solve
│   └── MinHeap.js      # binary heap for the best-first searches
├── components/         # UI kit (ui.jsx), player controls, navbar, footer, logo
├── pages/              # Home, Sorting, Pathfinding
├── theme.js            # colours shared by pages and previews
└── index.css           # Tailwind, fonts, animations
```

## Author

Mohammad Aasim
