'use client';

import { useState, useEffect } from 'react';
import { User, Mail, Shield, Plus, RefreshCw, Database, Zap } from 'lucide-react';

interface UserData {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  _count?: { documents: number };
}

export default function UsersPage() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [source, setSource] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [creating, setCreating] = useState<boolean>(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('user');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/users');
      const json = await res.json();
      if (res.ok) {
        setUsers(json.data || []);
        setSource(json.source || 'db');
      } else {
        setMessage({ type: 'error', text: json.error || 'Failed to fetch users' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Network error fetching users' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    setCreating(true);
    setMessage(null);
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, role }),
      });
      const json = await res.json();
      if (res.ok) {
        setMessage({ type: 'success', text: 'User created successfully!' });
        setName('');
        setEmail('');
        setRole('user');
        fetchUsers();
      } else {
        setMessage({ type: 'error', text: json.error || 'Failed to create user' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Error creating user' });
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">User Management</h1>
          <p className="text-slate-400 text-sm">Create and list users stored in PostgreSQL & cached with Redis.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300 flex items-center gap-2">
            {source === 'redis-cache' ? (
              <>
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                Data: <strong className="text-amber-400">Redis Cache</strong>
              </>
            ) : (
              <>
                <Database className="w-3.5 h-3.5 text-sky-400" />
                Data: <strong className="text-sky-400">PostgreSQL DB</strong>
              </>
            )}
          </span>
          <button
            onClick={fetchUsers}
            disabled={loading}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all disabled:opacity-50"
            title="Refresh List"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {message && (
        <div
          className={`p-4 rounded-lg text-sm border ${
            message.type === 'success'
              ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
              : 'bg-rose-950/40 border-rose-800 text-rose-300'
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Create User Form */}
        <div className="glass-panel p-6 space-y-4 h-fit">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Plus className="w-5 h-5 text-sky-400" /> Create New User
          </h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-colors"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-colors"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Role</label>
              <div className="relative">
                <Shield className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-sky-500 transition-colors"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                  <option value="developer">Developer</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={creating}
              className="w-full py-2.5 rounded-lg bg-sky-500 hover:bg-sky-600 font-semibold text-white transition-all text-sm shadow-lg shadow-sky-500/20 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {creating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              {creating ? 'Creating User...' : 'Create User'}
            </button>
          </form>
        </div>

        {/* Users List */}
        <div className="lg:col-span-2 glass-panel p-6 space-y-4">
          <h2 className="text-lg font-semibold flex items-center justify-between">
            <span>User Directory ({users.length})</span>
            <span className="text-xs text-slate-400 font-normal">Sorted by newest</span>
          </h2>

          {loading && users.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm animate-pulse">
              Loading users from server...
            </div>
          ) : users.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm">
              No users found. Create the first user using the form.
            </div>
          ) : (
            <div className="divide-y divide-slate-800/60">
              {users.map((user) => (
                <div key={user.id} className="py-3 flex items-center justify-between hover:bg-slate-900/40 px-2 rounded-lg transition-colors">
                  <div className="space-y-0.5">
                    <div className="font-medium text-slate-200 text-sm flex items-center gap-2">
                      {user.name}
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                        {user.role}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400">{user.email}</div>
                  </div>
                  <div className="text-right text-xs text-slate-500">
                    <div>{new Date(user.createdAt).toLocaleDateString()}</div>
                    <div className="text-[11px] text-slate-400">{user._count?.documents || 0} docs</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
