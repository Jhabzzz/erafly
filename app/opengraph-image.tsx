import { ImageResponse } from 'next/og';

export const alt = 'ERAFLY — Drop a pin. Fly through time.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Social share card: paper, ink, one red dot. Same shapes as the logo.
export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#F3F0E8', color: '#141414', position: 'relative', fontFamily: 'sans-serif', border: '14px solid #141414' }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 80px', width: 780 }}>
          <div style={{ display: 'flex', fontSize: 40, fontWeight: 700 }}>erafly</div>
          <div style={{ display: 'flex', flexDirection: 'column', fontSize: 92, lineHeight: 1, marginTop: 30, fontWeight: 700, letterSpacing: -2 }}>
            <span>Drop a pin.</span>
            <span style={{ color: '#D7261E' }}>Fly through time.</span>
          </div>
          <div style={{ display: 'flex', fontSize: 28, color: '#3D3A35', marginTop: 30 }}>Any place on Earth. A source on every line.</div>
        </div>
        <svg width="320" height="320" viewBox="0 0 32 32" style={{ position: 'absolute', right: 90, top: 140 }}>
          <path d="M3 25.5H29" stroke="#141414" strokeWidth="2.6" />
          <path d="M16 25.5V17" stroke="#141414" strokeWidth="2.6" />
          <circle cx="16" cy="10.5" r="7" fill="#D7261E" />
        </svg>
      </div>
    ),
    { ...size },
  );
}
