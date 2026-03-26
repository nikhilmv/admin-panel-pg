import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { Role } from '@prisma/client';
import { getPermissionsForRole } from '@/lib/permissions';
import { Users, Shield, UserCog, Activity, TrendingUp, Clock, AlertTriangle } from 'lucide-react';

const stats = [
  { label: 'Total Users',   value: '4',     change: '+2 this month',                  icon: Users,    color: '#6366f1' },
  { label: 'Active Roles',  value: '3',     change: 'Super Admin, Manager, Employee', icon: UserCog,  color: '#8b5cf6' },
  { label: 'Admins Online', value: '2',     change: 'Right now',                      icon: Shield,   color: '#06b6d4' },
  { label: 'System Status', value: '99.9%', change: 'Uptime this month',              icon: Activity, color: '#10b981' },
];

const recentActivity = [
  { action: 'User "Mike Thompson" added',         time: '2 hours ago', type: 'create' },
  { action: 'Role updated for "Priya Patel"',     time: '5 hours ago', type: 'update' },
  { action: 'New manager account created',        time: '1 day ago',   type: 'create' },
  { action: 'Admin login from new device',        time: '2 days ago',  type: 'alert'  },
  { action: 'Employee role permissions modified', time: '3 days ago',  type: 'update' },
];

const typeColors: Record<string, string> = {
  create: '#10b981', update: '#6366f1', alert: '#f59e0b',
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role as Role;
  const userPermissions = await getPermissionsForRole(role);
  const unauthorized = searchParams?.error === 'unauthorized';

  return (
    <div className="p-8">
      {/* Unauthorized banner */}
      {unauthorized && (
        <div className="mb-6 flex items-center gap-3 px-4 py-3 rounded-xl"
          style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)' }}>
          <AlertTriangle className="w-4 h-4 flex-shrink-0" style={{ color: '#f87171' }} />
          <p className="text-sm" style={{ color: '#f87171' }}>
            <strong>Access Denied.</strong> You don&apos;t have permission to access that module.
          </p>
        </div>
      )}

      {/* Header */}
      <div className="mb-8 animate-fade-up">
        <p className="text-xs uppercase tracking-widest mb-1" style={{ color: '#6366f1' }}>Welcome back</p>
        <h1 className="text-3xl font-bold" style={{ color: 'var(--text)' }}>
          {session?.user?.name ?? 'Admin'} 👋
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
          Here&apos;s what&apos;s happening in your workspace today.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, i) => (
          <div key={stat.label}
            className={`rounded-2xl p-5 border animate-fade-up animate-delay-${i + 1}`}
            style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${stat.color}1a` }}>
                <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
              </div>
              <TrendingUp className="w-4 h-4" style={{ color: '#10b981' }} />
            </div>
            <p className="text-3xl font-bold mb-1" style={{ color: 'var(--text)', fontFamily: "'Space Mono', monospace" }}>
              {stat.value}
            </p>
            <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--muted)' }}>{stat.label}</p>
            <p className="text-xs" style={{ color: stat.color }}>{stat.change}</p>
          </div>
        ))}
      </div>

      {/* Bottom grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl border p-6"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold" style={{ color: 'var(--text)' }}>Recent Activity</h2>
            <span className="text-xs px-2 py-1 rounded-full" style={{ background: 'var(--surface-2)', color: 'var(--muted)' }}>
              Last 7 days
            </span>
          </div>
          <div className="space-y-4">
            {recentActivity.map((item, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: typeColors[item.type] }} />
                <div className="flex-1">
                  <p className="text-sm" style={{ color: 'var(--text)' }}>{item.action}</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3" style={{ color: 'var(--muted)' }} />
                    <p className="text-xs" style={{ color: 'var(--muted)' }}>{item.time}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border p-6"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <h2 className="font-semibold mb-5" style={{ color: 'var(--text)' }}>Your Permissions</h2>
          <div className="space-y-2">
            {userPermissions.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--muted)' }}>No permissions assigned</p>
            ) : (
              userPermissions.map((perm) => (
                <div key={perm} className="flex items-center gap-2 px-3 py-2 rounded-lg"
                  style={{ background: 'var(--surface-2)' }}>
                  <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#6366f1' }} />
                  <p className="text-xs" style={{ color: 'var(--text)' }}>{perm}</p>
                </div>
              ))
            )}
          </div>

          <div className="mt-5 pt-5 border-t" style={{ borderColor: 'var(--border)' }}>
            <p className="text-xs font-medium mb-3 uppercase tracking-widest" style={{ color: 'var(--muted)' }}>Your Session</p>
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span style={{ color: 'var(--muted)' }}>Role</span>
                <span className="font-medium capitalize" style={{ color: '#a5b4fc' }}>
                  {role?.replace('_', ' ')}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span style={{ color: 'var(--muted)' }}>Email</span>
                <span style={{ color: 'var(--text)' }}>{session?.user?.email}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
