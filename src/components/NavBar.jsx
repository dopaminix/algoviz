import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from './Logo';

const LINKS = [
  ['/', 'Home'],
  ['/sorting', 'Sorting'],
  ['/pathfinding', 'Pathfinding'],
];

const linkClass = ({ isActive }) =>
  `rounded-full px-4 py-1.5 text-sm font-medium transition ${
    isActive ? 'bg-white/10 text-white shadow-sm shadow-black/40' : 'text-slate-400 hover:text-white'
  }`;

export default function NavBar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-[#05070f]/70 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5" onClick={close}>
          <Logo />
          <span className="text-lg font-semibold tracking-tight text-white">
            Algo<span className="text-gradient">Viz</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 rounded-full bg-white/5 p-1 ring-1 ring-inset ring-white/10 md:flex">
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} end className={linkClass}>
              {label}
            </NavLink>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          className="rounded-lg p-2 text-slate-300 hover:bg-white/5 hover:text-white md:hidden"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {open && (
        <div className="flex flex-col gap-1 border-t border-white/5 px-4 py-3 md:hidden">
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} end className={linkClass} onClick={close}>
              {label}
            </NavLink>
          ))}
        </div>
      )}
    </header>
  );
}
