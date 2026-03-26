import { PrismaClient, Role, Status } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const users: { name: string; email: string; password: string; role: Role; status: Status }[] = [
  { name: 'Alex Carter',   email: 'admin@example.com', password: 'admin123',    role: Role.super_admin, status: Status.active   },
  { name: 'Sarah Johnson', email: 'sarah@example.com', password: 'manager123',  role: Role.manager,     status: Status.active   },
  { name: 'Mike Thompson', email: 'mike@example.com',  password: 'employee123', role: Role.employee,    status: Status.active   },
  { name: 'Priya Patel',   email: 'priya@example.com', password: 'manager123',  role: Role.manager,     status: Status.inactive },
];

// Default permissions per role
const defaultPermissions: Record<Role, string[]> = {
  [Role.super_admin]: [
    'Manage all users',
    'Manage roles & permissions',
    'View all reports',
    'System configuration',
    'Billing & subscriptions',
    'Audit logs',
  ],
  [Role.manager]: [
    'Manage team users',
    'View reports',
    'Approve requests',
    'Export data',
    'Send notifications',
  ],
  [Role.employee]: [
    'View own profile',
    'View assigned tasks',
    'Submit requests',
    'View basic reports',
  ],
};

async function main() {
  console.log('🌱 Seeding database...');

  // Seed users
  for (const u of users) {
    const passwordHash = await bcrypt.hash(u.password, 12);
    await prisma.user.upsert({
      where:  { email: u.email },
      update: {},
      create: { name: u.name, email: u.email, passwordHash, role: u.role, status: u.status },
    });
    console.log(`  ✅ User: ${u.email}  [${u.role}]`);
  }

  // Seed role permissions
  for (const [role, permissions] of Object.entries(defaultPermissions)) {
    for (const permission of permissions) {
      await prisma.rolePermission.upsert({
        where:  { role_permission: { role: role as Role, permission } },
        update: {},
        create: { role: role as Role, permission },
      });
    }
    console.log(`  ✅ Permissions seeded for: ${role}`);
  }

  console.log('🎉 Done!');
}

main()
  .catch((e) => { console.error('❌', e); process.exit(1); })
  .finally(() => prisma.$disconnect());
