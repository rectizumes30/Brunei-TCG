import { ImageResponse } from 'next/og';

export const size = { width: 64, height: 64 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #09090b 0%, #064e3b 100%)',
          borderRadius: 16,
          border: '3px solid #10b981',
          color: '#34d399',
          fontSize: 30,
          fontWeight: 900,
          letterSpacing: -1,
        }}
      >
        ⚽
      </div>
    ),
    { ...size }
  );
}
