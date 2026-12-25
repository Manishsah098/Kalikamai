import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Lock, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ORG_INFO } from '../../utils/constants';
import { SEO } from '../../components/common';
import { Button, Card, Input } from '../../components/ui';

const schema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export default function AdminLoginPage() {
  const { login, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/admin/dashboard';

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const onSubmit = async (values) => {
    try {
      await login(values);
      toast.success('Welcome back to the KYS Admin Portal!');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError('root', { message: err.message });
    }
  };

  return (
    <>
      <SEO title="Admin Login" />
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-[#1e3a5f] to-sky-700 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-sky-200 hover:text-white mb-6 font-medium">
            <ArrowLeft className="w-4 h-4" /> Back to website
          </Link>

          <Card className="p-8 shadow-2xl">
            <div className="text-center mb-7">
              <img src={ORG_INFO.logo} alt={ORG_INFO.name} className="w-16 h-16 rounded-full mx-auto object-cover ring-4 ring-sky-100 mb-4" />
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-sky-600 mb-1">
                <ShieldCheck className="w-4 h-4" /> Secure Admin Gateway
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900">{ORG_INFO.name}</h1>
              <p className="text-sm text-slate-500 mt-1">Sign in to manage content, team, vacancies, and inquiries.</p>
            </div>

            {errors.root && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700 font-medium">
                {errors.root.message}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <Input id="login-email" type="email" label="Email Address" placeholder="admin@organization.org" autoComplete="email" error={errors.email?.message} {...register('email')} />
              <Input id="login-password" type="password" label="Password" placeholder="••••••••" autoComplete="current-password" error={errors.password?.message} {...register('password')} />

              <div className="flex justify-end">
                <Link to="/admin/forgot-password" className="text-xs font-semibold text-sky-600 hover:underline">
                  Forgot password?
                </Link>
              </div>

              <Button type="submit" loading={isSubmitting} className="w-full" size="lg">
                <Lock className="w-4 h-4" /> Sign In
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
