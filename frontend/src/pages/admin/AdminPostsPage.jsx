import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search, FileText, Upload } from 'lucide-react';
import { apiService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate, resolveAssetUrl } from '../../utils/format';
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
  Pagination,
  Select,
  STATUS_COLORS,
  Textarea,
} from '../../components/ui';

const EMPTY_FORM = {
  title: '',
  subtitle: '',
  content: '',
  type: 'NEWS',
  status: 'PUBLISHED',
  imageUrl: '',
  location: '',
  eventDate: '',
  isFeatured: false,
};

export default function AdminPostsPage() {
  const toast = useToast();
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiService.getPosts({
        page,
        limit: 12,
        search: search || undefined,
        type: typeFilter || undefined,
        status: statusFilter || undefined,
      });
      setPosts(res.data || []);
      setPagination(res.meta?.pagination || null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [page, typeFilter, statusFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (post) => {
    setEditing(post);
    setForm({
      title: post.title || '',
      subtitle: post.subtitle || '',
      content: post.content || '',
      type: post.type || 'NEWS',
      status: post.status || 'PUBLISHED',
      imageUrl: post.imageUrl || '',
      location: post.location || '',
      eventDate: post.eventDate || '',
      isFeatured: Boolean(post.isFeatured),
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      fd.append('folder', 'posts');
      const res = await apiService.uploadMedia(fd);
      setForm((prev) => ({ ...prev, imageUrl: res.data.url }));
      toast.success('Image uploaded!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await apiService.updatePost(editing.id, form);
        toast.success('Post updated successfully');
      } else {
        await apiService.createPost(form);
        toast.success('Post created successfully');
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
    if (!deleteTarget) return;
    try {
      await apiService.deletePost(deleteTarget.id);
      toast.success('Post deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const togglePublish = async (post) => {
    const next = post.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    try {
      await apiService.updatePostStatus(post.id, next);
      toast.success(`Post marked as ${next}`);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <SEO title="Manage Posts & News" />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Content & Posts Management</h1>
          <p className="text-sm text-slate-500">Create, edit, publish, draft, or archive news, projects, impact stories, and work pillars.</p>
        </div>
        <Button onClick={openCreate}><Plus className="w-4 h-4" /> New Post</Button>
      </div>

      <Card className="p-4 flex flex-col sm:flex-row gap-3">
        <form onSubmit={(e) => { e.preventDefault(); setPage(1); load(); }} className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input placeholder="Search posts..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
        </form>
        <Select className="sm:w-44" value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}>
          <option value="">All Types</option>
          <option value="NEWS">News</option>
          <option value="PROJECT">Project</option>
          <option value="IMPACT">Impact</option>
          <option value="WORK">Work</option>
        </Select>
        <Select className="sm:w-44" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All Statuses</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Draft</option>
          <option value="ARCHIVED">Archived</option>
        </Select>
      </Card>

      {loading ? (
        <LoadingScreen label="Loading posts..." />
      ) : posts.length === 0 ? (
        <EmptyState icon={FileText} title="No posts found" description="Click 'New Post' to publish your first article or story." />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">Post</th>
                  <th className="px-5 py-3.5">Type</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {posts.map((post) => (
                  <tr key={post.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {post.imageUrl ? (
                          <img src={resolveAssetUrl(post.imageUrl)} alt="" className="w-12 h-10 rounded-lg object-cover bg-slate-100 shrink-0" />
                        ) : (
                          <div className="w-12 h-10 rounded-lg bg-slate-100 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 truncate max-w-xs">{post.title}</p>
                          <p className="text-xs text-slate-500 truncate max-w-xs">{post.subtitle || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5"><Badge color={STATUS_COLORS[post.type] || 'sky'}>{post.type}</Badge></td>
                    <td className="px-5 py-3.5">
                      <button onClick={() => togglePublish(post)} title="Click to toggle Published/Draft">
                        <Badge color={STATUS_COLORS[post.status] || 'slate'}>{post.status}</Badge>
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500 whitespace-nowrap">{post.eventDate || formatDate(post.createdAt)}</td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button onClick={() => openEdit(post)} className="p-2 rounded-lg text-slate-500 hover:text-sky-600 hover:bg-sky-50" aria-label="Edit post"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => setDeleteTarget(post)} className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50" aria-label="Delete post"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 pb-4"><Pagination pagination={pagination} onPageChange={setPage} /></div>
        </Card>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Post' : 'Create New Post'} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Title *" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Input label="Subtitle" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select label="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="NEWS">News</option>
              <option value="PROJECT">Project</option>
              <option value="IMPACT">Impact</option>
              <option value="WORK">Work</option>
            </Select>
            <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
              <option value="ARCHIVED">Archived</option>
            </Select>
            <Input label="Event Date" placeholder="e.g. May 2026" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Location" placeholder="Kalikamai RM-02, Parsa" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Cover Image</label>
              <div className="flex gap-2">
                <Input placeholder="Image URL or upload" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
                <label className="inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer shrink-0">
                  <Upload className="w-4 h-4" /> {uploading ? '...' : 'Upload'}
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>
              </div>
            </div>
          </div>
          <Textarea label="Content (HTML or text) *" rows={7} required value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
            <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} className="rounded" />
            Feature this post prominently
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editing ? 'Save Changes' : 'Create Post'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Post"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title}"?`}
      />
    </div>
  );
}
