import { useEffect, useState } from 'react';
import { ClipboardList, ExternalLink, Trash2 } from 'lucide-react';
import { apiService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/format';
import { SEO } from '../../components/common';
import { Badge, Card, ConfirmDialog, EmptyState, LoadingScreen, Select, STATUS_COLORS } from '../../components/ui';

const STATUSES = ['PENDING', 'REVIEWING', 'SHORTLISTED', 'INTERVIEWED', 'ACCEPTED', 'REJECTED'];

export default function AdminApplicationsPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiService.getApplications({ status: statusFilter || undefined, limit: 50 });
      setItems(res.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [statusFilter]);

  const updateStatus = async (id, status) => {
    try {
      await apiService.updateApplicationStatus(id, { status });
      toast.success(`Application moved to ${status}`);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    try {
      await apiService.deleteApplication(deleteTarget.id);
      toast.success('Application deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <SEO title="Job Applications" />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Job Applications</h1>
          <p className="text-sm text-slate-500">Review candidates and track hiring pipeline status.</p>
        </div>
        <Select className="sm:w-48" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </Select>
      </div>

      {loading ? (
        <LoadingScreen label="Loading applications..." />
      ) : items.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No applications found" description="Submitted job applications will appear here." />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">Applicant</th>
                  <th className="px-5 py-3.5">Position</th>
                  <th className="px-5 py-3.5">CV</th>
                  <th className="px-5 py-3.5">Submitted</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{a.fullName}</p>
                      <p className="text-xs text-slate-500">{a.email} • {a.phone}</p>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-700">{a.vacancy?.title}</td>
                    <td className="px-5 py-3.5">
                      {a.resumeUrl ? (
                        <a href={a.resumeUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sky-600 text-xs font-semibold hover:underline">
                          View <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">{formatDate(a.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <Badge color={STATUS_COLORS[a.status] || 'slate'}>{a.status}</Badge>
                        <select
                          value={a.status}
                          onChange={(e) => updateStatus(a.id, e.target.value)}
                          className="text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white"
                        >
                          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button onClick={() => setDeleteTarget(a)} className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <ConfirmDialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete Application" message={`Delete application from ${deleteTarget?.fullName}?`} />
    </div>
  );
}
