import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { Shield, Server, Bell, Lock, Database, Globe, ChevronRight } from 'lucide-react';

const settingSections = [
  {
    title: 'Security',
    icon: Lock,
    color: '#6366f1',
    settings: [
      { label: 'Two-Factor Authentication', desc: 'Require 2FA for all admin accounts',            enabled: true  },
      { label: 'Session Timeout',           desc: 'Auto logout after 30 minutes of inactivity',   enabled: true  },
      { label: 'IP Allowlist',              desc: 'Restrict access to specific IP ranges',         enabled: false },
      { label: 'Audit Logging',             desc: 'Log all admin actions for compliance',          enabled: true  },
    ],
  },
  {
    title: 'Notifications',
    icon: Bell,
    color: '#8b5cf6',
    settings: [
      { label: 'Email Alerts',       desc: 'Send email for critical system events', enabled: true  },
      { label: 'Login Notifications',desc: 'Alert on new admin login',              enabled: true  },
      { label: 'Weekly Reports',     desc: 'Send weekly admin activity digest',     enabled: false },
    ],
  },
  {
    title: 'System',
    icon: Server,
    color: '#06b6d4',
    settings: [
      { label: 'Maintenance Mode', desc: 'Temporarily disable user access',      enabled: false },
      { label: 'Debug Mode',       desc: 'Enable verbose error logging',          enabled: false },
      { label: 'API Rate Limiting',desc: 'Limit API calls per user per minute',  enabled: true  },
    ],
  },
];

function Toggle({ enabled }: { enabled: boolean }) {
  return (
    <div
      className="relative w-11 h-6 rounded-full flex-shrink-0"
      style={{ background: enabled ? '#6366f1' : 'var(--border)' }}
    >
      <div
        className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${enabled ? 'translate-x-6' : 'translate-x-1'}`}
      />
    </div>
  );
}

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8 animate-fade-up">
        <div className="flex items-center gap-2 mb-1">
          <p className="text-xs uppercase tracking-widest" style={{ color: '#6366f1' }}>Module</p>
          <ChevronRight className="w-3 h-3" style={{ color: 'var(--muted)' }} />
          <p className="text-xs uppercase tracking-widest" style={{ color: 'var(--muted)' }}>Admin</p>
        </div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Admin Settings</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
          Configure system-wide settings and security preferences.
        </p>
      </div>

      {/* System status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {[
          { icon: Database, label: 'Database', value: 'Connected',   color: '#10b981' },
          { icon: Globe,    label: 'API',       value: 'Operational', color: '#10b981' },
          { icon: Server,   label: 'Server',    value: 'Running',     color: '#10b981' },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border p-4 flex items-center gap-4"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${item.color}1a` }}>
              <item.icon className="w-5 h-5" style={{ color: item.color }} />
            </div>
            <div>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>{item.label}</p>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: item.color }} />
                <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{item.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Settings */}
      <div className="space-y-6">
        {settingSections.map((section) => (
          <div
            key={section.title}
            className="rounded-2xl border overflow-hidden"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <div
              className="flex items-center gap-3 px-6 py-4 border-b"
              style={{ borderColor: 'var(--border)', background: 'var(--surface-2)' }}
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${section.color}1a` }}>
                <section.icon className="w-4 h-4" style={{ color: section.color }} />
              </div>
              <h2 className="font-semibold text-sm" style={{ color: 'var(--text)' }}>{section.title}</h2>
            </div>
            <div>
              {section.settings.map((setting, i) => (
                <div
                  key={setting.label}
                  className="flex items-center justify-between px-6 py-4"
                  style={{ borderTop: i > 0 ? '1px solid var(--border)' : 'none' }}
                >
                  <div>
                    <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>{setting.label}</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>{setting.desc}</p>
                  </div>
                  <div style={{ opacity: role !== 'super_admin' ? 0.4 : 1 }}>
                    <Toggle enabled={setting.enabled} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {role !== 'super_admin' && (
        <div
          className="mt-6 rounded-xl p-4 flex items-center gap-3"
          style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}
        >
          <Shield className="w-4 h-4 flex-shrink-0" style={{ color: '#f59e0b' }} />
          <p className="text-sm" style={{ color: '#fbbf24' }}>
            You need <strong>Super Admin</strong> privileges to modify these settings.
          </p>
        </div>
      )}
    </div>
  );
}
