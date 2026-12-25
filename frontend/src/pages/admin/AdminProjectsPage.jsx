import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, FolderKanban, Upload } from 'lucide-react';
import { apiService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { resolveAssetUrl } from '../../utils/format';
import { SEO } from '../../components/common';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Input,
  LoadingScreen,
  Modal,
  Select,
  STATUS_COLORS,
  Textarea,
} from '../../components/ui';

const EMPTY = {
  title: '',
  summary: '',
  description: '',
  location: '',
  beneficiaries: '',
  imageUrl: '',
  projectStatus: 'ONGOING',
  status: 'PUBLISHED',
  isFeatured: false,
};

export default function AdminProjectsPage() {
  const toast = useToast();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiService.getProjects({ limit: 50 });
      setProjects(res.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModalOpen(true); };
  const openEdit = (p) => {
    setEditing(p);
    setForm({
      title: p.title || '',
      summary: p.summary || '',
      description: p.description || '',
      location: p.location || '',
      beneficiaries: p.beneficiaries ?? '',
      imageUrl: p.imageUrl || '',
      projectStatus: p.projectStatus || 'ONGOING',
      status: p.status || 'PUBLISHED',
      isFeatured: Boolean(p.isFeatured),
    });
    setModalOpen(true);
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append('image', file);
      fd.append('folder', 'projects');
      const res = await apiService.uploadMedia(fd);
      setForm((prev) => ({ ...prev, imageUrl: res.data.url }));
      toast.success('Image uploaded');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      beneficiaries: form.beneficiaries === '' ? null : Number(form.beneficiaries),
    };
    try {
      if (editing) {
        await apiService.updateProject(editing.id, payload);
        toast.success('Project updated');
      } else {
        await apiService.createProject(payload);
        toast.success('Project created');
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
      await apiService.deleteProject(deleteTarget.id);
      toast.success('Project deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <SEO title="Manage Projects" />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Projects Management</h1>
          <p className="text-sm text-slate-500">Track ongoing, planned, and completed NGO initiatives.</p>
        </div>
        <Button onClick={openCreate}><Plus className="w-4 h-4" /> New Project</Button>
      </div>

      {loading ? (
        <LoadingScreen label="Loading projects..." />
      ) : projects.length === 0 ? (
        <EmptyState icon={FolderKanban} title="No projects yet" description="Add your first community project." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((p) => (
            <Card key={p.id} className="overflow-hidden flex flex-col">
              {p.imageUrl && <img src={resolveAssetUrl(p.imageUrl)} alt={p.title} className="h-40 w-full object-cover" />}
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <Badge color={STATUS_COLORS[p.projectStatus] || 'sky'}>{p.projectStatus}</Badge>
                  <Badge color={STATUS_COLORS[p.status] || 'slate'}>{p.status}</Badge>
                </div>
                <h3 className="font-bold text-slate-900 text-lg">{p.title}</h3>
                <p className="text-xs text-slate-500 mt-1">{p.location || 'Parsa, Nepal'}</p>
                <p className="text-sm text-slate-600 line-clamp-2 mt-2 flex-1">{p.summary}</p>
                <div className="flex justify-end gap-1 mt-4 pt-3 border-t border-slate-100">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(p)}><Pencil className="w-4 h-4" /> Edit</Button>
                  <Button variant="ghost" size="sm" className="text-rose-600" onClick={() => setDeleteTarget(p)}><Trash2 className="w-4 h-4" /></Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Project' : 'New Project'} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Project Title *" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Input label="Short Summary" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select label="Project Status" value={form.projectStatus} onChange={(e) => setForm({ ...form, projectStatus: e.target.value })}>
              <option value="PLANNED">Planned</option>
              <option value="ONGOING">Ongoing</option>
              <option value="COMPLETED">Completed</option>
              <option value="ON_HOLD">On Hold</option>
            </Select>
            <Select label="Visibility" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
              <option value="ARCHIVED">Archived</option>
            </Select>
            <Input label="Beneficiaries" type="number" min="0" value={form.beneficiaries} onChange={(e) => setForm({ ...form, beneficiaries: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Image</label>
              <div className="flex gap-2">
                <Input placeholder="Image URL" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
                <label className="inline-flex items-center px-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer text-xs font-semibold">
                  <Upload className="w-4 h-4" />
                  <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
                </label>
              </div>
            </div>
          </div>
          <Textarea label="Full Description *" rows={5} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editing ? 'Save Changes' : 'Create Project'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete Project" message={`Delete "${deleteTarget?.title}" permanently?`} />
    </div>
  );
}
