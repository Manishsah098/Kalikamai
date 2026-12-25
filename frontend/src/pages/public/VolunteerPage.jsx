import { HeartHandshake, Users, Sparkles, ShieldCheck } from 'lucide-react';
import { PageHeader, SEO } from '../../components/common';
import { Card } from '../../components/ui';
import { VolunteerForm } from '../../components/forms';

export default function VolunteerPage() {
  return (
    <>
      <SEO title="Volunteer With Us" description="Register as a volunteer with Kalikamai Youth Society and make a difference in Parsa, Nepal." />
      <PageHeader
        badge="Get Involved"
        title="Become a Volunteer"
        nepali="स्वयंसेवक बन्नुहोस्"
        subtitle="Lend your time, energy, and talents to empower children, women, and youth across our communities."
      />

      <section className="section-padding bg-slate-50">
        <div className="container-app grid grid-cols-1 lg:grid-cols-5 gap-10 items-start">
          <div className="lg:col-span-2 space-y-5">
            <h2 className="text-2xl font-extrabold text-slate-900">Why Volunteer With Us?</h2>
            {[
              { icon: HeartHandshake, title: 'Direct Community Impact', desc: 'Work directly on education, health camps, anti-dowry campaigns, and disaster relief.' },
              { icon: Users, title: 'Youth Leadership Network', desc: 'Collaborate with motivated changemakers across Kalikamai and Madhesh Province.' },
              { icon: Sparkles, title: 'Skills & Experience', desc: 'Gain real-world experience in program delivery, advocacy, media, and coordination.' },
              { icon: ShieldCheck, title: 'Recognition & Certificates', desc: 'Receive official recognition for your contributions to grassroots development.' },
            ].map(({ icon: Icon, title, desc }) => (
              <Card key={title} className="p-5 flex gap-4 items-start">
                <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">{title}</h3>
                  <p className="text-sm text-slate-600 mt-0.5">{desc}</p>
                </div>
              </Card>
            ))}
          </div>

          <Card className="lg:col-span-3 p-6 sm:p-8">
            <h3 className="text-2xl font-bold text-slate-900 mb-1">Volunteer Registration Form</h3>
            <p className="text-sm text-slate-500 mb-6">Submit your details below and our volunteer coordinator will follow up with you.</p>
            <VolunteerForm />
          </Card>
        </div>
      </section>
    </>
  );
}
