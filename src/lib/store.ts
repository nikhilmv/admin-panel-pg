// src/lib/store.ts
// All data operations now go through Prisma → PostgreSQL

import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { Role, Status } from '@prisma/client';

export type { Role, Status };

export interface AdminUser {
  id:        string;
  name:      string;
  email:     string;
  role:      Role;
  status:    Status;
  createdAt: string;
}

function formatUser(user: {
  id: string; name: string; email: string;
  role: Role; status: Status; createdAt: Date;
}): AdminUser {
  return {
    id:        user.id,
    name:      user.name,
    email:     user.email,
    role:      user.role,
    status:    user.status,
    createdAt: user.createdAt.toISOString().split('T')[0],
  };
}

export async function getUsers(): Promise<AdminUser[]> {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'asc' },
    select: { id: true, name: true, email: true, role: true, status: true, createdAt: true },
  });
  return users.map(formatUser);
}

export async function getUserById(id: string): Promise<AdminUser | null> {
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, role: true, status: true, createdAt: true },
  });
  return user ? formatUser(user) : null;
}

export async function addUser(data: {
  name: string;
  email: string;
  password: string;
  role: Role;
  status: Status;
}): Promise<AdminUser> {
  const passwordHash = await bcrypt.hash(data.password, 12);
  const user = await prisma.user.create({
    data: { name: data.name, email: data.email, passwordHash, role: data.role, status: data.status },
    select: { id: true, name: true, email: true, role: true, status: true, createdAt: true },
  });
  return formatUser(user);
}

export async function updateUserRole(id: string, role: Role): Promise<AdminUser | null> {
  try {
    const user = await prisma.user.update({
      where: { id },
      data: { role },
      select: { id: true, name: true, email: true, role: true, status: true, createdAt: true },
    });
    return formatUser(user);
  } catch { return null; }
}

export async function updateUserStatus(id: string, status: Status): Promise<AdminUser | null> {
  try {
    const user = await prisma.user.update({
      where: { id },
      data: { status },
      select: { id: true, name: true, email: true, role: true, status: true, createdAt: true },
    });
    return formatUser(user);
  } catch { return null; }
}

export async function deleteUser(id: string): Promise<boolean> {
  try {
    await prisma.user.delete({ where: { id } });
    return true;
  } catch { return false; }
}
