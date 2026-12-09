import { ImageResponse } from 'next/og';
import { siteConfig } from '@/config/site';

export const runtime = 'edge';
export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

export default function AppIcon() {
  const letter = siteConfig.brandName.slice(0, 1).toUpperCase() || 'I';
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 8,
          background: `linear-gradient(135deg, ${siteConfig.themeColor} 0%, #9333ea 100%)`,
          color: '#ffffff',
          fontSize: 19,
          fontWeight: 800,
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        {letter}
      </div>
    ),
    { ...size }
  );
}
