import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import { ProtectedRoute, ScrollToTop } from './components/common';
import { LoadingScreen } from './components/ui';

// Public Pages (code-split for performance)
const HomePage = lazy(() => import('./pages/public/HomePage'));
const AboutPage = lazy(() => import('./pages/public/AboutPage'));
const MissionVisionPage = lazy(() => import('./pages/public/MissionVisionPage'));
const WorkPage = lazy(() => import('./pages/public/WorkPage'));
const ProjectsPage = lazy(() => import('./pages/public/ProjectsPage'));
const ImpactPage = lazy(() => import('./pages/public/ImpactPage'));
const NewsPage = lazy(() => import('./pages/public/NewsPage'));
const NewsDetailPage = lazy(() => import('./pages/public/NewsDetailPage'));
const MembersPage = lazy(() => import('./pages/public/MembersPage'));
const LeadershipPage = lazy(() => import('./pages/public/LeadershipPage'));
const VacanciesPage = lazy(() => import('./pages/public/VacanciesPage'));
const VolunteerPage = lazy(() => import('./pages/public/VolunteerPage'));
const ContactPage = lazy(() => import('./pages/public/ContactPage'));
const DonatePage = lazy(() => import('./pages/public/DonatePage'));
const DeveloperPage = lazy(() => import('./pages/public/DeveloperPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/public/PrivacyPolicyPage'));
const TermsPage = lazy(() => import('./pages/public/TermsPage'));
const NotFoundPage = lazy(() => import('./pages/public/NotFoundPage'));

// Admin Pages
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminForgotPasswordPage = lazy(() => import('./pages/admin/AdminForgotPasswordPage'));
const AdminResetPasswordPage = lazy(() => import('./pages/admin/AdminResetPasswordPage'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminPostsPage = lazy(() => import('./pages/admin/AdminPostsPage'));
const AdminProjectsPage = lazy(() => import('./pages/admin/AdminProjectsPage'));
const AdminMembersPage = lazy(() => import('./pages/admin/AdminMembersPage'));
const AdminVacanciesPage = lazy(() => import('./pages/admin/AdminVacanciesPage'));
const AdminApplicationsPage = lazy(() => import('./pages/admin/AdminApplicationsPage'));
const AdminVolunteersPage = lazy(() => import('./pages/admin/AdminVolunteersPage'));
const AdminContactsPage = lazy(() => import('./pages/admin/AdminContactsPage'));
const AdminMediaPage = lazy(() => import('./pages/admin/AdminMediaPage'));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage'));

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><LoadingScreen label="Loading page..." /></div>}>
        <Routes>
          {/* Public Website */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/mission-vision" element={<MissionVisionPage />} />
            <Route path="/work" element={<WorkPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/impact" element={<ImpactPage />} />
            <Route path="/news" element={<NewsPage />} />
            <Route path="/news/:id" element={<NewsDetailPage />} />
            <Route path="/members" element={<MembersPage />} />
            <Route path="/leadership" element={<LeadershipPage />} />
            <Route path="/vacancies" element={<VacanciesPage />} />
            <Route path="/volunteer" element={<VolunteerPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/donate" element={<DonatePage />} />
            <Route path="/developer" element={<DeveloperPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Admin Auth */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin/forgot-password" element={<AdminForgotPasswordPage />} />
          <Route path="/admin/reset-password" element={<AdminResetPasswordPage />} />

          {/* Protected Admin Dashboard */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="posts" element={<ProtectedRoute permission="posts:read"><AdminPostsPage /></ProtectedRoute>} />
            <Route path="projects" element={<ProtectedRoute permission="projects:read"><AdminProjectsPage /></ProtectedRoute>} />
            <Route path="members" element={<ProtectedRoute permission="members:read"><AdminMembersPage /></ProtectedRoute>} />
            <Route path="vacancies" element={<ProtectedRoute permission="vacancies:read"><AdminVacanciesPage /></ProtectedRoute>} />
            <Route path="applications" element={<ProtectedRoute permission="applications:read"><AdminApplicationsPage /></ProtectedRoute>} />
            <Route path="volunteers" element={<ProtectedRoute permission="volunteers:read"><AdminVolunteersPage /></ProtectedRoute>} />
            <Route path="contacts" element={<ProtectedRoute permission="contacts:read"><AdminContactsPage /></ProtectedRoute>} />
            <Route path="media" element={<ProtectedRoute permission="media:read"><AdminMediaPage /></ProtectedRoute>} />
            <Route path="users" element={<ProtectedRoute permission="users:read"><AdminUsersPage /></ProtectedRoute>} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
