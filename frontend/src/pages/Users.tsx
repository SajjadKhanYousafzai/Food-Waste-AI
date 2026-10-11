import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Users as UsersIcon, Shield, UserX, Search, RefreshCw } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'

export default function Users() {
  const { user: currentUser } = useAuth()
  const qc = useQueryClient()
  const [search, setSearch] = useState('')

  // Fetch auth users list via RPC (requires admin or service role — shown for demo)
  // In production, expose via a secure admin endpoint. Here we show the profiles table pattern.
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      // Fetch from a 'profiles' table that mirrors auth.users
      const res = await supabase.from('profiles').select('*').order('created_at', { ascending: false })
      return res
    },
  })

  const updateRole = useMutation({
    mutationFn: async ({ id, role }: { id: string; role: string }) =>
      supabase.from('profiles').update({ role }).eq('id', id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); toast.success('Role updated') },
    onError: () => toast.error('Failed to update role'),
  })

  const list = (data?.data ?? []).filter((u: any) =>
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.full_name?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>Users & Staff</h1>
        <p>Manage staff accounts and access roles</p>
      </div>

      {/* Info banner */}
      <div style={{
        background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)',
        borderRadius: 'var(--radius-md)', padding: '14px 18px', marginBottom: '24px',
        display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: 'var(--text-secondary)',
      }}>
        <Shield style={{ width: 16, color: 'var(--blue-400)', flexShrink: 0 }} />
        User management reads from a <strong>profiles</strong> table in Supabase.
        Create a trigger on <code>auth.users</code> to auto-populate it on signup.
        Requires a <code>profiles</code> table with columns: id, email, full_name, role, created_at.
      </div>

      <div className="grid-3" style={{ marginBottom: '24px' }}>
        <div className="stat-card">
          <div className="stat-icon purple"><UsersIcon /></div>
          <div className="stat-label">Total Users</div>
          <div className="stat-value">{list.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue"><Shield /></div>
          <div className="stat-label">Admins</div>
          <div className="stat-value">{list.filter((u: any) => u.role === 'admin').length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon cyan"><UsersIcon /></div>
          <div className="stat-label">Staff</div>
          <div className="stat-value">{list.filter((u: any) => u.role !== 'admin').length}</div>
        </div>
      </div>

      <div className="table-toolbar">
        <div className="search-input-wrap">
          <Search />
          <input className="form-input" placeholder="Search by name or email…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button className="btn btn-ghost" onClick={() => refetch()}>
          <RefreshCw style={{ width: 15 }} /> Refresh
        </button>
      </div>

      <div className="table-container">
        {isLoading ? (
          <div className="empty-state"><div className="spinner" style={{ width: 32, height: 32 }} /></div>
        ) : list.length === 0 ? (
          <div className="empty-state">
            <UsersIcon />
            <h3>No users found</h3>
            <p>Users appear here after signup when a profiles table trigger is configured</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr><th>User</th><th>Email</th><th>Role</th><th>Joined</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {list.map((u: any) => {
                const initials = u.full_name
                  ? u.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
                  : u.email?.slice(0, 2).toUpperCase()
                const isMe = u.id === currentUser?.id
                return (
                  <tr key={u.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div className="avatar" style={{ width: 30, height: 30, fontSize: 11 }}>{initials}</div>
                        <div>
                          <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                            {u.full_name ?? 'No name'}
                            {isMe && <span className="badge badge-cyan" style={{ marginLeft: 6, fontSize: 10 }}>You</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`badge ${u.role === 'admin' ? 'badge-purple' : 'badge-blue'}`}>
                        {u.role ?? 'staff'}
                      </span>
                    </td>
                    <td>{u.created_at?.slice(0, 10)}</td>
                    <td>
                      {!isMe && (
                        <select
                          className="form-select"
                          style={{ width: 'auto', padding: '5px 10px', fontSize: 13 }}
                          value={u.role ?? 'staff'}
                          onChange={e => updateRole.mutate({ id: u.id, role: e.target.value })}
                        >
                          <option value="staff">Staff</option>
                          <option value="manager">Manager</option>
                          <option value="admin">Admin</option>
                        </select>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Setup instructions */}
      <div className="glass-card" style={{ marginTop: '24px' }}>
        <div className="section-title"><Shield style={{ width: 18 }} /> Supabase Setup Required</div>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.7 }}>
          Run this SQL in your Supabase SQL Editor to create the profiles table and trigger:
        </p>
        <pre style={{
          background: 'rgba(0,0,0,0.4)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-sm)', padding: '16px', marginTop: '12px',
          fontSize: '12px', color: 'var(--cyan-400)', overflowX: 'auto', lineHeight: 1.6,
        }}>{`-- 1. Create profiles table
CREATE TABLE profiles (
  id        UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email     TEXT,
  full_name TEXT,
  role      TEXT DEFAULT 'staff',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view all profiles" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- 3. Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();`}</pre>
      </div>
    </div>
  )
}
