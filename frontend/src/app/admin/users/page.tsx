'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Users, Shield, ShieldOff, Trash2, Search, UserCheck, UserX } from 'lucide-react';

interface User {
  id: number; email: string; full_name?: string; age_group?: string;
  is_active: boolean; is_superuser: boolean; created_at: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionId, setActionId] = useState<number | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users/');
      setUsers(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const updateUser = async (userId: number, data: Partial<User>) => {
    setActionId(userId);
    try {
      const res = await api.patch(`/users/${userId}`, data);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, ...res.data } : u));
    } catch (e) { console.error(e); }
    finally { setActionId(null); }
  };

  const deleteUser = async (userId: number) => {
    setActionId(userId);
    try {
      await api.delete(`/users/${userId}`);
      setUsers(prev => prev.filter(u => u.id !== userId));
      setDeleteConfirmId(null);
    } catch (e) { console.error(e); }
    finally { setActionId(null); }
  };

  const filtered = users.filter(u =>
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    (u.full_name || '').toLowerCase().includes(search.toLowerCase())
  );

  const admins = users.filter(u => u.is_superuser).length;
  const active = users.filter(u => u.is_active).length;

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Users</h1>
          <p className="text-slate-400 text-sm mt-1">{users.length} registered members</p>
        </div>
        <button onClick={fetchUsers} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl transition-colors">Refresh</button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: users.length, icon: Users, color: 'text-blue-400' },
          { label: 'Active', value: active, icon: UserCheck, color: 'text-emerald-400' },
          { label: 'Inactive', value: users.length - active, icon: UserX, color: 'text-red-400' },
          { label: 'Admins', value: admins, icon: Shield, color: 'text-purple-400' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-slate-900 border border-white/10 rounded-2xl p-5">
            <Icon size={20} className={color} />
            <p className="text-3xl font-black text-white mt-3">{value}</p>
            <p className="text-slate-400 text-sm mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          placeholder="Search by name or email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-slate-900 text-white placeholder-slate-500 rounded-xl pl-9 pr-4 py-2.5 text-sm border border-white/10 focus:outline-none focus:border-blue-500 transition-colors"
        />
      </div>

      {/* Table */}
      <div className="bg-slate-900 border border-white/10 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left text-xs font-black text-slate-500 uppercase tracking-widest px-5 py-4">User</th>
                <th className="text-left text-xs font-black text-slate-500 uppercase tracking-widest px-5 py-4">Age Group</th>
                <th className="text-left text-xs font-black text-slate-500 uppercase tracking-widest px-5 py-4">Status</th>
                <th className="text-left text-xs font-black text-slate-500 uppercase tracking-widest px-5 py-4">Role</th>
                <th className="text-left text-xs font-black text-slate-500 uppercase tracking-widest px-5 py-4">Joined</th>
                <th className="text-left text-xs font-black text-slate-500 uppercase tracking-widest px-5 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map(u => (
                <tr key={u.id} className="hover:bg-white/2 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-emerald-400 flex items-center justify-center text-white font-black text-sm shrink-0">
                        {u.email.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-white font-bold">{u.full_name || '—'}</p>
                        <p className="text-slate-400 text-xs">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-400">{u.age_group || '—'}</td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold border ${u.is_active ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-red-500/20 text-red-400 border-red-500/30'}`}>
                      {u.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border ${u.is_superuser ? 'bg-purple-500/20 text-purple-400 border-purple-500/30' : 'bg-slate-700/50 text-slate-400 border-slate-600/50'}`}>
                      {u.is_superuser ? <><Shield size={10} /> Admin</> : 'Customer'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-400 text-xs">{new Date(u.created_at).toLocaleDateString()}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      {/* Toggle Active */}
                      <button
                        onClick={() => updateUser(u.id, { is_active: !u.is_active })}
                        disabled={actionId === u.id}
                        title={u.is_active ? 'Deactivate' : 'Activate'}
                        className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors disabled:opacity-50"
                      >
                        {u.is_active ? <UserX size={15} /> : <UserCheck size={15} />}
                      </button>
                      {/* Toggle Admin */}
                      <button
                        onClick={() => updateUser(u.id, { is_superuser: !u.is_superuser })}
                        disabled={actionId === u.id}
                        title={u.is_superuser ? 'Remove Admin' : 'Make Admin'}
                        className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors disabled:opacity-50"
                      >
                        {u.is_superuser ? <ShieldOff size={15} /> : <Shield size={15} />}
                      </button>
                      {/* Delete */}
                      {deleteConfirmId === u.id ? (
                        <div className="flex items-center gap-1">
                          <button onClick={() => deleteUser(u.id)} className="px-2 py-1 bg-red-600 text-white text-xs font-bold rounded-lg">Confirm</button>
                          <button onClick={() => setDeleteConfirmId(null)} className="px-2 py-1 bg-slate-700 text-slate-300 text-xs font-bold rounded-lg">Cancel</button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirmId(u.id)}
                          className="p-1.5 rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12">
              <Users size={40} className="text-slate-700 mx-auto mb-3" />
              <p className="text-slate-400">No users found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
