/**
 * "zuu" wordmark — "Ko‘zlar" (eyes) direction, approved 2026-12-16: rounded strokes in the
 * current text colour, two Sofo Orange pupils inside "uu" looking right ("searching").
 * Scales with font-size (height ≈ 0.95em).
 */
export function ZuuMark({ className = "", title = "zuu" }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 22 332 122" role="img" aria-label={title} className={className}>
      <g fill="none" stroke="currentColor" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 40H88L18 120H88" />
        <path d="M128 40V88a35 35 0 0 0 70 0V40" />
        <path d="M238 40V88a35 35 0 0 0 70 0V40" />
      </g>
      <circle cx="169" cy="85" r="12" fill="var(--color-orange, #FF5A1F)" />
      <circle cx="279" cy="85" r="12" fill="var(--color-orange, #FF5A1F)" />
    </svg>
  );
}

export function Logo({ className = "text-[26px]" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center leading-none ${className}`}>
      <ZuuMark className="h-[0.95em] w-auto" />
    </span>
  );
}
