// ERAFLY marks. The chosen mark is the Flying Pin: a location pin with motion
// trails, the same pin silhouette as the map cursor (public/pin-cursor.svg).
type P = { size?: number; className?: string; title?: string };

export function FlyingPin({ size = 32, className, title }: P) {
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 40 32" className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <g stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" fill="none">
        <path d="M3 8h10" opacity=".5" /><path d="M5.5 14h9" opacity=".75" /><path d="M8 20h8" />
      </g>
      <path d="M26 31S17 21.5 17 13.5a9 9 0 0 1 18 0C35 21.5 26 31 26 31z" fill="currentColor" />
      <circle cx="26" cy="13.5" r="3.3" fill="var(--ink-bg, #0D141B)" />
    </svg>
  );
}

export function TimePin({ size = 32, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M16 31S5 20.5 5 12a11 11 0 0 1 22 0c0 8.5-11 19-11 19z" fill="currentColor" />
      <circle cx="16" cy="12" r="6.4" fill="var(--ink-bg, #0D141B)" />
      <path d="M16 8.2V12l2.8 1.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function EraOrbit({ size = 32, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
      <ellipse cx="16" cy="16" rx="15" ry="5.5" fill="none" stroke="currentColor" strokeWidth="1.6" transform="rotate(-24 16 16)" opacity=".7" />
      <path d="M16 18.5s-3.4-3.3-3.4-6a3.4 3.4 0 0 1 6.8 0c0 2.7-3.4 6-3.4 6z" fill="currentColor" />
    </svg>
  );
}

export function Wordmark({ size = 22 }: { size?: number }) {
  return (
    <span className="wordmark" style={{ fontSize: size }}>
      <FlyingPin size={size * 1.45} className="wordmark-pin" />
      <span>ERAFLY</span>
    </span>
  );
}
