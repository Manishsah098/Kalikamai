import { useEffect, useState } from 'react';
import { Eye, Mail, Search, Trash2, CheckCheck } from 'lucide-react';
import { apiService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/format';
import { SEO } from '../../components/common';
import { Badge, Card, ConfirmDialog, EmptyState, Input, LoadingScreen, Modal, Pagination, Select, STATUS_COLORS } from '../../components/ui';

const STATUSES = ['NEW', 'READ', 'REPLIED', 'RESOLVED', 'ARCHIVED'];

export default function AdminContactsPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [viewing, setViewing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiService.getContacts({ page, limit: 15, search: search || undefined, status: statusFilter || undefined });
      setItems(res.data || []);
      setPagination(res.meta?.pagination || null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [page, statusFilter]);

  const openMessage = async (c) => {
    setViewing(c);
    if (!c.isRead) {
      try {
        await apiService.updateContactStatus(c.id, { isRead: true, status: c.status === 'NEW' ? 'READ' : c.status });
        load();
      } catch {
        // silent
      }
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await apiService.updateContactStatus(id, { status, isRead: true });
      toast.success(`Inquiry marked as ${status}`);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    try {
      await apiService.deleteContact(deleteTarget.id);
      toast.success('Inquiry deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <SEO title="Contact Inquiries" />
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Contact Inquiries</h1>
        <p className="text-sm text-slate-500">Read incoming messages, mark inquiries as read, and track responses.</p>
      </div>

      <Card className="p-4 flex flex-col sm:flex-row gap-3">
        <form onSubmit={(e) => { e.preventDefault(); setPage(1); load(); }} className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input placeholder="Search sender, email, or message..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
        </form>
        <Select className="sm:w-44" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </Select>
      </Card>

      {loading ? (
        <LoadingScreen label="Loading inquiries..." />
      ) : items.length === 0 ? (
        <EmptyState icon={Mail} title="No contact inquiries" description="Messages submitted through the contact page appear here." />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">Sender</th>
                  <th className="px-5 py-3.5">Message</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Received</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((c) => (
                  <tr key={c.id} className={`hover:bg-slate-50/70 ${!c.isRead ? 'bg-sky-50/40' : ''}`}>
                    <td className="px-5 py-3.5">
                      <p className={`text-slate-900 ${!c.isRead ? 'font-bold' : 'font-semibold'}`}>{c.name}</p>
                      <p className="text-xs text-slate-500">{c.email}</p>
                    </td>
                    <td className="px-5 py-3.5 max-w-sm">
                      <p className="truncate text-slate-700">{c.subject ? `${c.subject}: ` : ''}{c.message}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={c.status}
                        onChange={(e) => updateStatus(c.id, e.target.value)}
                        className="text-xs font-semibold rounded-lg border border-slate-200 px-2 py-1 bg-white"
                      >
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500 whitespace-nowrap">{formatDate(c.createdAt)}</td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button onClick={() => openMessage(c)} className="p-2 rounded-lg text-slate-500 hover:text-sky-600 hover:bg-sky-50" title="Read message"><Eye className="w-4 h-4" /></button>
                      {!c.isRead && (
                        <button onClick={() => updateStatus(c.id, 'READ')} className="p-2 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50" title="Mark read"><CheckCheck className="w-4 h-4" /></button>
                      )}
                      <button onClick={() => setDeleteTarget(c)} className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 pb-4"><Pagination pagination={pagination} onPageChange={setPage} /></div>
        </Card>
      )}

      <Modal open={Boolean(viewing)} onClose={() => setViewing(null)} title={viewing?.subject || `Message from ${viewing?.name}`} subtitle={viewing?.email}>
        {viewing && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-2"><Badge color={STATUS_COLORS[viewing.status] || 'slate'}>{viewing.status}</Badge><span className="text-xs text-slate-400">{formatDate(viewing.createdAt)}</span></div>
            {viewing.phone && <p><strong className="text-slate-800">Phone:</strong> {viewing.phone}</p>}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 whitespace-pre-line text-slate-700 leading-relaxed">
              {viewing.message}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete Inquiry" message={`Delete message from "${deleteTarget?.name}"?`} />
    </div>
  );
}
