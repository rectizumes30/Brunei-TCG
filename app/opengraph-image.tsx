import { ImageResponse } from 'next/og';
import { readFileSync } from 'fs';
import { join } from 'path';

export const alt = 'Brunei Football TCG';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  const iconData = readFileSync(join(process.cwd(), 'public/icon.png'));
  const iconBase64 = `data:image/png;base64,${iconData.toString('base64')}`;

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
          background: 'radial-gradient(circle at center, #064e3b 0%, #09090b 75%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
          textAlign: 'center',
        }}
      >
        <img src={iconBase64} width={250} height={250} style={{ borderRadius: 56 }} />
        <div style={{ fontSize: 54, fontWeight: 900, marginTop: 24, letterSpacing: -1 }}>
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
