import { useEffect } from 'react';
import { useLocation, Navigate } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { useAuth } from '../../context/AuthContext';
import { LoadingScreen } from '../ui';
import { ORG_INFO } from '../../utils/constants';

export function SEO({ title, description }) {
  useEffect(() => {
    const fullTitle = title ? `${title} | ${ORG_INFO.name}` : `${ORG_INFO.nepaliName} | ${ORG_INFO.name}`;
    document.title = fullTitle;
    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'description';
        document.head.appendChild(meta);
      }
      meta.content = description;
    }
  }, [title, description]);
  return null;
}

export function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname, hash]);
  return null;
}

export function ProtectedRoute({ children, permission }) {
  const { isAuthenticated, loading, hasPermission } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <LoadingScreen label="Verifying secure session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (permission && !hasPermission(permission)) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center p-8 text-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Access Restricted</h2>
          <p className="text-slate-500 mt-2">You do not have permission to view this administrative module.</p>
        </div>
      </div>
    );
  }

  return children;
}

export function SafeHtml({ html, className = '' }) {
  const clean = DOMPurify.sanitize(html || '', {
    USE_PROFILES: { html: true },
  });
  return <div className={`rich-content ${className}`} dangerouslySetInnerHTML={{ __html: clean }} />;
}

export function PageHeader({ title, nepali, subtitle, badge }) {
  return (
    <header className="relative bg-gradient-to-br from-slate-900 via-[#1e3a5f] to-sky-600 pt-32 pb-20 md:pt-36 md:pb-24 overflow-hidden page-header-wave">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(252,163,17,0.18),transparent_50%)]" />
      <div className="container-app relative z-10">
        {badge && (
          <span className="inline-block px-3.5 py-1 rounded-full bg-white/15 text-amber-300 text-xs font-bold uppercase tracking-widest mb-4 backdrop-blur-sm">
            {badge}
          </span>
        )}
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white leading-tight font-heading">
          {title}
          {nepali && (
            <span className="block text-xl sm:text-2xl font-semibold text-sky-200 mt-2">{nepali}</span>
          )}
        </h1>
        {subtitle && (
          <p className="mt-4 max-w-2xl text-base sm:text-lg text-slate-200/90 leading-relaxed">{subtitle}</p>
        )}
      </div>
    </header>
  );
}
