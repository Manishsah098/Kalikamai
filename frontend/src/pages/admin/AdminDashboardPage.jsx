import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  FolderKanban,
  Users,
  Briefcase,
  HeartHandshake,
  Mail,
  Activity,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { apiService } from '../../services/api';
import { formatDate } from '../../utils/format';
import { SEO } from '../../components/common';
import { Badge, Card, ErrorState, LoadingScreen, STATUS_COLORS } from '../../components/ui';

const PIE_COLORS = ['#0EA5E9', '#10B981', '#FCA311', '#E11D48', '#8B5CF6', '#64748B'];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, actRes] = await Promise.all([
        apiService.getDashboardStats(),
        apiService.getRecentActivity(),
      ]);
      setStats(statsRes.data);
      setActivity(actRes.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <LoadingScreen label="Loading dashboard analytics..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const t = stats?.totals || {};
  const kpis = [
    { label: 'Published Posts', value: t.publishedPosts ?? 0, sub: `${t.draftPosts ?? 0} drafts`, icon: FileText, color: 'bg-sky-50 text-sky-600', to: '/admin/posts' },
    { label: 'Projects', value: t.totalProjects ?? 0, sub: `${t.ongoingProjects ?? 0} ongoing`, icon: FolderKanban, color: 'bg-emerald-50 text-emerald-600', to: '/admin/projects' },
    { label: 'Team Members', value: t.totalMembers ?? 0, sub: 'Active roster', icon: Users, color: 'bg-violet-50 text-violet-600', to: '/admin/members' },
    { label: 'Active Vacancies', value: t.activeVacancies ?? 0, sub: `${t.totalApplications ?? 0} applications`, icon: Briefcase, color: 'bg-amber-50 text-amber-600', to: '/admin/vacancies' },
    { label: 'Volunteers', value: t.totalVolunteers ?? 0, sub: `${t.pendingVolunteers ?? 0} pending`, icon: HeartHandshake, color: 'bg-rose-50 text-rose-600', to: '/admin/volunteers' },
    { label: 'Contact Inquiries', value: t.totalContacts ?? 0, sub: `${t.unreadContacts ?? 0} unread`, icon: Mail, color: 'bg-slate-100 text-slate-700', to: '/admin/contacts' },
  ];

  return (
    <div className="space-y-8">
      <SEO title="Admin Dashboard" />

      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Dashboard Overview</h1>
        <p className="text-sm text-slate-500 mt-1">Real-time organizational statistics, content performance, and latest submissions.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {kpis.map(({ label, value, sub, icon: Icon, color, to }) => (
          <Link key={label} to={to}>
            <Card hover className="p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p>
                <p className="text-3xl font-extrabold text-slate-900 mt-1 font-heading">{value}</p>
                <p className="text-xs font-medium text-slate-500 mt-1">{sub}</p>
              </div>
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${color}`}>
                <Icon className="w-6 h-6" />
              </div>
            </Card>
          </Link>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Content Distribution by Type</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.charts?.postsByType || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#0EA5E9" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Volunteers by Status</h2>
          <div className="h-64">
            {(stats?.charts?.volunteersByStatus || []).length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">No volunteer data yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.charts.volunteersByStatus}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={85}
                    label={({ name, count }) => `${name} (${count})`}
                  >
                    {stats.charts.volunteersByStatus.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>

      {/* Latest Submissions & Audit Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">Latest Volunteer Sign-ups</h2>
            <Link to="/admin/volunteers" className="text-xs font-bold text-sky-600 inline-flex items-center gap-1 hover:underline">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {(activity?.latestVolunteers || []).length === 0 ? (
              <p className="text-sm text-slate-400 py-6 text-center">No volunteer applications yet.</p>
            ) : (
              activity.latestVolunteers.map((v) => (
                <div key={v.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate">{v.name}</p>
                    <p className="text-xs text-slate-500 truncate">{v.email} • {formatDate(v.createdAt)}</p>
                  </div>
                  <Badge color={STATUS_COLORS[v.status] || 'slate'}>{v.status}</Badge>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900 inline-flex items-center gap-2">
              <Activity className="w-4 h-4 text-sky-500" /> Recent Audit Activity
            </h2>
          </div>
          <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto pr-1">
            {(activity?.auditLogs || []).length === 0 ? (
              <p className="text-sm text-slate-400 py-6 text-center">No administrative activity recorded yet.</p>
            ) : (
              activity.auditLogs.map((log) => (
                <div key={log.id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                  <div>
                    <p className="font-semibold text-slate-800">{log.action.replace(/_/g, ' ')}</p>
                    <p className="text-slate-500">
                      {log.user?.fullName || 'System'} • {log.entity}
                    </p>
                  </div>
                  <span className="text-slate-400 whitespace-nowrap">{formatDate(log.createdAt)}</span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
