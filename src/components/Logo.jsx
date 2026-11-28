// The app mark: a path from a start dot to an end dot (same drawing as public/favicon.svg).
export default function Logo({ className = 'size-8' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="logo-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6366f1" />
          <stop offset="1" stopColor="#06b6d4" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#logo-bg)" />
      <path
        d="M14 46 L14 30 L30 30 L30 18 L50 18"
        fill="none"
        stroke="#fff"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="14" cy="46" r="5" fill="#a7f3d0" />
      <circle cx="50" cy="18" r="5" fill="#fde68a" />
    </svg>
  );
}
