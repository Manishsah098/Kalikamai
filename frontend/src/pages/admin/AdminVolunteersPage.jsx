import { useEffect, useState } from 'react';
import { Download, Eye, HeartHandshake, Search, Trash2 } from 'lucide-react';
import { apiService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/format';
import { SEO } from '../../components/common';
import { Badge, Button, Card, ConfirmDialog, EmptyState, Input, LoadingScreen, Modal, Pagination, Select, STATUS_COLORS } from '../../components/ui';

const STATUSES = ['PENDING', 'CONTACTED', 'APPROVED', 'ACTIVE', 'INACTIVE', 'REJECTED'];

export default function AdminVolunteersPage() {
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
      const res = await apiService.getVolunteers({ page, limit: 15, search: search || undefined, status: statusFilter || undefined });
      setItems(res.data || []);
      setPagination(res.meta?.pagination || null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [page, statusFilter]);

  const updateStatus = async (id, status) => {
    try {
      await apiService.updateVolunteerStatus(id, { status });
      toast.success(`Volunteer marked as ${status}`);
      load();
      if (viewing?.id === id) setViewing((v) => ({ ...v, status }));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleExport = async () => {
    try {
      const blob = await apiService.exportVolunteersCsv({ status: statusFilter || undefined, search: search || undefined });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'kalikamai-volunteers.csv';
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Volunteer list exported as CSV');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    try {
      await apiService.deleteVolunteer(deleteTarget.id);
      toast.success('Volunteer deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <SEO title="Manage Volunteers" />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Volunteer Management</h1>
          <p className="text-sm text-slate-500">Review volunteer registrations, update statuses, and export CSV reports.</p>
        </div>
        <Button variant="outline" onClick={handleExport}><Download className="w-4 h-4" /> Export CSV</Button>
      </div>

      <Card className="p-4 flex flex-col sm:flex-row gap-3">
        <form onSubmit={(e) => { e.preventDefault(); setPage(1); load(); }} className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input placeholder="Search by name, email, phone, or skills..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
        </form>
        <Select className="sm:w-44" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </Select>
      </Card>

      {loading ? (
        <LoadingScreen label="Loading volunteers..." />
      ) : items.length === 0 ? (
        <EmptyState icon={HeartHandshake} title="No volunteer applications" description="Public volunteer sign-ups will appear here." />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">Volunteer</th>
                  <th className="px-5 py-3.5">Phone</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Submitted</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{v.name}</p>
                      <p className="text-xs text-slate-500">{v.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{v.phone}</td>
                    <td className="px-5 py-3.5">
                      <select
                        value={v.status}
                        onChange={(e) => updateStatus(v.id, e.target.value)}
                        className="text-xs font-semibold rounded-lg border border-slate-200 px-2 py-1 bg-white"
                      >
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">{formatDate(v.createdAt)}</td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button onClick={() => setViewing(v)} className="p-2 rounded-lg text-slate-500 hover:text-sky-600 hover:bg-sky-50"><Eye className="w-4 h-4" /></button>
                      <button onClick={() => setDeleteTarget(v)} className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 pb-4"><Pagination pagination={pagination} onPageChange={setPage} /></div>
        </Card>
      )}

      <Modal open={Boolean(viewing)} onClose={() => setViewing(null)} title={viewing?.name} subtitle={viewing?.email}>
        {viewing && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-2"><Badge color={STATUS_COLORS[viewing.status] || 'slate'}>{viewing.status}</Badge><span className="text-slate-400 text-xs">Applied {formatDate(viewing.createdAt)}</span></div>
            <p><strong className="text-slate-800">Phone:</strong> {viewing.phone}</p>
            {viewing.address && <p><strong className="text-slate-800">Address:</strong> {viewing.address}</p>}
            {viewing.skills && <p><strong className="text-slate-800">Skills:</strong> {viewing.skills}</p>}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <p className="font-bold text-slate-800 mb-1">Motivation / Reason:</p>
              <p className="text-slate-600 whitespace-pre-line">{viewing.reason}</p>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete Volunteer" message={`Remove volunteer record for "${deleteTarget?.name}"?`} />
    </div>
  );
}
