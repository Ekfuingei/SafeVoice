'use client';

import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-pattern flex flex-col">
      <SiteHeader />
      <main className="flex-1" id="main-content" aria-label="Main content">{children}</main>
      <SiteFooter />
    </div>
  );
}
