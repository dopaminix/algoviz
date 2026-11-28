// Colours shared by the pages and the previews on the Home page.

// Range of the bar values on the Sorting page.
export const MIN_VALUE = 5;
export const MAX_VALUE = 100;

// Bars are coloured by value, violet (small) to cyan (large), so a sorted array
// reads as a smooth gradient. A computed colour has to be an inline style:
// Tailwind only generates classes it finds written out in full in the source.
export const valueColor = (value) => {
  const t = (value - MIN_VALUE) / (MAX_VALUE - MIN_VALUE);
  return `oklch(${0.56 + 0.24 * t} 0.16 ${285 - 85 * t})`;
};

// Bars the current step is about.
export const BAR_COLORS = {
  compare: '#fb7185', // rose-400: being compared
  moved: '#fbbf24', // amber-400: just swapped or written
  pointer: '#e879f9', // fuchsia-400: pivot, current minimum, ...
};

// Grid cell colours.
export const CELL_COLORS = {
  empty: 'bg-white/[0.04]',
  wall: 'bg-slate-700',
  weight: 'bg-amber-900/45',
  frontier: 'bg-cyan-300',
  visited: 'bg-indigo-500/60',
  path: 'bg-amber-300 shadow-[0_0_10px_rgba(252,211,77,0.5)]',
  start: 'bg-emerald-400 text-emerald-950 shadow-[0_0_14px_rgba(52,211,153,0.55)]',
  end: 'bg-rose-500 text-rose-950 shadow-[0_0_14px_rgba(244,63,94,0.55)]',
};

// Cell motion, used only when the page asks for it (see `motion` in Pathfinding.jsx):
// hundreds of cells animating at once is expensive to paint.
// A colour change takes the transition of the state it changes *to*: the frontier
// turns cyan at once (no transition), then fades slowly to the visited colour,
// which leaves a glowing edge behind the search. A reached cell pops in
// (`animate-pop`, shared by frontier and visited so it plays once).
export const CELL_MOTION = {
  empty: 'transition-colors duration-150',
  wall: 'transition-colors duration-150',
  weight: 'transition-colors duration-150',
  frontier: 'animate-pop',
  visited: 'animate-pop transition-colors duration-700',
  path: 'animate-trail',
  start: 'transition-colors duration-150',
  end: 'transition-colors duration-150',
};

// Swatch colours for the legend (no animation).
export const CELL_SWATCHES = {
  start: 'bg-emerald-400',
  end: 'bg-rose-500',
  wall: 'bg-slate-700',
  weight: 'bg-amber-900/70',
  frontier: 'bg-cyan-300',
  visited: 'bg-indigo-500/60',
  path: 'bg-amber-300',
};
