import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-pattern flex flex-col items-center justify-center px-4 sm:px-5 py-8">
      <div className="text-center">
        <BrandLogo size="lg" showText vertical linkToHome={false} className="mb-8" />
        <h1 className="text-3xl sm:text-4xl font-bold text-[var(--text-primary)] mb-2 text-center" style={{ fontFamily: 'Instrument Serif, Georgia, serif' }}>
          Page not found
        </h1>
        <p className="text-[var(--text-secondary)] mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 btn-primary"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          Return home
        </Link>
      </div>
    </div>
  );
}
