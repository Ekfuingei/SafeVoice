import { getAdminFromSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { canViewAuditLogs } from '@/lib/admin-auth';
import AuditLogViewer from '@/components/admin/AuditLogViewer';

export default async function AdminAuditPage() {
  const admin = await getAdminFromSession();
  if (!admin) redirect('/admin/login');
  if (!canViewAuditLogs(admin)) redirect('/admin');

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-2" style={{ fontFamily: 'Instrument Serif, Georgia, serif' }}>
        Audit log
      </h1>
      <p className="text-[var(--text-muted)] mb-8">
        View all admin actions. SUPER_ADMIN only.
      </p>
      <AuditLogViewer />
    </div>
  );
}
