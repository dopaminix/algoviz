import { memo, useMemo, useRef, useState } from 'react';
import { ChevronRight, Dices, Eraser, RotateCcw, Shuffle, Target } from 'lucide-react';
import { pathfindingAlgorithms } from '../algorithms/pathfinding';
import { recursiveBacktracker } from '../algorithms/maze';
import { COLS, createGraph, EMPTY, ROWS, toIndex, WALL, WEIGHT, WEIGHT_COST } from '../lib/grid';
import { DEFAULT_SPEED, SPEEDS, usePlayer } from '../lib/player';
import {
  applySearchStep,
  copyView,
  emptyView,
  finishView,
  FRONTIER,
  PATH,
  pathMoves,
  solve,
  VISITED,
  withPath,
} from '../lib/search';
import PlayerControls from '../components/PlayerControls';
import { Badge, Button, OptionList, PageHeader, Panel, PanelTitle, Segmented, Slider, Stat, StatusPill } from '../components/ui';
import { CELL_COLORS, CELL_MOTION, CELL_SWATCHES } from '../theme';

const SIZE = ROWS * COLS;
const MAZE_SPEED = 500; // carving steps per second: about one second for a full maze
// Above this many steps per second, cells change without animation: too many
// would animate at once, and the effect isn't visible at that speed anyway.
const MAX_ANIMATED_SPEED = 120;

const emptyGrid = () => ({ cells: new Uint8Array(SIZE), start: toIndex(10, 5), end: toIndex(10, 35) });

const LEGEND = [
  ['start', 'Start'],
  ['end', 'End'],
  ['wall', 'Wall'],
  ['weight', `Weight (costs ${WEIGHT_COST} to enter)`],
  ['frontier', 'Frontier (discovered)'],
  ['visited', 'Expanded'],
  ['path', 'Path'],
];

const OPTIMAL_BADGES = {
  cost: <Badge tone="good">min cost</Badge>,
  moves: <Badge tone="neutral">min moves</Badge>,
};

// One grid cell. Memoized with plain-value props, so a frame only re-renders the
// cells whose state changed, not all 861.
const Cell = memo(function Cell({ index, kind, mark, endpoint, editable, motion }) {
  let state = 'empty';
  if (endpoint) state = endpoint;
  else if (kind === WALL) state = 'wall';
  else if (mark === PATH) state = 'path';
  else if (mark === FRONTIER) state = 'frontier';
  else if (mark === VISITED) state = 'visited';
  else if (kind === WEIGHT) state = 'weight';
  return (
    <div
      data-cell={index}
      className={`flex aspect-square items-center justify-center rounded-[3px] ${CELL_COLORS[state]} ${
        motion ? CELL_MOTION[state] : ''
      } ${editable && endpoint ? 'cursor-grab' : ''} ${editable && state === 'empty' ? 'hover:bg-white/15' : ''}`}
    >
      {endpoint === 'start' && <ChevronRight className="pointer-events-none size-4/5" strokeWidth={3} />}
      {endpoint === 'end' && <Target className="pointer-events-none size-4/5" strokeWidth={2.75} />}
      {!endpoint && kind === WEIGHT && (
        <span
          className={`pointer-events-none size-[34%] rounded-full ${mark === PATH ? 'bg-amber-900/70' : 'bg-amber-300/80'}`}
        />
      )}
    </div>
  );
});

export default function Pathfinding() {
  const [player, status] = usePlayer();
  const [grid, setGrid] = useState(emptyGrid); // { cells, start, end }
  const [algoKey, setAlgoKey] = useState('astar');
  const [brush, setBrush] = useState('wall');
  const [speed, setSpeed] = useState(DEFAULT_SPEED);
  const [runKind, setRunKind] = useState(null); // 'search' | 'maze' while the player runs
  const [view, setView] = useState(null); // what the animated search has shown
  const [outcome, setOutcome] = useState(null); // 'stopped' after Stop
  // After a search finishes, edits re-run it instantly (`follow` = its key), so
  // dragging the start or end updates the path live.
  const [follow, setFollow] = useState(null);
  // Whether cells animate: only during, and right after, a search slow enough to
  // see it. Off for mazes and instant re-solves, which can change hundreds of
  // cells in one frame (expensive to paint, and nothing to see).
  const [motion, setMotion] = useState(false);
  const drag = useRef(null); // { mode, last } while the pointer is down on the grid

  const algo = pathfindingAlgorithms[algoKey];
  const idle = status === 'idle';
  const instant = useMemo(
    () => (follow ? solve(pathfindingAlgorithms[follow].run, grid) : null),
    [follow, grid],
  );
  const shown = instant ?? view;

  // Every algorithm on the current grid, solved without animation (each is well
  // under a millisecond here), for the comparison table.
  const comparison = useMemo(
    () =>
      runKind === 'maze'
        ? null
        : Object.entries(pathfindingAlgorithms).map(([key, entry]) => ({ key, name: entry.name, ...solve(entry.run, grid) })),
    [grid, runKind],
  );

  const clearSearch = () => {
    setFollow(null);
    setView(null);
    setOutcome(null);
    setMotion(false);
  };

  // The grid changed: an animated search's marks no longer apply.
  const gridEdited = () => {
    setView(null);
    setOutcome(null);
    setMotion(false);
  };

  const visualize = (paused) => {
    const graph = createGraph(grid);
    const work = emptyView(graph.size);
    const steps = withPath(algo.run, graph);
    clearSearch();
    setRunKind('search');
    setMotion(SPEEDS[speed] <= MAX_ANIMATED_SPEED);
    setView(copyView(work));
    player.start(
      {
        speed: SPEEDS[speed],
        advance() {
          const { value, done } = steps.next();
          if (done) {
            finishView(work, value);
            return false;
          }
          applySearchStep(work, value);
          return true;
        },
        commit: () => setView(copyView(work)),
        onEnd(reason) {
          setRunKind(null);
          setView(copyView(work));
          if (reason === 'done') setFollow(algoKey);
          else setOutcome('stopped');
        },
      },
      { paused },
    );
    if (paused) player.step();
  };

  // Randomized DFS maze, carved on screen by the same player.
  const generateMaze = () => {
    const cells = new Uint8Array(SIZE).fill(WALL);
    const start = toIndex(1, 1);
    const end = toIndex(ROWS - 2, COLS - 2);
    const steps = recursiveBacktracker(ROWS, COLS);
    clearSearch();
    setRunKind('maze');
    setGrid({ cells: cells.slice(), start, end });
    player.start({
      speed: MAZE_SPEED,
      advance() {
        const { value, done } = steps.next();
        if (done) return false;
        for (const i of value.open) cells[i] = EMPTY;
        return true;
      },
      commit: () => setGrid({ cells: cells.slice(), start, end }),
      onEnd() {
        setRunKind(null);
        setGrid({ cells: cells.slice(), start, end });
      },
    });
  };

  const scatterWeights = () => {
    setGrid((prev) => {
      const cells = prev.cells.slice();
      for (let i = 0; i < SIZE; i++) {
        if (cells[i] === EMPTY && i !== prev.start && i !== prev.end && Math.random() < 0.15) cells[i] = WEIGHT;
      }
      return { ...prev, cells };
    });
    gridEdited();
  };

  // Apply one edit. Functional update, so fast pointer moves never build on a stale grid.
  const edit = (i, mode) => {
    setGrid((prev) => {
      if (mode === 'start' || mode === 'end') {
        if (prev.cells[i] === WALL || i === prev.start || i === prev.end) return prev;
        return { ...prev, [mode]: i };
      }
      if (i === prev.start || i === prev.end) return prev;
      const value = mode === 'wall' ? WALL : mode === 'weight' ? WEIGHT : EMPTY;
      if (prev.cells[i] === value) return prev;
      const cells = prev.cells.slice();
      cells[i] = value;
      return { ...prev, cells };
    });
    gridEdited();
  };

  // Pointer events cover mouse, pen and touch. While dragging, the cell under the
  // pointer is found with elementFromPoint (a touch keeps sending events to the
  // cell where it started).
  const cellAt = (e) => {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-cell]');
    return el ? Number(el.dataset.cell) : null;
  };

  const onPointerDown = (e) => {
    if (!idle) return;
    const i = cellAt(e);
    if (i === null) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    let mode;
    if (i === grid.start) mode = 'start';
    else if (i === grid.end) mode = 'end';
    else if (brush === 'wall') mode = grid.cells[i] === WALL ? 'erase' : 'wall';
    else mode = grid.cells[i] === WEIGHT ? 'erase' : 'weight';
    drag.current = { mode, last: i };
    if (mode !== 'start' && mode !== 'end') edit(i, mode);
  };

  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const i = cellAt(e);
    if (i === null || i === d.last) return;
    d.last = i;
    edit(i, d.mode);
  };

  const endDrag = () => {
    drag.current = null;
  };

  const changeSpeed = (value) => {
    setSpeed(value);
    if (runKind === 'search') {
      player.setSpeed(SPEEDS[value]);
      setMotion(SPEEDS[value] <= MAX_ANIMATED_SPEED);
    }
  };

  const pill =
    status === 'paused'
      ? ['muted', 'Paused']
      : runKind === 'maze'
        ? ['running', 'Carving maze']
        : runKind === 'search'
          ? ['running', 'Searching']
          : shown?.found === true
            ? ['good', 'Path found']
            : shown?.found === false
              ? ['bad', 'No path']
              : outcome === 'stopped'
                ? ['muted', 'Stopped']
                : ['ready', 'Ready'];

  let statusText = '';
  if (shown?.found === true)
    statusText = `${pathfindingAlgorithms[follow ?? algoKey].name}: expanded ${shown.expanded} cells; path of ${pathMoves(shown)} moves, cost ${shown.cost}.`;
  else if (shown?.found === false) statusText = `No path: expanded ${shown.expanded} cells.`;
  else if (outcome === 'stopped') statusText = 'Stopped.';

  const reached = comparison?.filter((row) => row.found) ?? [];
  const fewestExpanded = Math.min(...(comparison ?? []).map((row) => row.expanded));
  const cheapest = Math.min(...reached.map((row) => row.cost));

  return (
    <div>
      <PageHeader eyebrow="Pathfinding" title="Pathfinding Visualizer">
        Draw walls and weighted cells or carve a maze, then watch each search explore the grid. After a run, drag
        the start or end and the path updates instantly.
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <aside className="flex flex-col gap-6">
          <Panel className="p-5">
            <PanelTitle>Algorithm</PanelTitle>
            <OptionList
              name="algorithm"
              label="Algorithm"
              value={algoKey}
              disabled={!idle}
              onChange={(key) => {
                setAlgoKey(key);
                clearSearch();
              }}
              options={Object.entries(pathfindingAlgorithms).map(([key, entry]) => ({
                key,
                name: entry.name,
                badge: OPTIMAL_BADGES[entry.optimal] ?? <Badge tone="warn">any path</Badge>,
              }))}
            />
            <div className="mt-4 border-t border-white/5 pt-4 text-sm">
              <p className="leading-relaxed text-slate-400">{algo.description}</p>
              <p
                className={`mt-2 font-medium ${
                  algo.optimal === 'cost' ? 'text-emerald-300' : algo.optimal === 'moves' ? 'text-slate-200' : 'text-amber-300'
                }`}
              >
                {algo.optimal === 'cost'
                  ? 'Always finds the cheapest path.'
                  : algo.optimal === 'moves'
                    ? 'Finds the fewest moves; the cheapest path only without weights.'
                    : 'No guarantee: the path can be long and expensive.'}
              </p>
            </div>
          </Panel>

          <Panel className="flex flex-col gap-5 p-5">
            <PanelTitle>Grid</PanelTitle>
            <div className="-mt-2">
              <p className="mb-2 text-sm font-medium text-slate-300">Draw</p>
              <Segmented
                name="brush"
                label="Draw"
                value={brush}
                onChange={setBrush}
                options={[
                  ['wall', 'Walls'],
                  ['weight', 'Weights'],
                ]}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button icon={Shuffle} disabled={!idle} onClick={generateMaze}>
                Maze
              </Button>
              <Button icon={Dices} disabled={!idle} onClick={scatterWeights}>
                Weights
              </Button>
              <Button icon={Eraser} disabled={!idle} onClick={clearSearch}>
                Clear path
              </Button>
              <Button
                icon={RotateCcw}
                disabled={!idle}
                onClick={() => {
                  setGrid(emptyGrid());
                  clearSearch();
                }}
              >
                Reset
              </Button>
            </div>
            <Slider
              id="speed"
              label="Speed"
              value={speed}
              min={0}
              max={SPEEDS.length - 1}
              valueLabel={`${SPEEDS[speed]} steps/s`}
              onChange={changeSpeed}
            />
          </Panel>

          <Panel className="p-5">
            <PanelTitle>Legend</PanelTitle>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-2.5 text-sm text-slate-300 lg:grid-cols-1">
              {LEGEND.map(([kind, label]) => (
                <li key={kind} className="flex items-center gap-2.5">
                  <span
                    className={`flex size-4 shrink-0 items-center justify-center rounded-[4px] ring-1 ring-inset ring-white/10 ${CELL_SWATCHES[kind]}`}
                  >
                    {kind === 'weight' && <span className="size-1.5 rounded-full bg-amber-300/80" />}
                  </span>
                  {label}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-slate-500">
              Keys: <kbd className="font-mono text-slate-300">Space</kbd> play/pause,{' '}
              <kbd className="font-mono text-slate-300">→</kbd> step, <kbd className="font-mono text-slate-300">Esc</kbd> stop.
            </p>
          </Panel>
        </aside>

        <div className="order-first flex min-w-0 flex-col gap-6 lg:order-none">
          <Panel className="p-3 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 px-1 sm:mb-6 sm:px-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-white">{algo.name}</h2>
                <StatusPill tone={pill[0]}>{pill[1]}</StatusPill>
              </div>
              <PlayerControls
                player={player}
                status={status}
                startLabel="Visualize"
                onStart={() => visualize(false)}
                onStep={() => visualize(true)}
              />
            </div>

            <div
              aria-label="Grid"
              className="grid touch-none select-none gap-px rounded-xl bg-slate-950/60 p-1.5 ring-1 ring-inset ring-white/5 sm:gap-[2px] sm:p-3"
              style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
            >
              {Array.from({ length: SIZE }, (_, i) => (
                <Cell
                  key={i}
                  index={i}
                  kind={grid.cells[i]}
                  mark={shown ? shown.marks[i] : 0}
                  endpoint={i === grid.start ? 'start' : i === grid.end ? 'end' : null}
                  editable={idle}
                  motion={motion}
                />
              ))}
            </div>
            <p className="mt-4 px-1 text-center text-xs text-slate-500 sm:px-0">
              Click or drag to draw {brush === 'wall' ? 'walls' : 'weights'} (start on one to erase). Drag the green and
              red squares to move the start and end.
            </p>
          </Panel>

          <div>
            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              <Stat label="Cells expanded" value={shown?.expanded} accent="text-indigo-200" />
              <Stat label="Path moves" value={shown?.found === false ? 'none' : shown?.pathCells ? pathMoves(shown) : undefined} accent="text-amber-200" />
              <Stat label="Path cost" value={shown?.cost ?? (shown?.found === false ? 'none' : undefined)} accent="text-amber-200" />
            </div>
            <p role="status" className="mt-3 min-h-6 text-sm text-slate-400">
              {statusText}
            </p>
          </div>

          {comparison && (
            <Panel className="overflow-hidden">
              <h2 className="px-5 pt-5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Every algorithm on this grid
              </h2>
              <div className="overflow-x-auto">
                <table className="mt-3 w-full text-sm">
                  <thead className="text-left text-xs text-slate-500">
                    <tr className="border-b border-white/5">
                      <th className="px-5 py-2 font-medium">Algorithm</th>
                      <th className="px-5 py-2 text-right font-medium">Cells expanded</th>
                      <th className="px-5 py-2 text-right font-medium">Moves</th>
                      <th className="px-5 py-2 text-right font-medium">Cost</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {comparison.map((row) => (
                      <tr key={row.key} className={row.key === algoKey ? 'bg-indigo-500/10 text-white' : 'text-slate-300'}>
                        <td className="px-5 py-2.5 font-medium text-white">{row.name}</td>
                        <td
                          className={`px-5 py-2.5 text-right font-mono tabular-nums ${row.expanded === fewestExpanded ? 'text-emerald-300' : ''}`}
                        >
                          {row.expanded}
                        </td>
                        <td className="px-5 py-2.5 text-right font-mono tabular-nums">
                          {row.found ? pathMoves(row) : 'no path'}
                        </td>
                        <td
                          className={`px-5 py-2.5 text-right font-mono tabular-nums ${row.found && row.cost === cheapest ? 'text-emerald-300' : ''}`}
                        >
                          {row.found ? row.cost : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="px-5 pb-4 pt-2 text-xs text-slate-500">
                Computed instantly from the current grid. Green: the fewest cells expanded and the cheapest path.
              </p>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
