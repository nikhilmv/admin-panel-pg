// src/lib/permissions.ts
// Maps each nav module to the permission required to access it

export const MODULE_PERMISSIONS: Record<string, string> = {
  '/dashboard/admin': 'System configuration',
  '/dashboard/roles': 'Manage roles & permissions',
  '/dashboard/users': 'Manage all users',        // super_admin
  // manager uses 'Manage team users' — handled below
};

// Ordered list for sidebar
export const NAV_ITEMS = [
  {
    href: '/dashboard',
    label: 'Dashboard',
    icon: 'LayoutDashboard',
    permission: null,   // always visible
  },
  {
    href: '/dashboard/admin',
    label: 'Admin',
    icon: 'Shield',
    permission: 'System configuration',
  },
  {
    href: '/dashboard/roles',
    label: 'Roles',
    icon: 'UserCog',
    permission: 'Manage roles & permissions',
  },
  {
    href: '/dashboard/users',
    label: 'Users',
    icon: 'Users',
    // Either of these grants access to the users module
    permission: ['Manage all users', 'Manage team users'],
  },
] as const;


// Fetch permissions for a role from DB (server-side only)
import { prisma } from '@/lib/prisma';
import { Role } from '@prisma/client';

export async function getPermissionsForRole(role: Role): Promise<string[]> {
  const rows = await prisma.rolePermission.findMany({
    where: { role },
    select: { permission: true },
  });
  return rows.map((r) => r.permission);
}

// Check if a role has a specific permission (or any of an array)
export function hasPermission(
  userPermissions: string[],
  required: string | string[] | null
): boolean {
  if (required === null) return true; // always allowed
  if (Array.isArray(required)) return required.some((p) => userPermissions.includes(p));
  return userPermissions.includes(required);
}
