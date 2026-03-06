import { redirect } from 'next/navigation';
import { getAdminFromSession } from '@/lib/auth';
import AdminNav from '@/components/admin/AdminNav';

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getAdminFromSession();
  if (!admin) {
    redirect('/admin/login');
  }
  return (
    <div className="min-h-screen flex">
      <AdminNav admin={{ name: admin.name, email: admin.email, role: admin.role }} />
      <main className="flex-1 bg-[var(--bg-primary)] overflow-auto pt-14 lg:pt-0">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 w-full min-w-0">{children}</div>
      </main>
    </div>
  );
}
