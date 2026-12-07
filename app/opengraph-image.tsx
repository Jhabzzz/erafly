import { ImageResponse } from 'next/og';

export const alt = 'ERAFLY — Drop a pin. Fly through time.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const LAYERS = ['#E8CF9A', '#C6A46C', '#B86B4B', '#3D8B87', '#2E4F7C'];

// Social share card: the Strata Pin over contour lines, with the tagline.
export default function Image() {
  const rings = Array.from({ length: 9 }, (_, i) => 120 + i * 70);
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#0D141B', color: '#F7F5EF', position: 'relative', fontFamily: 'serif' }}>
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: 'absolute', top: 0, left: 0 }}>
          {rings.map((r, i) => <ellipse key={i} cx="930" cy="330" rx={r} ry={r * 0.78} fill="none" stroke="#C6A46C" strokeOpacity={i % 3 === 2 ? 0.32 : 0.16} strokeWidth={i % 3 === 2 ? 2 : 1} />)}
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 80px', width: 760 }}>
          <div style={{ display: 'flex', fontSize: 40, letterSpacing: 4, fontWeight: 700 }}>
            ERA<span style={{ color: '#C6A46C', fontStyle: 'italic' }}>FLY</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', fontSize: 84, lineHeight: 1.02, marginTop: 26, fontWeight: 700 }}>
            <span>Drop a pin.</span>
            <span style={{ color: '#C6A46C', fontStyle: 'italic' }}>Fly through time.</span>
          </div>
          <div style={{ display: 'flex', fontSize: 28, color: '#CBD3DD', marginTop: 28 }}>Anywhere on Earth. Anytime in history. Every fact sourced.</div>
        </div>
        <svg width="400" height="400" viewBox="0 0 32 32" style={{ position: 'absolute', right: 110, top: 100 }}>
          <defs><clipPath id="c"><path d="M16 31S6 20.5 6 12a10 10 0 0 1 20 0c0 8.5-10 19-10 19z" /></clipPath></defs>
          <g clipPath="url(#c)">
            {LAYERS.map((c, i) => { const y = [0, 8.5, 13.5, 18.5, 23.5][i]; return <path key={c} d={`M0 ${y} Q8 ${y - 1.4} 16 ${y} T32 ${y} V32 H0Z`} fill={c} />; })}
          </g>
          <path d="M16 31S6 20.5 6 12a10 10 0 0 1 20 0c0 8.5-10 19-10 19z" fill="none" stroke="#0D141B" strokeWidth="0.8" />
          <circle cx="16" cy="11" r="2.9" fill="#0D141B" />
        </svg>
      </div>
    ),
    { ...size },
  );
}
