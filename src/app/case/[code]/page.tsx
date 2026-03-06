import type { Metadata } from "next";
import PublicLayout from '@/components/PublicLayout';
import CaseStatus from '@/components/CaseStatus';

export const metadata: Metadata = {
  title: "Case Status",
  robots: { index: false, follow: false },
};

export default async function CasePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return (
    <PublicLayout>
      <div className="max-w-xl mx-auto px-4 sm:px-5 py-8 sm:py-10 w-full min-w-0">
        <CaseStatus code={code} />
      </div>
    </PublicLayout>
  );
}
