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
          background: '#10b981',
          borderRadius: 16,
          padding: 5,
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#09090b',
            borderRadius: 12,
            color: '#34d399',
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: -1,
          }}
        >
          BN
        </div>
      </div>
    ),
    { ...size }
  );
}
