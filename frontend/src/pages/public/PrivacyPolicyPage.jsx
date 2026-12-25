import { ORG_INFO } from '../../utils/constants';
import { PageHeader, SEO } from '../../components/common';
import { Card } from '../../components/ui';

export default function PrivacyPolicyPage() {
  return (
    <>
      <SEO title="Privacy Policy" description={`Privacy Policy of ${ORG_INFO.name}.`} />
      <PageHeader title="Privacy Policy" subtitle="How Kalikamai Youth Society collects, safeguards, and uses your information." />
      <section className="section-padding bg-slate-50">
        <div className="container-app max-w-4xl">
          <Card className="p-8 sm:p-10 space-y-6 text-slate-600 leading-relaxed">
            <p className="text-sm text-slate-400">Last updated: December 2026</p>
            <div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">1. Information We Collect</h2>
              <p>When you submit a volunteer registration, contact inquiry, or job application, we collect the details you voluntarily provide such as your name, email address, phone number, address, skills, message, or resume link.</p>
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">2. How We Use Information</h2>
              <p>We use submitted information strictly to respond to inquiries, coordinate volunteer activities, evaluate job applications, and improve our community programs. We never sell or rent personal information to third parties.</p>
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">3. Data Security & Cookies</h2>
              <p>We protect our administrative platform using encrypted password hashing, secure HTTP-only cookies, role-based access control, CSRF protection, and audit logging. Essential cookies are used strictly for authenticated admin sessions.</p>
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">4. Contact for Privacy Requests</h2>
              <p>To request updates or deletion of your submitted data, email us at <a href={`mailto:${ORG_INFO.email}`} className="text-sky-600 font-semibold">{ORG_INFO.email}</a>.</p>
            </div>
          </Card>
        </div>
      </section>
    </>
  );
}
