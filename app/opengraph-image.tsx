import { ImageResponse } from 'next/og';

export const alt = 'Brunei Football TCG';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'radial-gradient(circle at center, #065f46 0%, #09090b 72%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            width: 240,
            height: 240,
            borderRadius: 56,
            background: 'linear-gradient(145deg, #064e3b 0%, #09090b 85%)',
            border: '8px solid #10b981',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 20px 60px rgba(16,185,129,0.35)',
          }}
        >
          <svg width="110" height="110" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <polygon points="12 7 16 10 14.5 15 9.5 15 8 10" fill="#34d399" />
          </svg>
          <div style={{ fontSize: 42, fontWeight: 900, color: '#ffffff', letterSpacing: 2, marginTop: 6 }}>
            BN TCG
          </div>
        </div>

        <div style={{ fontSize: 54, fontWeight: 900, marginTop: 28, letterSpacing: -1 }}>
          Brunei Football TCG
        </div>
        <div style={{ fontSize: 26, color: '#6ee7b7', fontWeight: 700, marginTop: 8 }}>
          Buy, Sell &amp; Trade Football Cards in Brunei
        </div>
      </div>
    ),
    { ...size }
  );
}
