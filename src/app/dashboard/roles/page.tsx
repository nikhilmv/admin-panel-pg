'use client';
import { useState, useEffect, useCallback } from 'react';
import { ROLES, RoleDefinition } from '@/types';
import { Shield, ChevronRight, Check, Users, Lock, Eye, Loader2, AlertCircle } from 'lucide-react';

const colorMap: Record<string, { bg: string; text: string; border: string }> = {
  violet:  { bg: 'rgba(139,92,246,0.12)', text: '#a78bfa', border: 'rgba(139,92,246,0.3)' },
  blue:    { bg: 'rgba(59,130,246,0.12)', text: '#60a5fa', border: 'rgba(59,130,246,0.3)' },
  emerald: { bg: 'rgba(16,185,129,0.12)', text: '#34d399', border: 'rgba(16,185,129,0.3)' },
};

const roleIcons: Record<string, React.ElementType> = {
  super_admin: Shield,
  manager:     Users,
  employee:    Eye,
};

const allPermissions = [
  'Manage all users',
  'Manage roles & permissions',
  'View all reports',
  'System configuration',
  'Billing & subscriptions',
  'Audit logs',
  'Manage team users',
  'Approve requests',
  'Export data',
  'Send notifications',
  'View own profile',
  'View assigned tasks',
  'Submit requests',
  'View basic reports',
];

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

export default function RolesPage() {
  const [selectedRole, setSelectedRole]   = useState<RoleDefinition>(ROLES[0]);
  const [permissions, setPermissions]     = useState<Record<string, string[]>>({
    super_admin: [], manager: [], employee: [],
  });
  const [loading, setLoading]   = useState(true);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  // Load permissions from DB on mount
  useEffect(() => {
    fetch('/api/roles')
      .then((r) => r.json())
      .then((data) => { setPermissions(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const togglePermission = (perm: string) => {
    setSaveState('idle');
    setPermissions((prev) => {
      const current = prev[selectedRole.id] ?? [];
      const updated = current.includes(perm)
        ? current.filter((p) => p !== perm)
        : [...current, perm];
      return { ...prev, [selectedRole.id]: updated };
    });
  };

  const handleSave = useCallback(async () => {
    setSaveState('saving');
    setErrorMsg('');
    try {
      const res = await fetch('/api/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: selectedRole.id,
          permissions: permissions[selectedRole.id] ?? [],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save');
      setSaveState('saved');
      setTimeout(() => setSaveState('idle'), 2500);
    } catch (err: any) {
      setErrorMsg(err.message);
      setSaveState('error');
      setTimeout(() => setSaveState('idle'), 3000);
    }
  }, [selectedRole, permissions]);

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8 animate-fade-up">
        <div className="flex items-center gap-2 mb-1">
          <p className="text-xs uppercase tracking-widest" style={{ color: '#6366f1' }}>Module</p>
          <ChevronRight className="w-3 h-3" style={{ color: 'var(--muted)' }} />
          <p className="text-xs uppercase tracking-widest" style={{ color: 'var(--muted)' }}>Roles</p>
        </div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Role Management</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
          Permissions are saved to PostgreSQL. Changes take effect immediately.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-6 h-6 animate-spin" style={{ color: '#6366f1' }} />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Role selector */}
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-widest mb-4" style={{ color: 'var(--muted)' }}>Select Role</p>
            {ROLES.map((role) => {
              const colors     = colorMap[role.color];
              const Icon       = roleIcons[role.id];
              const isSelected = selectedRole.id === role.id;
              const count      = (permissions[role.id] ?? []).length;
              return (
                <button key={role.id} onClick={() => { setSelectedRole(role); setSaveState('idle'); }}
                  className="w-full text-left rounded-2xl border p-4 transition-all hover:border-indigo-500/40"
                  style={{
                    background:   isSelected ? colors.bg : 'var(--surface)',
                    borderColor:  isSelected ? colors.border : 'var(--border)',
                  }}>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: colors.bg }}>
                      <Icon className="w-4 h-4" style={{ color: colors.text }} />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{role.label}</p>
                      <p className="text-xs" style={{ color: colors.text }}>{count} permissions</p>
                    </div>
                    {isSelected && (
                      <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: colors.text }}>
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    )}
                  </div>
                  <p className="text-xs" style={{ color: 'var(--muted)' }}>{role.description}</p>
                </button>
              );
            })}
          </div>

          {/* Permission editor */}
          <div className="lg:col-span-2 rounded-2xl border overflow-hidden"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
            {/* Editor header */}
            <div className="flex items-center justify-between px-6 py-4 border-b"
              style={{ borderColor: 'var(--border)', background: 'var(--surface-2)' }}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: colorMap[selectedRole.color].bg }}>
                  {(() => { const Icon = roleIcons[selectedRole.id]; return <Icon className="w-4 h-4" style={{ color: colorMap[selectedRole.color].text }} />; })()}
                </div>
                <div>
                  <p className="font-semibold text-sm" style={{ color: 'var(--text)' }}>{selectedRole.label}</p>
                  <p className="text-xs" style={{ color: 'var(--muted)' }}>Click to toggle · Save to persist in DB</p>
                </div>
              </div>

              {/* Save button */}
              <button onClick={handleSave} disabled={saveState === 'saving'}
                className="px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all disabled:opacity-70"
                style={{
                  background: saveState === 'saved'  ? 'rgba(16,185,129,0.15)'
                            : saveState === 'error'  ? 'rgba(239,68,68,0.15)'
                            : 'linear-gradient(135deg,#6366f1,#8b5cf6)',
                  color:      saveState === 'saved'  ? '#34d399'
                            : saveState === 'error'  ? '#f87171'
                            : 'white',
                  border:     saveState === 'saved'  ? '1px solid rgba(16,185,129,0.3)'
                            : saveState === 'error'  ? '1px solid rgba(239,68,68,0.3)'
                            : 'none',
                }}>
                {saveState === 'saving' && <><Loader2 className="w-3 h-3 animate-spin" /> Saving...</>}
                {saveState === 'saved'  && <><Check className="w-3 h-3" /> Saved to DB!</>}
                {saveState === 'error'  && <><AlertCircle className="w-3 h-3" /> {errorMsg}</>}
                {saveState === 'idle'   && <><Lock className="w-3 h-3" /> Save Permissions</>}
              </button>
            </div>

            {/* Permissions grid */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-3">
              {allPermissions.map((perm) => {
                const active = (permissions[selectedRole.id] ?? []).includes(perm);
                return (
                  <button key={perm} onClick={() => togglePermission(perm)}
                    className="flex items-center gap-3 p-3 rounded-xl border text-left transition-all"
                    style={{
                      background:  active ? colorMap[selectedRole.color].bg : 'var(--surface-2)',
                      borderColor: active ? colorMap[selectedRole.color].border : 'var(--border)',
                    }}>
                    <div className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0 transition-all"
                      style={{ background: active ? colorMap[selectedRole.color].text : 'var(--border)' }}>
                      {active && <Check className="w-3 h-3 text-white" />}
                    </div>
                    <span className="text-xs font-medium" style={{ color: active ? 'var(--text)' : 'var(--muted)' }}>
                      {perm}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Progress bar */}
            <div className="px-6 pb-6">
              <div className="rounded-xl p-3 flex items-center justify-between"
                style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                <p className="text-xs" style={{ color: 'var(--muted)' }}>
                  <span style={{ color: colorMap[selectedRole.color].text, fontWeight: 600 }}>
                    {(permissions[selectedRole.id] ?? []).length}
                  </span>{' '}
                  of {allPermissions.length} permissions enabled
                </p>
                <div className="flex-1 mx-4 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                  <div className="h-full rounded-full transition-all"
                    style={{
                      width: `${((permissions[selectedRole.id] ?? []).length / allPermissions.length) * 100}%`,
                      background: colorMap[selectedRole.color].text,
                    }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
