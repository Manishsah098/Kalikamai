import { useEffect, useState } from 'react';
import { Upload, Trash2, Image as ImageIcon, Copy } from 'lucide-react';
import { apiService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatFileSize, resolveAssetUrl } from '../../utils/format';
import { SEO } from '../../components/common';
import { Badge, Card, ConfirmDialog, EmptyState, LoadingScreen, Pagination } from '../../components/ui';

export default function AdminMediaPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiService.getMedia({ page, limit: 24 });
      setItems(res.data || []);
      setPagination(res.meta?.pagination || null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [page]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setProgress(0);
    try {
      const fd = new FormData();
      fd.append('image', file);
      fd.append('folder', 'gallery');
      fd.append('altText', file.name.replace(/\.[^.]+$/, ''));
      await apiService.uploadMedia(fd, (ev) => {
        if (ev.total) setProgress(Math.round((ev.loaded * 100) / ev.total));
      });
      toast.success('Image uploaded successfully!');
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
      setProgress(0);
      e.target.value = '';
    }
  };

  const copyUrl = async (url) => {
    await navigator.clipboard.writeText(url);
    toast.success('Image URL copied');
  };

  const handleDelete = async () => {
    try {
      await apiService.deleteMedia(deleteTarget.id);
      toast.success('Media deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <SEO title="Media Library" />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Media Library</h1>
          <p className="text-sm text-slate-500">Upload, preview, and manage images (Cloudinary in production, local fallback in dev).</p>
        </div>
        <label className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer shadow-sm transition">
          <Upload className="w-4 h-4" /> {uploading ? `Uploading ${progress}%` : 'Upload Image'}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" disabled={uploading} onChange={handleUpload} />
        </label>
      </div>

      {uploading && (
        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
          <div className="h-full bg-sky-500 transition-all" style={{ width: `${progress}%` }} />
        </div>
      )}

      {loading ? (
        <LoadingScreen label="Loading media library..." />
      ) : items.length === 0 ? (
        <EmptyState icon={ImageIcon} title="Media library is empty" description="Upload JPEG, PNG, WebP, or GIF images (up to 5 MB)." />
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-4">
            {items.map((m) => (
              <Card key={m.id} className="overflow-hidden group">
                <div className="h-36 bg-slate-100 overflow-hidden relative">
                  <img src={resolveAssetUrl(m.url)} alt={m.altText || m.originalName} className="w-full h-full object-cover" loading="lazy" />
                  <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                    <button onClick={() => copyUrl(m.url)} className="p-2 rounded-lg bg-white text-slate-800 hover:bg-sky-500 hover:text-white" title="Copy URL"><Copy className="w-4 h-4" /></button>
                    <button onClick={() => setDeleteTarget(m)} className="p-2 rounded-lg bg-white text-rose-600 hover:bg-rose-600 hover:text-white" title="Delete"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
                <div className="p-2.5">
                  <p className="text-xs font-semibold text-slate-800 truncate">{m.originalName}</p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-[10px] text-slate-400">{formatFileSize(m.sizeBytes)}</span>
                    <Badge color={m.provider === 'cloudinary' ? 'emerald' : 'slate'} className="text-[9px] px-1.5">{m.provider}</Badge>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete Media" message={`Delete "${deleteTarget?.originalName}" from storage?`} />
    </div>
  );
}
