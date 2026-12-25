import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Users, Upload, User } from 'lucide-react';
import { apiService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { resolveAssetUrl } from '../../utils/format';
import { SEO } from '../../components/common';
import { Badge, Button, Card, ConfirmDialog, EmptyState, Input, LoadingScreen, Modal, Select } from '../../components/ui';

const EMPTY = {
  name: '',
  role: '',
  qualification: '',
  departmentId: '',
  phone: '',
  email: '',
  imageUrl: '',
  facebookUrl: '',
  twitterUrl: '',
  linkedinUrl: '',
  displayOrder: 0,
  isLeadership: false,
  isActive: true,
};

export default function AdminMembersPage() {
  const toast = useToast();
  const [members, setMembers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [mRes, dRes] = await Promise.all([apiService.getMembers({ limit: 100 }), apiService.getDepartments()]);
      setMembers(mRes.data || []);
      setDepartments(dRes.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm({ ...EMPTY, displayOrder: members.length }); setModalOpen(true); };
  const openEdit = (m) => {
    setEditing(m);
    setForm({
      name: m.name || '',
      role: m.role || '',
      qualification: m.qualification || '',
      departmentId: m.departmentId || '',
      phone: m.phone || '',
      email: m.email || '',
      imageUrl: m.imageUrl || '',
      facebookUrl: m.facebookUrl || '',
      twitterUrl: m.twitterUrl || '',
      linkedinUrl: m.linkedinUrl || '',
      displayOrder: m.displayOrder ?? 0,
      isLeadership: Boolean(m.isLeadership),
      isActive: m.isActive ?? true,
    });
    setModalOpen(true);
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append('image', file);
      fd.append('folder', 'members');
      const res = await apiService.uploadMedia(fd);
      setForm((prev) => ({ ...prev, imageUrl: res.data.url }));
      toast.success('Photo uploaded!');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, displayOrder: Number(form.displayOrder) || 0, departmentId: form.departmentId || null };
      if (editing) {
        await apiService.updateMember(editing.id, payload);
        toast.success('Member updated');
      } else {
        await apiService.createMember(payload);
        toast.success('Member added');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await apiService.deleteMember(deleteTarget.id);
      toast.success('Member removed');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <SEO title="Manage Team Members" />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Team Management</h1>
          <p className="text-sm text-slate-500">Manage executive committee members, roles, display order, and profile images.</p>
        </div>
        <Button onClick={openCreate}><Plus className="w-4 h-4" /> Add Member</Button>
      </div>

      {loading ? (
        <LoadingScreen label="Loading team roster..." />
      ) : members.length === 0 ? (
        <EmptyState icon={Users} title="No members yet" description="Add your first executive committee member." />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">Order</th>
                  <th className="px-5 py-3.5">Member</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Phone</th>
                  <th className="px-5 py-3.5">Flags</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {members.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{m.displayOrder}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-100 flex items-center justify-center shrink-0">
                          {m.imageUrl ? <img src={resolveAssetUrl(m.imageUrl)} alt="" className="w-full h-full object-cover object-top" /> : <User className="w-5 h-5 text-slate-400" />}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{m.name}</p>
                          <p className="text-xs text-slate-500">{m.qualification || m.department?.name || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5"><Badge color="sky">{m.role}</Badge></td>
                    <td className="px-5 py-3.5 text-slate-600">{m.phone || '—'}</td>
                    <td className="px-5 py-3.5 space-x-1">
                      {m.isLeadership && <Badge color="amber">Leader</Badge>}
                      {!m.isActive && <Badge color="slate">Hidden</Badge>}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button onClick={() => openEdit(m)} className="p-2 rounded-lg text-slate-500 hover:text-sky-600 hover:bg-sky-50"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => setDeleteTarget(m)} className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Member' : 'Add Team Member'} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Full Name *" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input label="Role / Designation *" required value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input label="Qualification" placeholder="e.g. B.A.LL.B" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} />
            <Select label="Department" value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}>
              <option value="">None</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </Select>
            <Input label="Display Order" type="number" min="0" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Profile Photo</label>
            <div className="flex gap-2">
              <Input placeholder="Image URL or upload" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
              <label className="inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer text-xs font-semibold">
                <Upload className="w-4 h-4" /> Upload
                <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
              </label>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input label="Facebook URL" value={form.facebookUrl} onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })} />
            <Input label="Twitter URL" value={form.twitterUrl} onChange={(e) => setForm({ ...form, twitterUrl: e.target.value })} />
            <Input label="LinkedIn URL" value={form.linkedinUrl} onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })} />
          </div>
          <div className="flex gap-6">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
              <input type="checkbox" checked={form.isLeadership} onChange={(e) => setForm({ ...form, isLeadership: e.target.checked })} />
              Show in Leadership
            </label>
            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
              Active (visible publicly)
            </label>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editing ? 'Save Changes' : 'Add Member'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Remove Member" message={`Remove "${deleteTarget?.name}" from the team directory?`} />
    </div>
  );
}
