'use client';
import { useState, useEffect } from 'react';
import { AdminUser, Role, ROLES } from '@/types';
import {
  Users, Plus, Trash2, ChevronRight, Search,
  X, Loader2, Check, Shield, UserCog, Eye, KeyRound,
} from 'lucide-react';

const roleConfig: Record<Role, { label: string; color: string; bg: string }> = {
  super_admin: { label: 'Super Admin', color: '#a78bfa', bg: 'rgba(139,92,246,0.12)' },
  manager:     { label: 'Manager',     color: '#60a5fa', bg: 'rgba(59,130,246,0.12)'  },
  employee:    { label: 'Employee',    color: '#34d399', bg: 'rgba(16,185,129,0.12)'  },
};

const roleIcons: Record<Role, React.ElementType> = {
  super_admin: Shield,
  manager:     UserCog,
  employee:    Eye,
};

function Avatar({ name, role }: { name: string; role: Role }) {
  const gradients: Record<Role, string> = {
    super_admin: 'linear-gradient(135deg,#8b5cf6,#6366f1)',
    manager:     'linear-gradient(135deg,#3b82f6,#06b6d4)',
    employee:    'linear-gradient(135deg,#10b981,#059669)',
  };
  return (
    <div
      className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
      style={{ background: gradients[role] }}
    >
      {name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
    </div>
  );
}

function AddUserModal({ onClose, onAdd }: { onClose: () => void; onAdd: (u: AdminUser) => void }) {
  const [form, setForm] = useState({
    name: '', email: '', password: '',
    role: 'employee' as Role, status: 'active' as 'active' | 'inactive',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create user');
      onAdd(data);
      onClose();
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
    >
      <div
        className="w-full max-w-md rounded-2xl border overflow-hidden animate-fade-up"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b"
          style={{ borderColor: 'var(--border)', background: 'var(--surface-2)' }}>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}>
              <Plus className="w-3.5 h-3.5 text-white" />
            </div>
            <h2 className="font-semibold text-sm" style={{ color: 'var(--text)' }}>Add Admin User</h2>
          </div>
          <button onClick={onClose} style={{ color: 'var(--muted)' }}><X className="w-4 h-4" /></button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Name */}
          <div>
            <label className="block text-xs uppercase tracking-widest mb-2" style={{ color: 'var(--muted)' }}>Full Name</label>
            <input type="text" required value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Jane Smith"
              className="w-full px-4 py-2.5 rounded-xl text-sm border transition-all"
              style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text)' }} />
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs uppercase tracking-widest mb-2" style={{ color: 'var(--muted)' }}>Email Address</label>
            <input type="email" required value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="jane@example.com"
              className="w-full px-4 py-2.5 rounded-xl text-sm border transition-all"
              style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text)' }} />
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs uppercase tracking-widest mb-2" style={{ color: 'var(--muted)' }}>Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required minLength={8} value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                placeholder="Min. 8 characters"
                className="w-full px-4 py-2.5 rounded-xl text-sm border transition-all pr-10"
                style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text)' }} />
              <button type="button" onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }}>
                <KeyRound className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
              Will be hashed with bcrypt before storing in the database.
            </p>
          </div>

          {/* Role + Status */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-widest mb-2" style={{ color: 'var(--muted)' }}>Role</label>
              <select value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as Role }))}
                className="w-full px-4 py-2.5 rounded-xl text-sm border transition-all"
                style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text)' }}>
                {ROLES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-widest mb-2" style={{ color: 'var(--muted)' }}>Status</label>
              <select value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as 'active' | 'inactive' }))}
                className="w-full px-4 py-2.5 rounded-xl text-sm border transition-all"
                style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text)' }}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Role preview */}
          <div className="rounded-xl p-3 border"
            style={{ background: roleConfig[form.role].bg, borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-2">
              {(() => { const Icon = roleIcons[form.role]; return <Icon className="w-4 h-4" style={{ color: roleConfig[form.role].color }} />; })()}
              <p className="text-xs font-medium" style={{ color: roleConfig[form.role].color }}>{roleConfig[form.role].label}</p>
            </div>
            <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
              {ROLES.find((r) => r.id === form.role)?.description}
            </p>
          </div>

          {error && (
            <p className="text-xs px-3 py-2 rounded-lg"
              style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}>
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 rounded-xl text-sm border"
              style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}>
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: 'white' }}>
              {loading ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Creating...</> : <><Check className="w-3.5 h-3.5" /> Create User</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function UsersPage() {
  const [users, setUsers]           = useState<AdminUser[]>([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [roleFilter, setRoleFilter] = useState<Role | 'all'>('all');
  const [showModal, setShowModal]   = useState(false);
  const [deleting, setDeleting]     = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/users')
      .then((r) => r.json())
      .then((data) => { setUsers(data); setLoading(false); });
  }, []);

  const filtered = users.filter((u) => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole   = roleFilter === 'all' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const handleDelete = async (id: string) => {
    setDeleting(id);
    await fetch(`/api/users?id=${id}`, { method: 'DELETE' });
    setUsers((u) => u.filter((user) => user.id !== id));
    setDeleting(null);
  };

  return (
    <div className="p-8">
      {showModal && <AddUserModal onClose={() => setShowModal(false)} onAdd={(u) => setUsers((prev) => [...prev, u])} />}

      {/* Header */}
      <div className="flex items-start justify-between mb-8 animate-fade-up">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <p className="text-xs uppercase tracking-widest" style={{ color: '#6366f1' }}>Module</p>
            <ChevronRight className="w-3 h-3" style={{ color: 'var(--muted)' }} />
            <p className="text-xs uppercase tracking-widest" style={{ color: 'var(--muted)' }}>Users</p>
          </div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Admin Users</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>Manage admin accounts and their assigned roles.</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90"
          style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: 'white', boxShadow: '0 4px 20px rgba(99,102,241,0.3)' }}>
          <Plus className="w-4 h-4" /> Add User
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--muted)' }} />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }} />
        </div>
        <div className="flex gap-2 flex-wrap">
          {(['all', 'super_admin', 'manager', 'employee'] as const).map((r) => (
            <button key={r} onClick={() => setRoleFilter(r)}
              className="px-3 py-2 rounded-xl text-xs font-medium border transition-all"
              style={{
                background: roleFilter === r ? 'rgba(99,102,241,0.15)' : 'var(--surface)',
                borderColor: roleFilter === r ? 'rgba(99,102,241,0.4)' : 'var(--border)',
                color: roleFilter === r ? '#a5b4fc' : 'var(--muted)',
              }}>
              {r === 'all' ? 'All' : roleConfig[r as Role].label}
            </button>
          ))}
        </div>
      </div>

      {/* Role stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {ROLES.map((role) => {
          const count = users.filter((u) => u.role === role.id).length;
          const cfg   = roleConfig[role.id as Role];
          const Icon  = roleIcons[role.id as Role];
          return (
            <div key={role.id} className="rounded-xl border p-3 flex items-center gap-3"
              style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: cfg.bg }}>
                <Icon className="w-4 h-4" style={{ color: cfg.color }} />
              </div>
              <div>
                <p className="text-lg font-bold" style={{ color: 'var(--text)', fontFamily: "'Space Mono', monospace" }}>{count}</p>
                <p className="text-xs" style={{ color: 'var(--muted)' }}>{role.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Table */}
      <div className="rounded-2xl border overflow-hidden" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <div className="grid grid-cols-12 px-6 py-3 border-b text-xs uppercase tracking-widest"
          style={{ borderColor: 'var(--border)', background: 'var(--surface-2)', color: 'var(--muted)' }}>
          <div className="col-span-4">User</div>
          <div className="col-span-3">Role</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-2">Joined</div>
          <div className="col-span-1"></div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-6 h-6 animate-spin" style={{ color: '#6366f1' }} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Users className="w-8 h-8" style={{ color: 'var(--muted)' }} />
            <p className="text-sm" style={{ color: 'var(--muted)' }}>No users found</p>
          </div>
        ) : (
          <div>
            {filtered.map((user) => {
              const cfg  = roleConfig[user.role];
              const Icon = roleIcons[user.role];
              return (
                <div key={user.id}
                  className="grid grid-cols-12 items-center px-6 py-4 border-b hover:bg-white/[0.02] transition-colors"
                  style={{ borderColor: 'var(--border)' }}>
                  <div className="col-span-4 flex items-center gap-3">
                    <Avatar name={user.name} role={user.role} />
                    <div>
                      <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>{user.name}</p>
                      <p className="text-xs" style={{ color: 'var(--muted)' }}>{user.email}</p>
                    </div>
                  </div>
                  <div className="col-span-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium"
                      style={{ background: cfg.bg, color: cfg.color }}>
                      <Icon className="w-3 h-3" />{cfg.label}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="inline-flex items-center gap-1.5 text-xs"
                      style={{ color: user.status === 'active' ? '#34d399' : 'var(--muted)' }}>
                      <div className="w-1.5 h-1.5 rounded-full"
                        style={{ background: user.status === 'active' ? '#34d399' : 'var(--border)' }} />
                      {user.status === 'active' ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs" style={{ color: 'var(--muted)' }}>{user.createdAt}</p>
                  </div>
                  <div className="col-span-1 flex justify-end">
                    <button onClick={() => handleDelete(user.id)} disabled={deleting === user.id}
                      className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-red-500/10 disabled:opacity-50"
                      style={{ color: 'var(--muted)' }}>
                      {deleting === user.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="px-6 py-3 flex items-center justify-between"
          style={{ background: 'var(--surface-2)', borderTop: '1px solid var(--border)' }}>
          <p className="text-xs" style={{ color: 'var(--muted)' }}>
            Showing <span style={{ color: 'var(--text)' }}>{filtered.length}</span> of{' '}
            <span style={{ color: 'var(--text)' }}>{users.length}</span> users
          </p>
          <p className="text-xs" style={{ color: 'var(--muted)' }}>Powered by PostgreSQL</p>
        </div>
      </div>
    </div>
  );
}
