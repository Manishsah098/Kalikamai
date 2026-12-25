import { MapPin, Phone, Mail, Facebook } from 'lucide-react';
import { ORG_INFO } from '../../utils/constants';
import { PageHeader, SEO } from '../../components/common';
import { Card } from '../../components/ui';
import { ContactForm } from '../../components/forms';

export default function ContactPage() {
  return (
    <>
      <SEO title="Contact Us" description="Get in touch with Kalikamai Youth Society in Kalikamai RM-02 (Bhedihari), Parsa, Nepal." />
      <PageHeader
        badge="Reach Out"
        title="Contact Us"
        nepali="हामीसँग सम्पर्क गर्नुहोस्"
        subtitle="We'd love to hear from you! Reach out to volunteer, partner, or learn more about our initiatives."
      />

      <section className="section-padding bg-slate-50">
        <div className="container-app grid grid-cols-1 lg:grid-cols-5 gap-10 items-start">
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">Get in Touch</h2>
            <p className="text-slate-600 leading-relaxed mb-6">
              Whether you are looking to volunteer, partner on a community program, or support our work, our doors are always open.
            </p>
            <Card className="p-5 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Office Location</p>
                <p className="text-sm font-semibold text-slate-800 mt-0.5">{ORG_INFO.address}</p>
              </div>
            </Card>
            <Card className="p-5 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Phone</p>
                <a href={`tel:${ORG_INFO.phone}`} className="text-sm font-semibold text-slate-800 hover:text-sky-600 mt-0.5 block">
                  {ORG_INFO.phone}
                </a>
              </div>
            </Card>
            <Card className="p-5 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Official Email</p>
                <a href={`mailto:${ORG_INFO.email}`} className="text-sm font-semibold text-slate-800 hover:text-sky-600 mt-0.5 block break-all">
                  {ORG_INFO.email}
                </a>
              </div>
            </Card>
            <Card className="p-5 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                <Facebook className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Social Media</p>
                <a href={ORG_INFO.socials.facebook} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-sky-600 hover:underline mt-0.5 block">
                  Kalikamai Yuva Samaj on Facebook
                </a>
              </div>
            </Card>
          </div>

          <Card className="lg:col-span-3 p-6 sm:p-8">
            <h3 className="text-2xl font-bold text-slate-900 mb-1">Send Us a Message</h3>
            <p className="text-sm text-slate-500 mb-6">Your inquiry is securely stored and reviewed by our team.</p>
            <ContactForm />
          </Card>
        </div>
      </section>
    </>
  );
}
