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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-6 bg-white border border-slate-200 rounded-2xl shadow-sm">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">User Management</h1>
          <p className="text-slate-500 text-sm">Create and list users stored in PostgreSQL & cached with Redis.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-medium flex items-center gap-2">
            {source === 'redis-cache' ? (
              <>
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                Data: <strong className="text-amber-600">Redis Cache</strong>
              </>
            ) : (
              <>
                <Database className="w-3.5 h-3.5 text-sky-600" />
                Data: <strong className="text-sky-700">PostgreSQL DB</strong>
              </>
            )}
          </span>
          <button
            onClick={fetchUsers}
            disabled={loading}
            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition-all disabled:opacity-50"
            title="Refresh List"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {message && (
        <div
          className={`p-4 rounded-xl text-sm border font-medium ${
            message.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Create User Form */}
        <div className="glass-panel p-6 space-y-4 h-fit bg-white border border-slate-200 rounded-2xl shadow-sm">
          <h2 className="text-lg font-semibold flex items-center gap-2 text-slate-900">
            <Plus className="w-5 h-5 text-sky-600" /> Create New User
          </h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-colors"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-colors"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Role</label>
              <div className="relative">
                <Shield className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-colors"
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
              className="w-full py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 font-semibold text-white transition-all text-sm shadow-md shadow-sky-500/20 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {creating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              {creating ? 'Creating User...' : 'Create User'}
            </button>
          </form>
        </div>

        {/* Users List */}
        <div className="lg:col-span-2 glass-panel p-6 space-y-4 bg-white border border-slate-200 rounded-2xl shadow-sm">
          <h2 className="text-lg font-semibold flex items-center justify-between text-slate-900">
            <span>User Directory ({users.length})</span>
            <span className="text-xs text-slate-500 font-normal">Sorted by newest</span>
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
            <div className="divide-y divide-slate-200">
              {users.map((user) => (
                <div key={user.id} className="py-3.5 flex items-center justify-between hover:bg-slate-50 px-3 rounded-xl transition-colors">
                  <div className="space-y-0.5">
                    <div className="font-medium text-slate-900 text-sm flex items-center gap-2">
                      {user.name}
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                        {user.role}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">{user.email}</div>
                  </div>
                  <div className="text-right text-xs text-slate-500">
                    <div>{new Date(user.createdAt).toLocaleDateString()}</div>
                    <div className="text-[11px] text-slate-600 font-medium">{user._count?.documents || 0} docs</div>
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
