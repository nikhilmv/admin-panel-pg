import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Role } from '@prisma/client';
import { getPermissionsForRole, hasPermission } from '@/lib/permissions';

export default async function UsersLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect('/login');

  const role = (session.user as any).role as Role;
  const perms = await getPermissionsForRole(role);

  // Block access if user has neither permission
  if (!hasPermission(perms, ['Manage all users', 'Manage team users'])) {
    redirect('/dashboard?error=unauthorized');
  }

  return <>{children}</>;
}
