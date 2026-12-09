import { ImageResponse } from 'next/og';
import { siteConfig } from '@/config/site';

export const runtime = 'edge';
export const alt = `${siteConfig.brandName} — ${siteConfig.ogImageText}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  const accent = siteConfig.themeColor || '#5b4bff';

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: `linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, ${accent} 100%)`,
          color: '#ffffff',
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: accent,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 28,
              fontWeight: 800,
              boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
            }}
          >
            {siteConfig.brandName.slice(0, 1).toUpperCase()}
          </div>
          <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: '-0.02em' }}>
            {siteConfig.brandName}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 960 }}>
          <div style={{ fontSize: 62, fontWeight: 800, lineHeight: 1.12, letterSpacing: '-0.03em' }}>
            {siteConfig.tagline}
          </div>
          <div style={{ fontSize: 26, color: 'rgba(255,255,255,0.82)', lineHeight: 1.4 }}>
            {siteConfig.ogImageText}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid rgba(255,255,255,0.18)',
            paddingTop: 24,
            fontSize: 22,
            color: 'rgba(255,255,255,0.78)',
          }}
        >
          <span>GST • Multi-Currency • UPI QR • A4 PDF Export</span>
          <span>Free Online Invoice Builder</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
