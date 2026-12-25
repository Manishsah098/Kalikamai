import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ShieldCheck } from 'lucide-react';
import { apiService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { SEO } from '../../components/common';
import { Badge, Button, Card, Input } from '../../components/ui';

const schema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'Minimum 8 characters')
    .regex(/[A-Z]/, 'Must include uppercase letter')
    .regex(/[a-z]/, 'Must include lowercase letter')
    .regex(/[0-9]/, 'Must include a number'),
});

export default function AdminSettingsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (values) => {
    try {
      await apiService.changePassword(values);
      toast.success('Password updated successfully! All other sessions were revoked.');
      reset();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <SEO title="Account Settings" />
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Account Settings</h1>
        <p className="text-sm text-slate-500">Review your session profile and update your password securely.</p>
      </div>

      <Card className="p-6 space-y-2">
        <div className="flex items-center gap-2 text-sky-600 text-xs font-bold uppercase tracking-widest">
          <ShieldCheck className="w-4 h-4" /> Authenticated Profile
        </div>
        <p className="text-lg font-bold text-slate-900">{user?.fullName}</p>
        <p className="text-sm text-slate-500">{user?.email}</p>
        <div className="pt-2"><Badge color="sky">{user?.role?.label || user?.role?.name}</Badge></div>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Change Password</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input id="cp-cur" type="password" label="Current Password" error={errors.currentPassword?.message} {...register('currentPassword')} />
          <Input id="cp-new" type="password" label="New Password" placeholder="Min 8 chars, upper, lower, digit" error={errors.newPassword?.message} {...register('newPassword')} />
          <Button type="submit" loading={isSubmitting}>Update Password</Button>
        </form>
      </Card>
    </div>
  );
}
