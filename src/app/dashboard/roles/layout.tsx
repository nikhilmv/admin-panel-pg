import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Role } from '@prisma/client';
import { getPermissionsForRole, hasPermission } from '@/lib/permissions';

export default async function RolesLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect('/login');

  const role = (session.user as any).role as Role;
  const perms = await getPermissionsForRole(role);

  if (!hasPermission(perms, 'Manage roles & permissions')) {
    redirect('/dashboard?error=unauthorized');
  }

  return <>{children}</>;
}
