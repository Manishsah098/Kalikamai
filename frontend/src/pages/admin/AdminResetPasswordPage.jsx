import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import { apiService } from '../../services/api';
import { SEO } from '../../components/common';
import { Button, Card, Input } from '../../components/ui';

const schema = z.object({
  token: z.string().trim().min(16, 'Valid reset token is required'),
  newPassword: z
    .string()
    .min(8, 'Minimum 8 characters')
    .regex(/[A-Z]/, 'Include an uppercase letter')
    .regex(/[a-z]/, 'Include a lowercase letter')
    .regex(/[0-9]/, 'Include a number'),
});

export default function AdminResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { token: params.get('token') || '' },
  });

  const onSubmit = async (values) => {
    try {
      await apiService.resetPassword(values);
      toast.success('Password reset successfully! Please log in.');
      navigate('/admin/login');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <SEO title="Set New Password" />
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8">
          <h1 className="text-2xl font-extrabold text-slate-900">Set New Password</h1>
          <p className="text-sm text-slate-500 mt-1 mb-6">Enter your reset token and choose a strong password.</p>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input id="rp-token" label="Reset Token" error={errors.token?.message} {...register('token')} />
            <Input id="rp-pass" type="password" label="New Password" error={errors.newPassword?.message} {...register('newPassword')} />
            <Button type="submit" loading={isSubmitting} className="w-full">Update Password</Button>
          </form>
          <Link to="/admin/login" className="block text-center text-sm text-sky-600 font-semibold mt-5">
            Back to login
          </Link>
        </Card>
      </div>
    </>
  );
}
