// Small building blocks shared by the pages, so both visualizers look the same.

export function PageHeader({ eyebrow, title, children }) {
  return (
    <header className="mb-8 animate-fade-up">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300/80">{eyebrow}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">{title}</h1>
      {children && <p className="mt-3 max-w-2xl text-slate-400">{children}</p>}
    </header>
  );
}

export function Panel({ className = '', children, ...props }) {
  return (
    <section
      className={`rounded-2xl border border-white/10 bg-slate-900/50 shadow-2xl shadow-black/30 backdrop-blur-xl ${className}`}
      {...props}
    >
      {children}
    </section>
  );
}

export function PanelTitle({ children }) {
  return <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">{children}</h2>;
}

const BUTTON_VARIANTS = {
  primary:
    'bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-400 hover:to-violet-400',
  danger: 'bg-rose-500 text-white shadow-lg shadow-rose-500/25 hover:bg-rose-400',
  secondary: 'bg-white/5 text-slate-200 ring-1 ring-inset ring-white/10 hover:bg-white/10 hover:text-white',
};

// Renders a <button>, or another element given as `as` (e.g. a router Link styled as a button).
export function Button({ as: Component = 'button', variant = 'secondary', icon: Icon, className = '', children, ...props }) {
  return (
    <Component
      {...(Component === 'button' ? { type: 'button' } : {})}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none ${BUTTON_VARIANTS[variant]} ${className}`}
      {...props}
    >
      {Icon && <Icon size={16} strokeWidth={2.25} aria-hidden="true" />}
      {children}
    </Component>
  );
}

// One radio per option; `options` is [{ key, name, badge }].
export function OptionList({ name, label, options, value, onChange, disabled }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-col gap-1">
      {options.map((option) => {
        const active = option.key === value;
        return (
          <label
            key={option.key}
            className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm ring-1 ring-inset transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-indigo-400 ${
              active
                ? 'bg-indigo-500/15 text-white ring-indigo-400/40'
                : 'text-slate-300 ring-transparent hover:bg-white/5 hover:text-white'
            } ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'} ${disabled && !active ? 'opacity-40' : ''}`}
          >
            <input
              type="radio"
              name={name}
              value={option.key}
              checked={active}
              disabled={disabled}
              onChange={() => onChange(option.key)}
              className="sr-only"
            />
            <span className="flex items-center gap-2.5">
              <span
                className={`size-2 shrink-0 rounded-full transition ${
                  active ? 'bg-indigo-300 shadow-[0_0_10px_2px_rgba(129,140,248,0.6)]' : 'bg-slate-600'
                }`}
              />
              <span className="font-medium">{option.name}</span>
            </span>
            {option.badge}
          </label>
        );
      })}
    </div>
  );
}

export function Badge({ tone = 'neutral', children }) {
  const tones = {
    neutral: 'bg-white/5 text-slate-400 ring-white/10',
    good: 'bg-emerald-400/10 text-emerald-300 ring-emerald-400/20',
    warn: 'bg-amber-400/10 text-amber-300 ring-amber-400/20',
  };
  return (
    <span className={`shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[11px] ring-1 ring-inset ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function Slider({ id, label, value, min, max, unit = '', valueLabel, onChange, disabled }) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="mb-2.5 flex items-baseline justify-between text-sm">
        <label htmlFor={id} className="font-medium text-slate-300">
          {label}
        </label>
        <span className="font-mono text-xs text-slate-400">{valueLabel ?? `${value}${unit}`}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range"
        style={{ '--fill': `${fill}%` }}
      />
    </div>
  );
}

export function Switch({ id, label, hint, checked, onChange, disabled }) {
  return (
    <label
      htmlFor={id}
      className={`flex items-center justify-between gap-3 text-sm ${disabled ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'}`}
    >
      <span>
        <span className="block font-medium text-slate-300">{label}</span>
        {hint && <span className="block text-xs text-slate-500">{hint}</span>}
      </span>
      <span className="relative inline-flex shrink-0">
        <input
          id={id}
          type="checkbox"
          role="switch"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span className="h-6 w-11 rounded-full bg-white/10 ring-1 ring-inset ring-white/10 transition peer-checked:bg-indigo-500 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-indigo-400" />
        <span className="absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

export function Stat({ label, value, accent = 'text-white' }) {
  return (
    <div className="rounded-xl bg-white/[0.03] px-4 py-3 ring-1 ring-inset ring-white/10">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</div>
      <div className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${accent}`}>{value ?? '—'}</div>
    </div>
  );
}

const PILL_TONES = {
  ready: 'bg-white/5 text-slate-300 ring-white/10 [--dot:var(--color-slate-400)]',
  running: 'bg-cyan-400/10 text-cyan-200 ring-cyan-400/25 [--dot:var(--color-cyan-300)]',
  good: 'bg-emerald-400/10 text-emerald-200 ring-emerald-400/25 [--dot:var(--color-emerald-300)]',
  bad: 'bg-rose-400/10 text-rose-200 ring-rose-400/25 [--dot:var(--color-rose-400)]',
  muted: 'bg-white/5 text-slate-400 ring-white/10 [--dot:var(--color-slate-500)]',
};

export function StatusPill({ tone = 'ready', children }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${PILL_TONES[tone]}`}
    >
      <span className={`size-1.5 rounded-full bg-(--dot) ${tone === 'running' ? 'animate-pulse' : ''}`} />
      {children}
    </span>
  );
}

// A row (or grid) of mutually exclusive choices; `options` is [[key, label], ...].
export function Segmented({ name, label, options, value, onChange, disabled, columns = options.length }) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="grid gap-1 rounded-xl bg-white/5 p-1 ring-1 ring-inset ring-white/10"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {options.map(([key, text]) => {
        const active = key === value;
        return (
          <label
            key={key}
            className={`rounded-lg px-2 py-1.5 text-center text-sm font-medium transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-indigo-400 ${
              active ? 'bg-white/10 text-white shadow-sm shadow-black/40' : 'text-slate-400 hover:text-white'
            } ${disabled ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'}`}
          >
            <input
              type="radio"
              name={name}
              value={key}
              checked={active}
              disabled={disabled}
              onChange={() => onChange(key)}
              className="sr-only"
            />
            {text}
          </label>
        );
      })}
    </div>
  );
}
