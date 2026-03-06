import { getAdminFromSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { canManageAdminUsers } from '@/lib/admin-auth';
import AdminUserList from '@/components/admin/AdminUserList';

export default async function AdminUsersPage() {
  const admin = await getAdminFromSession();
  if (!admin) redirect('/admin/login');
  if (!canManageAdminUsers(admin)) redirect('/admin');

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-2" style={{ fontFamily: 'Instrument Serif, Georgia, serif' }}>
        Admin users
      </h1>
      <p className="text-[var(--text-muted)] mb-8">
        Invite partners and manage roles. SUPER_ADMIN only.
      </p>
      <AdminUserList />
    </div>
  );
}
