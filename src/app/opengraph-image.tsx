import { ImageResponse } from 'next/og';
import { brand } from '@/lib/brand';

export const alt = `${brand.nameFull} - ${brand.taglineEn}`;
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
          background: brand.colors.bg,
          fontFamily: 'system-ui, sans-serif',
          padding: 48,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 24,
            marginBottom: 32,
          }}
        >
          <div
            style={{
              width: 96,
              height: 96,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: brand.colors.primary,
              borderRadius: 20,
            }}
          >
            <svg
              viewBox="0 0 48 48"
              width={56}
              height={56}
              fill="white"
              style={{ opacity: 0.95 }}
            >
              <path
                fillOpacity="0.2"
                d="M24 4L6 12v10c0 11 7.5 20.5 18 23 10.5-2.5 18-12 18-23V12L24 4z"
              />
              <path
                fill="white"
                d="M18 22h3v12h-3zM22 18h3v20h-3zM26 22h3v12h-3zM30 26h3v4h-3z"
              />
            </svg>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span
              style={{
                fontSize: 48,
                fontWeight: 700,
                color: brand.colors.text,
                letterSpacing: '-0.02em',
              }}
            >
              {brand.name}
            </span>
            <span
              style={{
                fontSize: 28,
                fontWeight: 400,
                color: brand.colors.textMuted,
              }}
            >
              Cameroon
            </span>
          </div>
        </div>
        <p
          style={{
            fontSize: 28,
            color: brand.colors.textMuted,
            textAlign: 'center',
            maxWidth: 800,
            lineHeight: 1.4,
          }}
        >
          {brand.taglineEn}
        </p>
        <p
          style={{
            fontSize: 22,
            color: brand.colors.textMuted,
            opacity: 0.8,
            marginTop: 12,
          }}
        >
          {brand.taglineFr}
        </p>
      </div>
    ),
    { ...size }
  );
}
