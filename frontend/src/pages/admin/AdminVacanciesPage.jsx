import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Briefcase } from 'lucide-react';
import { apiService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatEmploymentType } from '../../utils/format';
import { SEO } from '../../components/common';
import { Badge, Button, Card, ConfirmDialog, EmptyState, Input, LoadingScreen, Modal, Select, Textarea } from '../../components/ui';

const EMPTY = {
  title: '',
  description: '',
  requirements: '',
  location: 'Kalikamai RM-02, Parsa',
  type: 'FULL_TIME',
  numOpenings: 1,
  deadline: '',
  isActive: true,
};

export default function AdminVacanciesPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiService.getVacancies({ limit: 50 });
      setItems(res.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModalOpen(true); };
  const openEdit = (v) => {
    setEditing(v);
    setForm({
      title: v.title || '',
      description: v.description || '',
      requirements: v.requirements || '',
      location: v.location || '',
      type: v.type || 'FULL_TIME',
      numOpenings: v.numOpenings || 1,
      deadline: v.deadline ? new Date(v.deadline).toISOString().slice(0, 10) : '',
      isActive: v.isActive ?? true,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, numOpenings: Number(form.numOpenings) || 1, deadline: form.deadline || null };
      if (editing) {
        await apiService.updateVacancy(editing.id, payload);
        toast.success('Vacancy updated');
      } else {
        await apiService.createVacancy(payload);
        toast.success('Vacancy published');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (v) => {
    try {
      await apiService.updateVacancy(v.id, { isActive: !v.isActive });
      toast.success(v.isActive ? 'Vacancy deactivated' : 'Vacancy activated');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    try {
      await apiService.deleteVacancy(deleteTarget.id);
      toast.success('Vacancy deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <SEO title="Manage Vacancies" />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Vacancies Management</h1>
          <p className="text-sm text-slate-500">Create, edit, activate, or close career openings.</p>
        </div>
        <Button onClick={openCreate}><Plus className="w-4 h-4" /> New Vacancy</Button>
      </div>

      {loading ? (
        <LoadingScreen label="Loading vacancies..." />
      ) : items.length === 0 ? (
        <EmptyState icon={Briefcase} title="No vacancies created" description="Post your first job opening to start receiving applications." />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">Position</th>
                  <th className="px-5 py-3.5">Type</th>
                  <th className="px-5 py-3.5">Openings</th>
                  <th className="px-5 py-3.5">Applicants</th>
                  <th className="px-5 py-3.5">Deadline</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{v.title}</p>
                      <p className="text-xs text-slate-500">{v.location}</p>
                    </td>
                    <td className="px-5 py-3.5"><Badge color="sky">{formatEmploymentType(v.type)}</Badge></td>
                    <td className="px-5 py-3.5 font-semibold">{v.numOpenings}</td>
                    <td className="px-5 py-3.5">{v._count?.applications ?? 0}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">{v.deadline ? formatDate(v.deadline) : 'Open'}</td>
                    <td className="px-5 py-3.5">
                      <button onClick={() => toggleActive(v)}>
                        <Badge color={v.isActive ? 'emerald' : 'slate'}>{v.isActive ? 'Active' : 'Closed'}</Badge>
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button onClick={() => openEdit(v)} className="p-2 rounded-lg text-slate-500 hover:text-sky-600 hover:bg-sky-50"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => setDeleteTarget(v)} className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Vacancy' : 'Create Vacancy'} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Position Title *" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select label="Employment Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="FULL_TIME">Full-Time</option>
              <option value="PART_TIME">Part-Time</option>
              <option value="CONTRACT">Contract</option>
              <option value="INTERNSHIP">Internship</option>
              <option value="VOLUNTEER">Volunteer</option>
            </Select>
            <Input label="Openings" type="number" min="1" value={form.numOpenings} onChange={(e) => setForm({ ...form, numOpenings: e.target.value })} />
            <Input label="Deadline" type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
          </div>
          <Input label="Location *" required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          <Textarea label="Description *" rows={4} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Textarea label="Requirements" rows={3} value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} />
          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
            Active & accepting applications
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editing ? 'Save Changes' : 'Publish Vacancy'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete Vacancy" message={`Delete "${deleteTarget?.title}" and all linked applications?`} />
    </div>
  );
}
