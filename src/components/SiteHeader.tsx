'use client';

import BrandLogo from './BrandLogo';
import QuickExit from './QuickExit';

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 bg-[var(--bg-primary)]/95 backdrop-blur-sm border-b border-[var(--border)] safe-area-top">
      <div className="max-w-2xl mx-auto px-4 sm:px-5 py-3 sm:py-4 flex items-center justify-between gap-3 min-w-0">
        <BrandLogo size="md" linkToHome />
        <QuickExit inline />
      </div>
    </header>
  );
}
