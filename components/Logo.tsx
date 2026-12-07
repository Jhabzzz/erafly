// ERAFLY marks. The chosen mark is the Strata Pin: a location pin filled with
// wavy layers of earth, one per era. Place and time in one silhouette, and the
// same shape as the map cursor (public/pin-cursor.svg).
type P = { size?: number; className?: string; title?: string; mono?: boolean };

export const PIN_PATH = 'M16 31S6 20.5 6 12a10 10 0 0 1 20 0c0 8.5-10 19-10 19z';
// Top (newest) to bottom (oldest). Each layer is a wavy band.
export const STRATA = [
  { y: 0, c: '#E8CF9A' }, { y: 8.5, c: '#C6A46C' }, { y: 13.5, c: '#B86B4B' }, { y: 18.5, c: '#3D8B87' }, { y: 23.5, c: '#2E4F7C' },
];
const wave = (y: number) => `M0 ${y} Q8 ${y - 1.4} 16 ${y} T32 ${y} V32 H0Z`;

export function StrataPin({ size = 32, className, title, mono }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs><clipPath id="erafly-pin-clip"><path d={PIN_PATH} /></clipPath></defs>
      <g clipPath="url(#erafly-pin-clip)">
        {STRATA.map((s, i) => <path key={i} d={wave(s.y)} fill={mono ? 'currentColor' : s.c} opacity={mono ? 1 - i * 0.16 : 1} />)}
      </g>
      <path d={PIN_PATH} fill="none" stroke="var(--pin-edge, #0D141B)" strokeWidth="1.3" strokeLinejoin="round" />
      <circle cx="16" cy="11" r="2.9" fill="var(--pin-edge, #0D141B)" />
    </svg>
  );
}

export function Wordmark({ size = 22 }: { size?: number }) {
  return (
    <span className="wordmark" style={{ fontSize: size }}>
      <StrataPin size={size * 1.5} className="wordmark-pin" />
      <span>ERA<span className="wordmark-fly">FLY</span></span>
    </span>
  );
}

// Earlier directions, kept for the brand page.
export function FlyingPin({ size = 32, className }: P) {
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 40 32" className={className} aria-hidden="true">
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
