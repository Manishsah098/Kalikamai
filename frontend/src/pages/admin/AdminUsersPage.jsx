import { useEffect, useState } from 'react';
import { Plus, Shield, Activity, Power } from 'lucide-react';
import { apiService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/format';
import { SEO } from '../../components/common';
import { Badge, Button, Card, Input, LoadingScreen, Modal, Select } from '../../components/ui';

export default function AdminUsersPage() {
  const { hasPermission } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ fullName: '', email: '', password: '', roleId: '' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [uRes, rRes] = await Promise.all([apiService.getUsers({ limit: 50 }), apiService.getRoles()]);
      setUsers(uRes.data || []);
      setRoles(rRes.data || []);
      if (hasPermission('audit:view')) {
        const aRes = await apiService.getAuditLogs({ limit: 40 });
        setAuditLogs(aRes.data || []);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiService.createUser(form);
      toast.success('Admin user created');
      setModalOpen(false);
      setForm({ fullName: '', email: '', password: '', roleId: '' });
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (u) => {
    try {
      await apiService.updateUser(u.id, { isActive: !u.isActive });
      toast.success(u.isActive ? 'Account disabled' : 'Account enabled');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <SEO title="Users, Roles & Audit Logs" />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Admin Users & Audit Logs</h1>
          <p className="text-sm text-slate-500">Manage administrator accounts, RBAC roles, and security audit trail.</p>
        </div>
        {hasPermission('users:write') && (
          <Button onClick={() => setModalOpen(true)}><Plus className="w-4 h-4" /> Create Admin</Button>
        )}
      </div>

      <div className="flex gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'users', label: 'Administrators', icon: Shield },
          { id: 'audit', label: 'Audit Logs', icon: Activity },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
              tab === id ? 'bg-sky-500 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingScreen label="Loading security records..." />
      ) : tab === 'users' ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">Administrator</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Last Login</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{u.fullName}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5"><Badge color="sky">{u.role?.label || u.role?.name}</Badge></td>
                    <td className="px-5 py-3.5"><Badge color={u.isActive ? 'emerald' : 'rose'}>{u.isActive ? 'Active' : 'Disabled'}</Badge></td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">{u.lastLoginAt ? formatDate(u.lastLoginAt) : 'Never'}</td>
                    <td className="px-5 py-3.5 text-right">
                      {hasPermission('users:write') && (
                        <button onClick={() => toggleActive(u)} className="p-2 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50" title={u.isActive ? 'Disable account' : 'Enable account'}>
                          <Power className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">Action</th>
                  <th className="px-5 py-3.5">Entity</th>
                  <th className="px-5 py-3.5">Actor</th>
                  <th className="px-5 py-3.5">IP</th>
                  <th className="px-5 py-3.5">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-5 py-3 font-semibold text-slate-800">{log.action}</td>
                    <td className="px-5 py-3 text-slate-600">{log.entity}</td>
                    <td className="px-5 py-3 text-slate-600">{log.user?.email || 'System'}</td>
                    <td className="px-5 py-3 font-mono text-slate-400">{log.ipAddress || '—'}</td>
                    <td className="px-5 py-3 text-slate-500 whitespace-nowrap">{formatDate(log.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Admin Account">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="Full Name *" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          <Input label="Email *" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Strong Password *" type="password" required placeholder="Min 8 chars, upper, lower, digit" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <Select label="Role *" required value={form.roleId} onChange={(e) => setForm({ ...form, roleId: e.target.value })}>
            <option value="">Select role...</option>
            {roles.map((r) => <option key={r.id} value={r.id}>{r.label} ({r.name})</option>)}
          </Select>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>Create User</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
