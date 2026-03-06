'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('SafeVoice error:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-pattern flex flex-col items-center justify-center px-4 sm:px-5 py-8">
      <div className="text-center max-w-md">
        <BrandLogo size="lg" showText vertical linkToHome={false} className="mb-8" />
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-2" style={{ fontFamily: 'Instrument Serif, Georgia, serif' }}>
          Something went wrong
        </h1>
        <p className="text-[var(--text-secondary)] mb-8">
          We're sorry. An error occurred. Please try again.
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <button onClick={reset} className="btn-primary">
            Try again
          </button>
          <Link href="/" className="px-6 py-3 rounded-xl border-2 border-[var(--border)] font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-warm)] transition-colors">
            Return home
          </Link>
        </div>
      </div>
    </div>
  );
}
