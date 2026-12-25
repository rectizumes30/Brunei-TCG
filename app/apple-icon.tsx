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
          borderRadius: 999,
          padding: 4,
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#ffffff',
            borderRadius: 999,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div style={{ width: 22, height: 22, background: '#09090b', borderRadius: 5, transform: 'rotate(18deg)' }} />
          <div style={{ position: 'absolute', top: -8, left: 20, width: 18, height: 18, background: '#09090b', borderRadius: 4, transform: 'rotate(45deg)' }} />
          <div style={{ position: 'absolute', bottom: -8, left: 20, width: 18, height: 18, background: '#09090b', borderRadius: 4, transform: 'rotate(45deg)' }} />
          <div style={{ position: 'absolute', left: -8, top: 20, width: 18, height: 18, background: '#09090b', borderRadius: 4, transform: 'rotate(45deg)' }} />
          <div style={{ position: 'absolute', right: -8, top: 20, width: 18, height: 18, background: '#09090b', borderRadius: 4, transform: 'rotate(45deg)' }} />
        </div>
      </div>
    ),
    { ...size }
  );
}
