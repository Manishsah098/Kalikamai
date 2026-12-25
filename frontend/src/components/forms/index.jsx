import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Send } from 'lucide-react';
import { useState } from 'react';
import { apiService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Button, Input, Modal, Textarea } from '../ui';

const volunteerSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required'),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z.string().trim().min(7, 'Please enter a valid phone number'),
  address: z.string().trim().optional(),
  skills: z.string().trim().optional(),
  reason: z.string().trim().min(5, 'Please share briefly why you want to join'),
});

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Your name is required'),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z.string().trim().optional(),
  subject: z.string().trim().optional(),
  message: z.string().trim().min(5, 'Message must be at least 5 characters'),
});

const applicationSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required'),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z.string().trim().min(7, 'Please enter a valid phone number'),
  resumeUrl: z.string().trim().optional().refine(
    (v) => !v || /^https?:\/\//i.test(v),
    { message: 'Please enter a valid http(s) link to your CV / resume' }
  ),
  coverLetter: z.string().trim().min(10, 'Please include a short cover letter (min 10 chars)'),
});

export function VolunteerForm({ onSuccess }) {
  const toast = useToast();
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(volunteerSchema) });

  const onSubmit = async (values) => {
    try {
      await apiService.submitVolunteer(values);
      setSubmitted(true);
      reset();
      toast.success('Volunteer application submitted successfully!');
      onSuccess?.();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (submitted) {
    return (
      <div className="text-center py-8 px-4 rounded-2xl bg-emerald-50 border border-emerald-200">
        <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
        <h4 className="text-lg font-bold text-emerald-900">Thank you for joining!</h4>
        <p className="text-sm text-emerald-700 mt-1">
          Your volunteer registration has been received. Our team will reach out to you soon.
        </p>
        <Button variant="outline" size="sm" className="mt-4" onClick={() => setSubmitted(false)}>
          Submit another response
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Input id="vol-name" label="Full Name *" placeholder="Manish Kumar Sah" error={errors.name?.message} {...register('name')} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input id="vol-email" type="email" label="Email Address *" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
        <Input id="vol-phone" type="tel" label="Phone Number *" placeholder="+977-9800000000" error={errors.phone?.message} {...register('phone')} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input id="vol-address" label="Address / Municipality" placeholder="Kalikamai RM-02, Parsa" {...register('address')} />
        <Input id="vol-skills" label="Skills / Interests" placeholder="Teaching, Health, Media, Events" {...register('skills')} />
      </div>
      <Textarea id="vol-reason" label="Why do you want to join? *" rows={3} placeholder="Tell us about your passion for community service..." error={errors.reason?.message} {...register('reason')} />
      <Button type="submit" loading={isSubmitting} className="w-full" size="lg">
        <Send className="w-4 h-4" /> Submit Volunteer Application
      </Button>
    </form>
  );
}

export function VolunteerModal({ open, onClose }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Join as a Volunteer"
      subtitle="Fill out the form below to become part of Kalikamai Youth Society's grassroots movement."
    >
      <VolunteerForm />
    </Modal>
  );
}

export function ContactForm({ defaultSubject = '' }) {
  const toast = useToast();
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: { subject: defaultSubject },
  });

  const onSubmit = async (values) => {
    try {
      await apiService.submitContact(values);
      setSubmitted(true);
      reset();
      toast.success('Your message has been sent!');
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (submitted) {
    return (
      <div className="text-center py-10 px-4 rounded-2xl bg-emerald-50 border border-emerald-200">
        <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
        <h4 className="text-lg font-bold text-emerald-900">Message Sent Successfully!</h4>
        <p className="text-sm text-emerald-700 mt-1">Thank you for contacting Kalikamai Youth Society. We will respond shortly.</p>
        <Button variant="outline" size="sm" className="mt-4" onClick={() => setSubmitted(false)}>
          Send Another Message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input id="c-name" label="Your Name *" placeholder="Full name" error={errors.name?.message} {...register('name')} />
        <Input id="c-email" type="email" label="Your Email *" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input id="c-phone" type="tel" label="Phone (optional)" placeholder="+977-9800000000" {...register('phone')} />
        <Input id="c-subject" label="Subject (optional)" placeholder="Partnership / Inquiry / Support" {...register('subject')} />
      </div>
      <Textarea id="c-message" label="Your Message *" rows={5} placeholder="How can we help or collaborate?" error={errors.message?.message} {...register('message')} />
      <Button type="submit" loading={isSubmitting} className="w-full" size="lg">
        <Send className="w-4 h-4" /> Send Message
      </Button>
    </form>
  );
}

export function VacancyApplyModal({ vacancy, open, onClose }) {
  const toast = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(applicationSchema) });

  const onSubmit = async (values) => {
    try {
      await apiService.submitApplication({ ...values, vacancyId: vacancy.id });
      toast.success(`Application submitted for ${vacancy.title}!`);
      reset();
      onClose();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Modal
      open={open && Boolean(vacancy)}
      onClose={onClose}
      title={`Apply: ${vacancy?.title || ''}`}
      subtitle={`${vacancy?.location || ''} • Provide your contact information and cover letter.`}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input id="app-name" label="Full Name *" placeholder="Your full name" error={errors.fullName?.message} {...register('fullName')} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input id="app-email" type="email" label="Email Address *" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
          <Input id="app-phone" type="tel" label="Phone Number *" placeholder="+977-9800000000" error={errors.phone?.message} {...register('phone')} />
        </div>
        <Input id="app-resume" label="CV / Resume Link (optional)" placeholder="https://drive.google.com/..." error={errors.resumeUrl?.message} {...register('resumeUrl')} />
        <Textarea id="app-cover" label="Cover Letter / Statement of Interest *" rows={4} placeholder="Why are you a great fit for this position?" error={errors.coverLetter?.message} {...register('coverLetter')} />
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={isSubmitting}>Submit Application</Button>
        </div>
      </form>
    </Modal>
  );
}
