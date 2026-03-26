import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Role } from '@prisma/client';
import Sidebar from '@/components/Sidebar';
import { getPermissionsForRole, hasPermission, NAV_ITEMS } from '@/lib/permissions';

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: any;
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect('/login');

  const role = (session.user as any).role as Role;
  const userPermissions = await getPermissionsForRole(role);

  return (
    <div className="flex min-h-screen">
      <Sidebar userPermissions={userPermissions} />
      <main className="flex-1 overflow-auto" style={{ background: 'var(--bg)' }}>
        {children}
      </main>
    </div>
  );
}
