// src/app/api/roles/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Role } from '@prisma/client';

// GET /api/roles — returns all permissions grouped by role
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const rows = await prisma.rolePermission.findMany({ orderBy: { role: 'asc' } });

  // Group into { super_admin: [...], manager: [...], employee: [...] }
  const grouped: Record<string, string[]> = {
    super_admin: [],
    manager: [],
    employee: [],
  };
  for (const row of rows) {
    grouped[row.role].push(row.permission);
  }

  return NextResponse.json(grouped);
}

// POST /api/roles — save full permission list for a role
// Body: { role: "manager", permissions: ["View reports", "Export data"] }
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // Only super_admin can change permissions
  const userRole = (session.user as any).role;
  if (userRole !== 'super_admin') {
    return NextResponse.json({ error: 'Only Super Admins can modify permissions' }, { status: 403 });
  }

  const body = await req.json();
  const { role, permissions } = body as { role: Role; permissions: string[] };

  if (!role || !Array.isArray(permissions)) {
    return NextResponse.json({ error: 'role and permissions[] are required' }, { status: 400 });
  }

  // Delete all existing permissions for this role, then re-insert
  await prisma.$transaction([
    prisma.rolePermission.deleteMany({ where: { role } }),
    prisma.rolePermission.createMany({
      data: permissions.map((permission) => ({ role, permission })),
    }),
  ]);

  return NextResponse.json({ success: true, role, permissions });
}
