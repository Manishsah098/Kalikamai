import { Phone, MessageCircle, Facebook, Instagram, Linkedin, Code2 } from 'lucide-react';
import { ORG_INFO } from '../../utils/constants';
import { PageHeader, SEO } from '../../components/common';
import { Badge, Card } from '../../components/ui';

export default function DeveloperPage() {
  const dev = ORG_INFO.developer;
  return (
    <>
      <SEO title="Developer Profile" description={`Meet ${dev.name}, developer of the Kalikamai Youth Society web platform.`} />
      <PageHeader badge="Engineering Credits" title="Meet The Developer" subtitle="Full-stack architecture and engineering behind the Kalikamai Youth Society digital platform." />

      <section className="section-padding bg-slate-50 flex justify-center">
        <div className="container-app flex justify-center">
          <Card className="max-w-md w-full p-8 text-center relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-sky-500 to-amber-400" />
            <div className="w-40 h-40 rounded-full mx-auto mb-6 overflow-hidden ring-4 ring-slate-100 shadow-lg bg-slate-100 flex items-center justify-center">
              <img src={dev.photo} alt={dev.name} className="w-full h-full object-cover object-top scale-110" />
            </div>
            <Badge color="sky" className="mb-3">{dev.role}</Badge>
            <h2 className="text-3xl font-extrabold text-slate-900">{dev.name}</h2>
            <p className="text-sm font-semibold text-sky-600 mt-1">Founder of {dev.company}</p>

            <div className="mt-6 space-y-2.5 text-slate-600 font-medium">
              <p className="inline-flex items-center gap-2 justify-center w-full">
                <MessageCircle className="w-4 h-4 text-emerald-500" /> {dev.whatsapp}
              </p>
              <p className="inline-flex items-center gap-2 justify-center w-full">
                <Phone className="w-4 h-4 text-sky-500" /> {dev.phone}
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 my-6">
              <a href={dev.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="w-10 h-10 rounded-full bg-slate-100 hover:bg-sky-500 text-slate-600 hover:text-white flex items-center justify-center transition">
                <Facebook className="w-5 h-5" />
              </a>
              <a href={dev.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="w-10 h-10 rounded-full bg-slate-100 hover:bg-pink-500 text-slate-600 hover:text-white flex items-center justify-center transition">
                <Instagram className="w-5 h-5" />
              </a>
              <a href={dev.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="w-10 h-10 rounded-full bg-slate-100 hover:bg-blue-700 text-slate-600 hover:text-white flex items-center justify-center transition">
                <Linkedin className="w-5 h-5" />
              </a>
            </div>

            <div className="pt-5 border-t border-slate-100 text-sm text-slate-600">
              <p className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                <Code2 className="w-4 h-4 text-sky-500" /> Powered by {dev.company}
              </p>
              <p className="mt-1">For websites and full-stack web applications, feel free to get in touch.</p>
            </div>
          </Card>
        </div>
      </section>
    </>
  );
}
