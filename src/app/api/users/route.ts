import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getUsers, addUser, deleteUser, updateUserRole, updateUserStatus } from '@/lib/store';
import { Role, Status } from '@prisma/client';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const users = await getUsers();
  return NextResponse.json(users);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const { name, email, password, role, status } = body;

  if (!name || !email || !password || !role) {
    return NextResponse.json({ error: 'name, email, password and role are required' }, { status: 400 });
  }

  try {
    const user = await addUser({
      name,
      email,
      password,
      role: role as Role,
      status: (status ?? 'active') as Status,
    });
    return NextResponse.json(user, { status: 201 });
  } catch (e: any) {
    // Unique constraint on email
    if (e?.code === 'P2002') {
      return NextResponse.json({ error: 'Email already exists' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const { id, role, status } = body;

  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  if (role) {
    const user = await updateUserRole(id, role as Role);
    return user ? NextResponse.json(user) : NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  if (status) {
    const user = await updateUserStatus(id, status as Status);
    return user ? NextResponse.json(user) : NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  return NextResponse.json({ error: 'Provide role or status to update' }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  const deleted = await deleteUser(id);
  return NextResponse.json({ success: deleted });
}
