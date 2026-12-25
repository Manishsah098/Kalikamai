import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { apiService } from '../../services/api';
import { SEO } from '../../components/common';
import { Button, Card, Input } from '../../components/ui';

const schema = z.object({ email: z.string().trim().email('Enter a valid email address') });

export default function AdminForgotPasswordPage() {
  const [done, setDone] = useState(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (values) => {
    const res = await apiService.forgotPassword(values);
    setDone(res);
  };

  return (
    <>
      <SEO title="Forgot Password" />
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8">
          <Link to="/admin/login" className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 mb-5">
            <ArrowLeft className="w-4 h-4" /> Back to login
          </Link>
          <h1 className="text-2xl font-extrabold text-slate-900">Reset Admin Password</h1>
          <p className="text-sm text-slate-500 mt-1 mb-6">Enter your administrator email to generate a secure reset token.</p>

          {done ? (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 space-y-3">
              <div className="flex items-center gap-2 font-bold"><MailCheck className="w-5 h-5" /> Request Processed</div>
              <p>{done.message}</p>
              {done.data?.devResetToken && (
                <div className="p-2.5 bg-white rounded-lg border border-emerald-200 text-xs font-mono break-all">
                  <p className="text-slate-500 mb-1">Dev-mode token (not returned in production):</p>
                  <p>{done.data.devResetToken}</p>
                  <Link to={`/admin/reset-password?token=${encodeURIComponent(done.data.devResetToken)}`} className="text-sky-600 font-semibold underline mt-2 inline-block">
                    Continue to Reset Password
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input id="fp-email" type="email" label="Email Address" error={errors.email?.message} {...register('email')} />
              <Button type="submit" loading={isSubmitting} className="w-full">Send Reset Instructions</Button>
            </form>
          )}
        </Card>
      </div>
    </>
  );
}
