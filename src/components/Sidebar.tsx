'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import {
  LayoutDashboard, Users, Shield, UserCog, LogOut, ChevronRight,
} from 'lucide-react';

const iconMap = { LayoutDashboard, Shield, UserCog, Users };

const NAV_ITEMS = [
  { href: '/dashboard',       label: 'Dashboard', icon: 'LayoutDashboard', permission: null },
  { href: '/dashboard/admin', label: 'Admin',     icon: 'Shield',          permission: 'System configuration' },
  { href: '/dashboard/roles', label: 'Roles',     icon: 'UserCog',         permission: 'Manage roles & permissions' },
  { href: '/dashboard/users', label: 'Users',     icon: 'Users',           permission: ['Manage all users', 'Manage team users'] },
] as const;

interface SidebarProps {
  userPermissions: string[];
}

function canAccess(
  permission: string | readonly string[] | null,
  userPermissions: string[]
): boolean {
  if (permission === null) return true;
  if (Array.isArray(permission)) return (permission as string[]).some((p) => userPermissions.includes(p));
  return userPermissions.includes(permission as string);
}

export default function Sidebar({ userPermissions }: SidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();

  const visibleItems = NAV_ITEMS.filter((item) =>
    canAccess(item.permission, userPermissions)
  );

  return (
    <aside className="flex flex-col w-64 min-h-screen border-r flex-shrink-0"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
          <Shield className="w-4 h-4 text-white" />
        </div>
        <span className="font-bold text-sm tracking-widest uppercase"
          style={{ fontFamily: "'Space Mono', monospace", color: 'var(--text)' }}>
          Admin<span style={{ color: '#6366f1' }}>_</span>OS
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <p className="px-3 pb-2 text-xs uppercase tracking-widest" style={{ color: 'var(--muted)' }}>Menu</p>
        {visibleItems.map(({ href, label, icon }) => {
          const Icon   = iconMap[icon as keyof typeof iconMap];
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
          return (
            <Link key={href} href={href}
              className={`sidebar-item flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${active ? 'active' : ''}`}
              style={{ color: active ? '#a5b4fc' : 'var(--muted)' }}>
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
              {active && <ChevronRight className="w-3 h-3 ml-auto" />}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="border-t p-4" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-3 p-2 rounded-lg mb-2" style={{ background: 'var(--surface-2)' }}>
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 text-white"
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
            {session?.user?.name?.[0] ?? 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold truncate" style={{ color: 'var(--text)' }}>{session?.user?.name}</p>
            <p className="text-xs truncate capitalize" style={{ color: 'var(--muted)' }}>
              {((session?.user as any)?.role ?? '').replace('_', ' ')}
            </p>
          </div>
        </div>
        <button onClick={() => signOut({ callbackUrl: '/login' })}
          className="sidebar-item w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm"
          style={{ color: 'var(--muted)' }}>
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
