import { forwardRef } from 'react';
import { Loader2, X, Inbox, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export const Button = forwardRef(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled = false,
      className = '',
      type = 'button',
      ...props
    },
    ref
  ) => {
    const variants = {
      primary: 'bg-sky-500 hover:bg-sky-600 text-white shadow-sm hover:shadow-glow focus:ring-sky-400',
      secondary: 'bg-amber-400 hover:bg-amber-500 text-slate-900 shadow-sm focus:ring-amber-300',
      dark: 'bg-slate-900 hover:bg-slate-800 text-white shadow-sm focus:ring-slate-400',
      outline: 'border-2 border-sky-500 text-sky-600 hover:bg-sky-500 hover:text-white focus:ring-sky-400',
      'outline-light': 'border border-white/50 text-white hover:bg-white/15 focus:ring-white/40',
      ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus:ring-slate-300',
      danger: 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm focus:ring-rose-400',
    };
    const sizes = {
      sm: 'px-3.5 py-1.5 text-xs gap-1.5',
      md: 'px-5 py-2.5 text-sm gap-2',
      lg: 'px-7 py-3.5 text-base gap-2',
    };
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={`inline-flex items-center justify-center rounded-xl font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-60 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
        {...props}
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';

export const Badge = ({ children, color = 'sky', className = '' }) => {
  const colors = {
    sky: 'bg-sky-100 text-sky-800',
    amber: 'bg-amber-100 text-amber-800',
    emerald: 'bg-emerald-100 text-emerald-800',
    rose: 'bg-rose-100 text-rose-800',
    violet: 'bg-violet-100 text-violet-800',
    slate: 'bg-slate-100 text-slate-700',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wide ${colors[color] || colors.sky} ${className}`}>
      {children}
    </span>
  );
};

export const STATUS_COLORS = {
  PUBLISHED: 'emerald',
  DRAFT: 'amber',
  ARCHIVED: 'slate',
  ONGOING: 'sky',
  COMPLETED: 'emerald',
  PLANNED: 'violet',
  ON_HOLD: 'amber',
  PENDING: 'amber',
  REVIEWING: 'sky',
  SHORTLISTED: 'violet',
  INTERVIEWED: 'sky',
  ACCEPTED: 'emerald',
  APPROVED: 'emerald',
  ACTIVE: 'emerald',
  INACTIVE: 'slate',
  REJECTED: 'rose',
  CONTACTED: 'sky',
  NEW: 'rose',
  READ: 'sky',
  REPLIED: 'violet',
  RESOLVED: 'emerald',
  NEWS: 'sky',
  PROJECT: 'emerald',
  IMPACT: 'amber',
  WORK: 'violet',
};

export const Card = ({ children, className = '', hover = false, ...props }) => (
  <div
    className={`bg-white rounded-2xl border border-slate-100 shadow-card ${
      hover ? 'transition-all duration-300 hover:-translate-y-1 hover:shadow-soft hover:border-sky-100' : ''
    } ${className}`}
    {...props}
  >
    {children}
  </div>
);

export const Input = forwardRef(({ label, error, className = '', id, ...props }, ref) => (
  <div className="w-full">
    {label && (
      <label htmlFor={id} className="block text-sm font-semibold text-slate-700 mb-1.5">
        {label}
      </label>
    )}
    <input
      ref={ref}
      id={id}
      className={`w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 ${
        error ? 'border-rose-400 focus:ring-rose-300' : 'border-slate-200'
      } ${className}`}
      {...props}
    />
    {error && <p className="mt-1 text-xs text-rose-600 font-medium">{error}</p>}
  </div>
));
Input.displayName = 'Input';

export const Textarea = forwardRef(({ label, error, className = '', id, rows = 4, ...props }, ref) => (
  <div className="w-full">
    {label && (
      <label htmlFor={id} className="block text-sm font-semibold text-slate-700 mb-1.5">
        {label}
      </label>
    )}
    <textarea
      ref={ref}
      id={id}
      rows={rows}
      className={`w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 ${
        error ? 'border-rose-400 focus:ring-rose-300' : 'border-slate-200'
      } ${className}`}
      {...props}
    />
    {error && <p className="mt-1 text-xs text-rose-600 font-medium">{error}</p>}
  </div>
));
Textarea.displayName = 'Textarea';

export const Select = forwardRef(({ label, error, children, className = '', id, ...props }, ref) => (
  <div className="w-full">
    {label && (
      <label htmlFor={id} className="block text-sm font-semibold text-slate-700 mb-1.5">
        {label}
      </label>
    )}
    <select
      ref={ref}
      id={id}
      className={`w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-slate-900 transition focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 ${
        error ? 'border-rose-400 focus:ring-rose-300' : 'border-slate-200'
      } ${className}`}
      {...props}
    >
      {children}
    </select>
    {error && <p className="mt-1 text-xs text-rose-600 font-medium">{error}</p>}
  </div>
));
Select.displayName = 'Select';

export const Modal = ({ open, onClose, title, subtitle, size = 'md', children }) => {
  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-xl',
    lg: 'max-w-3xl',
    xl: 'max-w-5xl',
  };
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className={`relative z-10 w-full ${sizes[size]} max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-slate-100`}
          >
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-100 bg-white/95 backdrop-blur">
              <div>
                <h3 className="text-xl font-bold text-slate-900 font-heading">{title}</h3>
                {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export const ConfirmDialog = ({ open, onClose, onConfirm, title = 'Confirm Action', message, confirmLabel = 'Delete', loading = false }) => (
  <Modal open={open} onClose={onClose} title={title} size="sm">
    <p className="text-sm text-slate-600 leading-relaxed mb-6">{message}</p>
    <div className="flex justify-end gap-3">
      <Button variant="ghost" onClick={onClose} disabled={loading}>Cancel</Button>
      <Button variant="danger" onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
    </div>
  </Modal>
);

export const Spinner = ({ className = 'w-6 h-6' }) => (
  <Loader2 className={`animate-spin text-sky-500 ${className}`} />
);

export const LoadingScreen = ({ label = 'Loading...' }) => (
  <div className="min-h-[40vh] flex flex-col items-center justify-center gap-3 py-16 text-slate-500">
    <Spinner className="w-9 h-9" />
    <p className="text-sm font-medium">{label}</p>
  </div>
);

export const SkeletonCard = () => (
  <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden animate-pulse">
    <div className="h-48 bg-slate-200" />
    <div className="p-5 space-y-3">
      <div className="h-4 bg-slate-200 rounded w-1/3" />
      <div className="h-5 bg-slate-200 rounded w-4/5" />
      <div className="h-4 bg-slate-100 rounded w-full" />
      <div className="h-4 bg-slate-100 rounded w-2/3" />
    </div>
  </div>
);

export const EmptyState = ({ icon: Icon = Inbox, title = 'Nothing found', description = 'There are no items to display right now.', action }) => (
  <div className="flex flex-col items-center justify-center text-center py-14 px-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70">
    <div className="w-14 h-14 rounded-2xl bg-sky-50 text-sky-500 flex items-center justify-center mb-4">
      <Icon className="w-7 h-7" />
    </div>
    <h3 className="text-lg font-bold text-slate-800">{title}</h3>
    <p className="text-sm text-slate-500 max-w-md mt-1">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const ErrorState = ({ message = 'Failed to load data.', onRetry }) => (
  <div className="flex flex-col items-center justify-center text-center py-12 px-6 rounded-2xl border border-rose-200 bg-rose-50/60">
    <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mb-3">
      <AlertTriangle className="w-6 h-6" />
    </div>
    <h3 className="text-base font-bold text-rose-900">Unable to load content</h3>
    <p className="text-sm text-rose-700 mt-1 max-w-md">{message}</p>
    {onRetry && (
      <Button variant="outline" size="sm" onClick={onRetry} className="mt-4 border-rose-400 text-rose-700 hover:bg-rose-600 hover:text-white">
        Try Again
      </Button>
    )}
  </div>
);

export const Pagination = ({ pagination, onPageChange }) => {
  if (!pagination || pagination.totalPages <= 1) return null;
  const { page, totalPages, hasPrevPage, hasNextPage, total } = pagination;
  return (
    <div className="flex items-center justify-between gap-4 pt-6">
      <p className="text-xs sm:text-sm text-slate-500">
        Page <span className="font-semibold text-slate-800">{page}</span> of{' '}
        <span className="font-semibold text-slate-800">{totalPages}</span> ({total} total)
      </p>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" disabled={!hasPrevPage} onClick={() => onPageChange(page - 1)}>
          <ChevronLeft className="w-4 h-4" /> Prev
        </Button>
        <Button variant="ghost" size="sm" disabled={!hasNextPage} onClick={() => onPageChange(page + 1)}>
          Next <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};
