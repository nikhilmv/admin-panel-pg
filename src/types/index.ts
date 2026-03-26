// src/types/index.ts
// Role/Status enums come from Prisma — we re-export and extend here for UI use

export type Role   = 'super_admin' | 'manager' | 'employee';
export type Status = 'active' | 'inactive';

export interface AdminUser {
  id:        string;
  name:      string;
  email:     string;
  role:      Role;
  status:    Status;
  createdAt: string;
}

export interface RoleDefinition {
  id:          Role;
  label:       string;
  description: string;
  color:       string;
  permissions: string[];
}

export const ROLES: RoleDefinition[] = [
  {
    id: 'super_admin',
    label: 'Super Admin',
    description: 'Full system access with all permissions',
    color: 'violet',
    permissions: [
      'Manage all users',
      'Manage roles & permissions',
      'View all reports',
      'System configuration',
      'Billing & subscriptions',
      'Audit logs',
    ],
  },
  {
    id: 'manager',
    label: 'Manager',
    description: 'Manage team members and view reports',
    color: 'blue',
    permissions: [
      'Manage team users',
      'View reports',
      'Approve requests',
      'Export data',
      'Send notifications',
    ],
  },
  {
    id: 'employee',
    label: 'Employee',
    description: 'Basic access to assigned modules',
    color: 'emerald',
    permissions: [
      'View own profile',
      'View assigned tasks',
      'Submit requests',
      'View basic reports',
    ],
  },
];
