import { Link } from 'react-router-dom';
import { ArrowRight, FlaskConical, GitCompare, Scale, Sparkles, StepForward } from 'lucide-react';
import { sortingAlgorithms } from '../algorithms/sorting';
import { pathfindingAlgorithms } from '../algorithms/pathfinding';
import { solve, FRONTIER, PATH, VISITED } from '../lib/search';
import { toIndex, WALL } from '../lib/grid';
import { Button } from '../components/ui';
import { BAR_COLORS, CELL_SWATCHES, valueColor } from '../theme';

// Sorting preview: the left part already in order, two bars being compared.
const PREVIEW_BARS = [10, 18, 26, 33, 41, 49, 57, 64, 72, 36, 90, 23, 78, 50, 98, 30, 66, 44, 85, 15];
const PREVIEW_COMPARED = [9, 10];

// Pathfinding preview: the app's own A* on a small grid with one wall.
const MINI = { rows: 9, cols: 32 };
const miniCells = new Uint8Array(MINI.rows * MINI.cols);
for (let r = 2; r < MINI.rows; r++) miniCells[toIndex(r, 15, MINI.cols)] = WALL;
const miniGrid = {
  ...MINI,
  cells: miniCells,
  start: toIndex(4, 4, MINI.cols),
  end: toIndex(4, 27, MINI.cols),
};
const miniView = solve(pathfindingAlgorithms.astar.run, miniGrid);
const miniKind = (i) => {
  if (i === miniGrid.start) return 'start';
  if (i === miniGrid.end) return 'end';
  if (miniCells[i] === WALL) return 'wall';
  return { [PATH]: 'path', [FRONTIER]: 'frontier', [VISITED]: 'visited' }[miniView.marks[i]] ?? null;
};

const FEATURES = [
  {
    icon: StepForward,
    title: 'Pause and step',
    text: 'Every algorithm is a generator that yields one step at a time, so any run can be paused, stepped through or sped up.',
  },
  {
    icon: Scale,
    title: 'Weighted grids',
    text: 'Weighted cells show why Dijkstra and A* find the cheapest path while BFS only finds the fewest moves.',
  },
  {
    icon: GitCompare,
    title: 'Fair comparisons',
    text: 'Sorts run on the same input, and every search is solved on your grid, so the numbers compare like for like.',
  },
  {
    icon: FlaskConical,
    title: 'Tested',
    text: 'Unit tests check each algorithm against a simple reference implementation on hundreds of random inputs.',
  },
];

const Chips = ({ names }) => (
  <div className="mt-5 flex flex-wrap gap-2">
    {names.map((name) => (
      <span key={name} className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-slate-300 ring-1 ring-inset ring-white/10">
        {name}
      </span>
    ))}
  </div>
);

const cardClass =
  'group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-slate-900/50 p-5 backdrop-blur-xl transition duration-300 hover:-translate-y-1 sm:p-6';

export default function Home() {
  return (
    <div className="flex flex-col gap-20 pb-8">
      <section className="animate-fade-up pt-6 text-center sm:pt-14">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs font-medium text-slate-300 ring-1 ring-inset ring-white/10">
          <Sparkles size={14} className="text-cyan-300" aria-hidden="true" />
          Interactive · Runs in your browser
        </span>
        <h1 className="mx-auto mt-6 max-w-5xl text-5xl font-semibold tracking-tight text-white sm:text-7xl">
          Algorithms, <span className="text-gradient">step by step</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-400">
          Watch sorting and pathfinding algorithms work. Pause on any step, draw your own walls and weights, and compare
          how much work each algorithm does on the same input.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Button as={Link} to="/sorting" variant="primary" className="px-6 py-3">
            Sorting <ArrowRight size={16} aria-hidden="true" />
          </Button>
          <Button as={Link} to="/pathfinding" className="px-6 py-3">
            Pathfinding <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </div>
      </section>

      <section className="grid animate-fade-up gap-6 [animation-delay:120ms] md:grid-cols-2">
        <Link
          to="/sorting"
          className={`${cardClass} hover:border-indigo-400/40 hover:shadow-[0_24px_70px_-24px_rgba(99,102,241,0.55)]`}
        >
          <div className="flex h-44 items-end justify-center gap-1.5 rounded-2xl bg-slate-950/60 px-5 pt-5 ring-1 ring-inset ring-white/5">
            {PREVIEW_BARS.map((value, i) => {
              const compared = PREVIEW_COMPARED.includes(i);
              const color = compared ? BAR_COLORS.compare : valueColor(value);
              return (
                <div
                  key={i}
                  className={`max-w-5 flex-1 rounded-t bg-gradient-to-t from-transparent to-white/25 ${compared ? 'shadow-[0_0_14px_-2px_currentColor]' : ''}`}
                  style={{ height: `${value}%`, backgroundColor: color, color }}
                />
              );
            })}
          </div>
          <div className="mt-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">Sorting</h2>
            <ArrowRight className="text-slate-500 transition group-hover:translate-x-1 group-hover:text-white" aria-hidden="true" />
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Six sorts on random, nearly sorted, reversed or few-unique input, with live comparison and write counts.
          </p>
          <Chips names={Object.values(sortingAlgorithms).map((a) => a.name)} />
        </Link>

        <Link
          to="/pathfinding"
          className={`${cardClass} hover:border-cyan-400/40 hover:shadow-[0_24px_70px_-24px_rgba(34,211,238,0.45)]`}
        >
          <div className="flex h-44 items-center justify-center rounded-2xl bg-slate-950/60 p-4 ring-1 ring-inset ring-white/5">
            <div className="grid w-full gap-px sm:gap-[3px]" style={{ gridTemplateColumns: `repeat(${MINI.cols}, minmax(0, 1fr))` }}>
              {Array.from(miniCells, (_, i) => {
                const kind = miniKind(i);
                return (
                  <div key={i} className={`aspect-square rounded-[2px] ${kind ? CELL_SWATCHES[kind] : 'bg-white/[0.04]'}`} />
                );
              })}
            </div>
          </div>
          <div className="mt-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">Pathfinding</h2>
            <ArrowRight className="text-slate-500 transition group-hover:translate-x-1 group-hover:text-white" aria-hidden="true" />
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Five searches on a grid you draw, with walls, weighted cells and generated mazes.
          </p>
          <Chips names={Object.values(pathfindingAlgorithms).map((a) => a.name)} />
        </Link>
      </section>

      <section className="grid animate-fade-up gap-4 [animation-delay:220ms] sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((feature) => {
          const FeatureIcon = feature.icon;
          return (
            <div key={feature.title} className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
              <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/20 to-cyan-400/10 text-indigo-200 ring-1 ring-inset ring-white/10">
                <FeatureIcon size={20} aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-semibold text-white">{feature.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{feature.text}</p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
