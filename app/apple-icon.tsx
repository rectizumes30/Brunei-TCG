import { ImageResponse } from 'next/og';

export const size = { width: 128, height: 128 };
export const contentType = 'image/png';

export default function Icon() {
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
          background: 'linear-gradient(145deg, #064e3b 0%, #09090b 80%)',
          borderRadius: 28,
          border: '6px solid #10b981',
        }}
      >
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2.2">
          <circle cx="12" cy="12" r="10" />
          <polygon points="12 7 16 10 14.5 15 9.5 15 8 10" fill="#34d399" />
        </svg>
        <div style={{ color: '#ffffff', fontSize: 22, fontWeight: 900, marginTop: 4, letterSpacing: 1 }}>
          BN
        </div>
      </div>
    ),
    { ...size }
  );
}
