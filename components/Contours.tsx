// Generative topographic contour lines: wobbly rings around a summit, drawn
// deterministically so server and browser render the same picture.
export default function Contours({ rings = 14, seed = 3, className }: { rings?: number; seed?: number; className?: string }) {
  const paths: string[] = [];
  for (let i = 1; i <= rings; i++) {
    const base = 18 + i * 22;
    const pts: string[] = [];
    for (let k = 0; k <= 72; k++) {
      const t = (k / 72) * Math.PI * 2;
      const r = base * (1 + 0.09 * Math.sin(3 * t + seed + i * 0.35) + 0.05 * Math.sin(5 * t - seed * 1.7 + i * 0.2) + 0.03 * Math.cos(7 * t + i));
      pts.push(`${(400 + r * Math.cos(t)).toFixed(1)},${(300 + r * 0.82 * Math.sin(t)).toFixed(1)}`);
    }
    paths.push('M' + pts.join('L') + 'Z');
  }
  return (
    <svg className={className} viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g fill="none" stroke="currentColor">
        {paths.map((d, i) => <path key={i} d={d} strokeWidth={i % 4 === 3 ? 1.4 : 0.7} opacity={i % 4 === 3 ? 0.9 : 0.5} />)}
      </g>
    </svg>
  );
}
