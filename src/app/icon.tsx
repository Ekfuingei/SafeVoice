import { ImageResponse } from 'next/og';

export const size = { width: 32, height: 32 };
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
          background: '#2d6a4f',
          borderRadius: 8,
        }}
      >
        <svg
          viewBox="0 0 48 48"
          width={24}
          height={24}
          fill="none"
        >
          <path
            fill="white"
            fillOpacity="0.9"
            d="M24 4L6 12v10c0 11 7.5 20.5 18 23 10.5-2.5 18-12 18-23V12L24 4z"
          />
          <path
            fill="white"
            d="M18 22h3v12h-3zM22 18h3v20h-3zM26 22h3v12h-3zM30 26h3v4h-3z"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
