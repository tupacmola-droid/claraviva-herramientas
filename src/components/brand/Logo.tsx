export function Logo({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="claraviva-drop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#5eead4" />
          <stop offset="55%" stopColor="#0f766e" />
          <stop offset="100%" stopColor="#0c4a6e" />
        </linearGradient>
      </defs>
      <path
        d="M32 6c3 8 18 20 18 32a18 18 0 1 1-36 0C14 26 29 14 32 6z"
        fill="url(#claraviva-drop)"
      />
      <path
        d="M25.5 28c2.6-4 5.2-7.4 6.2-10 1.2 3.2 4 6.8 6.6 10.4-4-1.1-8.3-1.1-12.8-.4z"
        fill="#ecfeff"
        opacity="0.7"
      />
    </svg>
  );
}
