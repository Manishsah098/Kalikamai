import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  FolderKanban,
  Users,
  Briefcase,
  ClipboardList,
  HeartHandshake,
  Mail,
  Image as ImageIcon,
  Shield,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ORG_INFO } from '../utils/constants';
import { Badge } from '../components/ui';

const MENU_ITEMS = [
  { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard, perm: 'dashboard:view' },
  { to: '/admin/posts', label: 'Posts & News', icon: FileText, perm: 'posts:read' },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban, perm: 'projects:read' },
  { to: '/admin/members', label: 'Team Members', icon: Users, perm: 'members:read' },
  { to: '/admin/vacancies', label: 'Vacancies', icon: Briefcase, perm: 'vacancies:read' },
  { to: '/admin/applications', label: 'Job Applications', icon: ClipboardList, perm: 'applications:read' },
  { to: '/admin/volunteers', label: 'Volunteers', icon: HeartHandshake, perm: 'volunteers:read' },
  { to: '/admin/contacts', label: 'Inquiries', icon: Mail, perm: 'contacts:read' },
  { to: '/admin/media', label: 'Media Library', icon: ImageIcon, perm: 'media:read' },
  { to: '/admin/users', label: 'Users & Audit', icon: Shield, perm: 'users:read' },
  { to: '/admin/settings', label: 'Account Settings', icon: Settings },
];

export default function AdminLayout() {
  const { user, logout, hasPermission } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const visibleItems = MENU_ITEMS.filter((item) => !item.perm || hasPermission(item.perm));

  const handleLogout = async () => {
    await logout();
    toast.info('You have been logged out.');
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-slate-900 text-slate-300 flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5 border-b border-slate-800">
          <Link to="/admin/dashboard" className="flex items-center gap-3">
            <img src={ORG_INFO.logo} alt={ORG_INFO.name} className="w-9 h-9 rounded-full object-cover bg-white" />
            <div className="leading-tight">
              <p className="text-sm font-bold text-white font-heading">KYS Admin</p>
              <p className="text-[11px] text-sky-400">Control Suite</p>
            </div>
          </Link>
          <button
            className="lg:hidden text-slate-400 hover:text-white"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {visibleItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-sky-500 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-slate-800 space-y-2">
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <ExternalLink className="w-4 h-4" /> View Public Website
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-400 hover:bg-rose-500/15 hover:text-rose-300 transition"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="hidden sm:block text-sm text-slate-500">
            <span className="font-semibold text-slate-800">{ORG_INFO.name}</span> — Management Portal
          </div>
          <div className="flex items-center gap-3 ml-auto">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-slate-800 leading-tight">{user?.fullName}</p>
              <p className="text-xs text-slate-500">{user?.email}</p>
            </div>
            <Badge color="sky">{user?.role?.label || user?.role?.name || 'Admin'}</Badge>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
