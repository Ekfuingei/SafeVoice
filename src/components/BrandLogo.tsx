'use client';

import Link from 'next/link';
import { brand } from '@/lib/brand';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  linkToHome?: boolean;
  /** Stack icon above text (for hero) */
  vertical?: boolean;
  className?: string;
}

const sizes = {
  sm: { icon: 24, text: 'text-lg' },
  md: { icon: 32, text: 'text-xl' },
  lg: { icon: 48, text: 'text-2xl' },
};

export default function BrandLogo({ size = 'md', showText = true, linkToHome = false, vertical = false, className = '' }: BrandLogoProps) {
  const { icon: iconSize, text } = sizes[size];

  const logoMark = (
    <svg
      viewBox="0 0 48 48"
      className="shrink-0"
      width={iconSize}
      height={iconSize}
      aria-hidden
    >
      {/* Shield base – safety */}
      <path
        fill="currentColor"
        fillOpacity="0.15"
        d="M24 4L6 12v10c0 11 7.5 20.5 18 23 10.5-2.5 18-12 18-23V12L24 4z"
      />
      {/* Shield outline */}
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M24 4L6 12v10c0 11 7.5 20.5 18 23 10.5-2.5 18-12 18-23V12L24 4z"
      />
      {/* Voice/sound waves */}
      <path
        fill="currentColor"
        d="M18 22h3v12h-3zM22 18h3v20h-3zM26 22h3v12h-3zM30 26h3v4h-3z"
      />
    </svg>
  );

  const content = (
    <div className={`flex gap-3 ${vertical ? 'flex-col items-center' : 'items-center'} ${className}`}>
      <div className="text-[var(--accent)]">
        {logoMark}
      </div>
      {showText && (
        <span
          className={`font-bold text-[var(--text-primary)] ${text} ${vertical ? 'text-center' : ''}`}
          style={{ fontFamily: 'Instrument Serif, Georgia, serif' }}
        >
          {brand.name}
          {size === 'lg' && <span className="text-[var(--text-muted)] font-normal"> Cameroon</span>}
        </span>
      )}
    </div>
  );

  if (linkToHome) {
    return (
      <Link href="/" className="hover:opacity-90 transition-opacity">
        {content}
      </Link>
    );
  }

  return content;
}
