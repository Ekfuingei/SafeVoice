import Image from 'next/image';
import PublicLayout from '@/components/PublicLayout';
import BrandLogo from '@/components/BrandLogo';
import ReportFlow from '@/components/ReportFlow';
import HowToReport from '@/components/HowToReport';
import PlatformStats from '@/components/PlatformStats';
import JsonLd from '@/components/JsonLd';
import { brand } from '@/lib/brand';

import homeImage from './home.png';

export const metadata = {
  title: 'Report GBV Anonymously | Safe Voice for Survivors in Cameroon',
  description: brand.description,
  openGraph: {
    title: 'SafeVoice Cameroon - Anonymous GBV & Abuse Reporting',
    description: brand.description,
    url: brand.url,
  },
};

export default function Home() {
  return (
    <PublicLayout>
      <JsonLd />
      <div className="max-w-2xl mx-auto px-4 sm:px-5 py-8 sm:py-10 w-full min-w-0">
        {/* Hero */}
        <header className="text-center mb-10 sm:mb-14" aria-labelledby="hero-title">
          <h1 id="hero-title" className="sr-only">{brand.nameFull} — {brand.taglineEn}</h1>
          <div className="rounded-xl sm:rounded-2xl overflow-hidden mb-6 sm:mb-8 shadow-[var(--shadow-card)] border border-[var(--border)]">
            <Image
              src={homeImage}
              alt="You are safe here. Anonymous reporting in Cameroon - a young woman using SafeVoice on her phone, connected to a network of support services."
              priority
              className="w-full h-auto object-cover"
            />
          </div>
          <div className="flex justify-center mb-4 sm:mb-6">
            <BrandLogo size="lg" showText vertical linkToHome={false} />
          </div>
          <p className="mt-3 sm:mt-4 text-base sm:text-lg text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed px-1">
            {brand.taglineEn}
          </p>
          <p className="mt-2 text-sm sm:text-base text-[var(--text-muted)]" lang="fr">
            {brand.taglineFr}
          </p>
        </header>

        <section className="mb-10 sm:mb-12">
          <HowToReport />
        </section>

        <section className="mb-10 sm:mb-12">
          <PlatformStats />
        </section>

        <section className="mb-8" aria-labelledby="report-heading">
          <div className="text-center mb-6 sm:mb-8">
            <h2 id="report-heading" className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'Instrument Serif, Georgia, serif' }}>
              Report a case
            </h2>
            <p className="mt-1 text-[var(--text-muted)]">
              Signaler un cas
            </p>
          </div>
          <ReportFlow />
        </section>
      </div>
    </PublicLayout>
  );
}
