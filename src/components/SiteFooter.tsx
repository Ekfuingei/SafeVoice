'use client';

import Link from 'next/link';
import { brand } from '@/lib/brand';

export default function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-[var(--border)] bg-[var(--bg-warm)]/50 pb-[env(safe-area-inset-bottom)]">
      <div className="max-w-2xl mx-auto px-4 sm:px-5 py-6 sm:py-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <Link href="/" className="opacity-90 hover:opacity-100 transition-opacity flex flex-col items-center gap-0.5">
            <span
              className="font-bold text-[var(--text-primary)] text-lg"
              style={{ fontFamily: 'Instrument Serif, Georgia, serif' }}
            >
              {brand.name} Cameroon
            </span>
            <span className="text-xs text-[var(--text-muted)]">{brand.nameFr}</span>
          </Link>
          <p className="text-sm text-[var(--text-muted)] max-w-md">
            {brand.taglineEn}
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            © {currentYear} {brand.nameFull}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
