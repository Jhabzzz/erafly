// ERAFLY mark: a red dot (a place) standing on a line (a timeline).
// Two shapes, one colour. Works at 16 px, in one colour, and as the cursor.
type P = { size?: number; className?: string; title?: string; mono?: boolean };

export function Mark({ size = 28, className, title, mono }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <path d="M3 25.5H29" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" />
      <path d="M16 25.5V17" stroke="currentColor" strokeWidth="2.6" />
      <circle cx="16" cy="10.5" r="7" fill={mono ? 'currentColor' : 'var(--red, #D7261E)'} />
    </svg>
  );
}

export function Wordmark({ size = 22 }: { size?: number }) {
  return (
    <span className="wordmark" style={{ fontSize: size }}>
      <Mark size={size * 1.25} />
      <span>erafly</span>
    </span>
  );
}
