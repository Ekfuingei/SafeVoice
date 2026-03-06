import { getAdminFromSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { canManageResources } from '@/lib/admin-auth';
import ResourceList from '@/components/admin/ResourceList';

export default async function AdminResourcesPage() {
  const admin = await getAdminFromSession();
  if (!admin) redirect('/admin/login');
  if (!canManageResources(admin)) redirect('/admin');

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-2" style={{ fontFamily: 'Instrument Serif, Georgia, serif' }}>
        Resources
      </h1>
      <p className="text-[var(--text-muted)] mb-8">
        Manage NGOs, legal aid, medical, police, and government support organisations.
      </p>
      <ResourceList />
    </div>
  );
}
