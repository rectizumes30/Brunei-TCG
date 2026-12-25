import { ImageResponse } from 'next/og';

export const alt = 'Brunei Football TCG Marketplace';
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
          justifyContent: 'space-between',
          padding: '64px',
          background: 'linear-gradient(135deg, #09090b 0%, #18181b 55%, #064e3b 100%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div
            style={{
              width: 76,
              height: 76,
              borderRadius: 20,
              background: '#052e16',
              border: '3px solid #10b981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 40,
            }}
          >
            ⚽
          </div>
          <div
            style={{
              fontSize: 24,
              fontWeight: 800,
              color: '#34d399',
              background: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(16, 185, 129, 0.4)',
              padding: '8px 20px',
              borderRadius: 999,
            }}
          >
            bnfootycards.vercel.app
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ fontSize: 68, fontWeight: 900, lineHeight: 1.1 }}>
            Brunei Football TCG
          </div>
          <div style={{ fontSize: 32, color: '#a1a1aa', lineHeight: 1.35 }}>
            Buy, Sell &amp; Trade Football Cards in Brunei — Topps, Panini, Match Attax &amp; More
          </div>
        </div>

        <div style={{ display: 'flex', gap: 18, fontSize: 22, fontWeight: 700, color: '#34d399' }}>
          <span>• Direct WhatsApp Seller Chat</span>
          <span>• Local Brunei Meetups &amp; BND Pricing</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
