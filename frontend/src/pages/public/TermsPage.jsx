import { ORG_INFO } from '../../utils/constants';
import { PageHeader, SEO } from '../../components/common';
import { Card } from '../../components/ui';

export default function TermsPage() {
  return (
    <>
      <SEO title="Terms & Conditions" description={`Terms and Conditions for using the ${ORG_INFO.name} platform.`} />
      <PageHeader title="Terms & Conditions" subtitle="Guidelines for using the official Kalikamai Youth Society digital platform." />
      <section className="section-padding bg-slate-50">
        <div className="container-app max-w-4xl">
          <Card className="p-8 sm:p-10 space-y-6 text-slate-600 leading-relaxed">
            <p className="text-sm text-slate-400">Last updated: December 2026</p>
            <div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">1. Acceptance of Terms</h2>
              <p>By accessing this website, you agree to use it lawfully and respectfully in support of Kalikamai Youth Society’s mission.</p>
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">2. Content & Attribution</h2>
              <p>All organizational branding, program stories, photos, and publications belong to {ORG_INFO.name} unless otherwise credited. Unauthorized commercial reuse is prohibited.</p>
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">3. Submissions & Conduct</h2>
              <p>Information provided through volunteer, contact, or career forms must be truthful and free from abusive, fraudulent, or malicious content.</p>
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">4. Contact</h2>
              <p>Questions about these terms may be sent to <a href={`mailto:${ORG_INFO.email}`} className="text-sky-600 font-semibold">{ORG_INFO.email}</a> or {ORG_INFO.phone}.</p>
            </div>
          </Card>
        </div>
      </section>
    </>
  );
}
