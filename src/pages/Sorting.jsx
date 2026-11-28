import { useState } from 'react';
import { Shuffle } from 'lucide-react';
import { sortingAlgorithms } from '../algorithms/sorting';
import { DEFAULT_SPEED, SPEEDS, usePlayer } from '../lib/player';
import PlayerControls from '../components/PlayerControls';
import {
  Badge,
  Button,
  OptionList,
  PageHeader,
  Panel,
  PanelTitle,
  Segmented,
  Slider,
  Stat,
  StatusPill,
  Switch,
} from '../components/ui';
import { BAR_COLORS, MAX_VALUE, MIN_VALUE, valueColor } from '../theme';

// Above this many bars the value labels no longer fit.
const MAX_BARS_WITH_VALUES = 30;

const PRESETS = [
  ['random', 'Random'],
  ['nearly', 'Nearly sorted'],
  ['reversed', 'Reversed'],
  ['few', 'Few unique'],
];

const randomValue = () => MIN_VALUE + Math.floor(Math.random() * (MAX_VALUE - MIN_VALUE + 1));

function makeInput(preset, n) {
  const values = Array.from({ length: n }, randomValue);
  if (preset === 'reversed') return values.sort((x, y) => y - x);
  if (preset === 'nearly') {
    values.sort((x, y) => x - y);
    // A few swaps of neighbours.
    for (let k = 0; k < Math.max(1, Math.floor(n / 10)); k++) {
      const i = Math.floor(Math.random() * (n - 1));
      [values[i], values[i + 1]] = [values[i + 1], values[i]];
    }
    return values;
  }
  if (preset === 'few') {
    const levels = [20, 45, 70, 95];
    return values.map(() => levels[Math.floor(Math.random() * levels.length)]);
  }
  return values;
}

// What the chart shows during a run. The player applies steps to a working copy
// and copies it into React state once per frame.
const freshView = (input) => ({
  values: [...input],
  compare: null, // [i, j] being compared
  moved: null, // indexes just swapped or written
  pointer: null, // pivot, current minimum, ...
  sorted: new Uint8Array(input.length), // 1 = holds its final value
  comparisons: 0,
  writes: 0,
  done: false,
});

const snapshot = (view) => ({ ...view, values: [...view.values], sorted: view.sorted.slice() });

// Replay one step of a sort on the view. Counting happens here, so the sorts
// themselves contain no counting code.
function applyStep(view, step) {
  switch (step.type) {
    case 'compare':
      view.compare = [step.i, step.j];
      view.moved = null;
      view.comparisons++;
      break;
    case 'swap': {
      const v = view.values;
      [v[step.i], v[step.j]] = [v[step.j], v[step.i]];
      view.moved = [step.i, step.j];
      view.compare = null;
      view.writes += 2;
      break;
    }
    case 'write':
      view.values[step.i] = step.value;
      view.moved = [step.i];
      view.compare = null;
      view.writes++;
      break;
    case 'pointer':
      view.pointer = step.i;
      break;
    case 'sorted':
      view.sorted[step.i] = 1;
      break;
  }
}

export default function Sorting() {
  const [player, status] = usePlayer();
  const [algoKey, setAlgoKey] = useState('quick');
  const [preset, setPreset] = useState('random');
  const [size, setSize] = useState(40);
  const [input, setInput] = useState(() => makeInput('random', 40));
  const [view, setView] = useState(null); // null: show the input as generated
  const [speed, setSpeed] = useState(DEFAULT_SPEED);
  const [showValues, setShowValues] = useState(false);
  const [results, setResults] = useState({}); // algorithm key -> { comparisons, writes } on this input
  const [outcome, setOutcome] = useState(null); // null | 'done' | 'stopped'

  const algo = sortingAlgorithms[algoKey];
  const running = status !== 'idle';
  const values = view?.values ?? input;
  const n = values.length;
  const labels = showValues && n <= MAX_BARS_WITH_VALUES;

  const newInput = (nextPreset = preset, nextSize = size) => {
    player.stop();
    setInput(makeInput(nextPreset, nextSize));
    setView(null);
    setResults({});
    setOutcome(null);
  };

  // Every run sorts the same input, so runs of different algorithms compare fairly.
  const begin = (paused) => {
    const work = freshView(input);
    const steps = algo.run([...input]);
    setOutcome(null);
    setView(snapshot(work));
    player.start(
      {
        speed: SPEEDS[speed],
        advance() {
          const { value, done } = steps.next();
          if (done) return false;
          applyStep(work, value);
          return true;
        },
        commit: () => setView(snapshot(work)),
        onEnd(reason) {
          work.compare = work.moved = work.pointer = null;
          if (reason === 'done') {
            work.sorted.fill(1);
            work.done = true;
            setResults((prev) => ({ ...prev, [algoKey]: { comparisons: work.comparisons, writes: work.writes } }));
          }
          setView(snapshot(work));
          setOutcome(reason);
        },
      },
      { paused },
    );
    if (paused) player.step();
  };

  const changeSpeed = (value) => {
    setSpeed(value);
    player.setSpeed(SPEEDS[value]);
  };

  const pill = {
    running: ['running', 'Sorting'],
    paused: ['muted', 'Paused'],
  }[status] ?? (outcome === 'done' ? ['good', 'Sorted'] : outcome === 'stopped' ? ['muted', 'Stopped'] : ['ready', 'Ready']);

  const ranKeys = Object.keys(sortingAlgorithms).filter((key) => results[key]);
  const fewest = (field) => Math.min(...ranKeys.map((key) => results[key][field]));

  return (
    <div>
      <PageHeader eyebrow="Sorting" title="Sorting Visualizer">
        Watch each comparison and swap as it happens. Pause, step through one operation at a time, and run several
        algorithms on the same input to compare how much work they do.
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <aside className="flex flex-col gap-6">
          <Panel className="p-5">
            <PanelTitle>Algorithm</PanelTitle>
            <OptionList
              name="algorithm"
              label="Algorithm"
              value={algoKey}
              onChange={setAlgoKey}
              disabled={running}
              options={Object.entries(sortingAlgorithms).map(([key, entry]) => ({
                key,
                name: entry.name,
                badge: <Badge>O({entry.time.average})</Badge>,
              }))}
            />
            <div className="mt-4 border-t border-white/5 pt-4 text-sm">
              <p className="leading-relaxed text-slate-400">{algo.description}</p>
              <dl className="mt-4 grid grid-cols-2 gap-2">
                {[
                  ['Best', algo.time.best],
                  ['Average', algo.time.average],
                  ['Worst', algo.time.worst],
                  ['Space', algo.space],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-lg bg-white/[0.03] px-3 py-2 ring-1 ring-inset ring-white/5"
                  >
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{label}</dt>
                    <dd className="mt-0.5 font-mono text-xs text-slate-200">O({value})</dd>
                  </div>
                ))}
              </dl>
              <p className={`mt-3 text-sm ${algo.stable ? 'text-emerald-300' : 'text-amber-300'}`}>
                {algo.stable ? 'Stable: equal values keep their order.' : 'Not stable.'}
              </p>
            </div>
          </Panel>

          <Panel className="flex flex-col gap-5 p-5">
            <PanelTitle>Input</PanelTitle>
            <div className="-mt-2">
              <Segmented
                name="preset"
                label="Input order"
                options={PRESETS}
                value={preset}
                columns={2}
                disabled={running}
                onChange={(value) => {
                  setPreset(value);
                  newInput(value, size);
                }}
              />
            </div>
            <Slider
              id="size"
              label="Size"
              value={size}
              min={8}
              max={120}
              unit=" values"
              disabled={running}
              onChange={(value) => {
                setSize(value);
                newInput(preset, value);
              }}
            />
            <Button icon={Shuffle} disabled={running} onClick={() => newInput()}>
              New input
            </Button>
            <Switch
              id="show-values"
              label="Show values"
              hint={`Up to ${MAX_BARS_WITH_VALUES} values`}
              checked={labels}
              disabled={n > MAX_BARS_WITH_VALUES}
              onChange={setShowValues}
            />
          </Panel>

          <Panel className="p-5">
            <Slider
              id="speed"
              label="Speed"
              value={speed}
              min={0}
              max={SPEEDS.length - 1}
              valueLabel={`${SPEEDS[speed]} steps/s`}
              onChange={changeSpeed}
            />
            <p className="mt-4 text-xs text-slate-500">
              Keys: <kbd className="font-mono text-slate-300">Space</kbd> play/pause,{' '}
              <kbd className="font-mono text-slate-300">→</kbd> step, <kbd className="font-mono text-slate-300">Esc</kbd> stop.
            </p>
          </Panel>
        </aside>

        <div className="order-first flex min-w-0 flex-col gap-6 lg:order-none">
          <Panel className="p-4 sm:p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-white">{algo.name}</h2>
                <StatusPill tone={pill[0]}>{pill[1]}</StatusPill>
              </div>
              <PlayerControls
                player={player}
                status={status}
                startLabel="Sort"
                onStart={() => begin(false)}
                onStep={() => begin(true)}
              />
            </div>

            <div
              className="flex h-72 items-end justify-center rounded-xl bg-slate-950/50 px-3 pt-8 ring-1 ring-inset ring-white/5 sm:h-96 sm:px-4"
              style={{ gap: n > 70 ? '1px' : n > 40 ? '2px' : '4px' }}
            >
              {values.map((value, i) => {
                let role = null;
                if (view?.compare?.includes(i)) role = 'compare';
                else if (view?.moved?.includes(i)) role = 'moved';
                else if (view?.pointer === i) role = 'pointer';
                const color = role ? BAR_COLORS[role] : valueColor(value);
                const dim = running && !role && !view?.sorted[i];
                return (
                  <div
                    key={i}
                    className={`relative max-w-12 flex-1 rounded-t-md bg-gradient-to-t from-transparent to-white/25 transition-[height] duration-150 ${
                      role ? 'shadow-[0_0_16px_-2px_currentColor]' : ''
                    } ${view?.done ? 'animate-flash' : ''}`}
                    style={{
                      height: `${(value / MAX_VALUE) * 100}%`,
                      backgroundColor: color,
                      color,
                      opacity: dim ? 0.45 : 1,
                      animationDelay: view?.done ? `${(i * 600) / n}ms` : undefined,
                    }}
                  >
                    {labels && (
                      <span className="absolute inset-x-0 -top-5 text-center font-mono text-[10px] text-slate-400">
                        {value}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-400">
              <LegendSwatch color={BAR_COLORS.compare} label="Compared" />
              <LegendSwatch color={BAR_COLORS.moved} label="Swapped or written" />
              {algo.pointer && <LegendSwatch color={BAR_COLORS.pointer} label={algo.pointer} />}
              <span className="flex items-center gap-2">
                <span
                  className="h-3 w-6 rounded-sm"
                  style={{ backgroundImage: `linear-gradient(90deg, ${valueColor(MIN_VALUE)}, ${valueColor(MAX_VALUE)})` }}
                />
                Coloured by value; dimmed until in final position
              </span>
            </div>
          </Panel>

          <div>
            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              <Stat label="Comparisons" value={view?.comparisons} accent="text-rose-200" />
              <Stat label="Array writes" value={view?.writes} accent="text-amber-200" />
              <Stat label="Values" value={n} />
            </div>
            <p role="status" className="mt-3 min-h-6 text-sm text-slate-400">
              {outcome === 'done' && view
                ? `${algo.name} on ${n} values: ${view.comparisons} comparisons, ${view.writes} array writes.`
                : outcome === 'stopped'
                  ? 'Stopped.'
                  : ''}
            </p>
          </div>

          {ranKeys.length > 0 && (
            <Panel className="overflow-hidden">
              <h2 className="px-5 pt-5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Runs on this input
              </h2>
              <table className="mt-3 w-full text-sm">
                <thead className="text-left text-xs text-slate-500">
                  <tr className="border-b border-white/5">
                    <th className="px-5 py-2 font-medium">Algorithm</th>
                    <th className="px-5 py-2 text-right font-medium">Comparisons</th>
                    <th className="px-5 py-2 text-right font-medium">Array writes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {ranKeys.map((key) => (
                    <tr key={key} className="text-slate-300">
                      <td className="px-5 py-2.5 font-medium text-white">{sortingAlgorithms[key].name}</td>
                      {['comparisons', 'writes'].map((field) => (
                        <td
                          key={field}
                          className={`px-5 py-2.5 text-right font-mono tabular-nums ${
                            ranKeys.length > 1 && results[key][field] === fewest(field) ? 'text-emerald-300' : ''
                          }`}
                        >
                          {results[key][field]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {ranKeys.length > 1 && <p className="px-5 pb-4 pt-2 text-xs text-slate-500">Green: the fewest.</p>}
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}

function LegendSwatch({ color, label }) {
  return (
    <span className="flex items-center gap-2">
      <span className="size-3 rounded-sm" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}
