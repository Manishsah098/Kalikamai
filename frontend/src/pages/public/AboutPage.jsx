import { GraduationCap, Landmark, Scale, ShieldCheck } from 'lucide-react';
import { CORE_VALUES, ORG_INFO, TIMELINE_EVENTS } from '../../utils/constants';
import { PageHeader, SEO } from '../../components/common';
import { Card } from '../../components/ui';

const ICON_MAP = { Landmark, Scale, GraduationCap, ShieldCheck };

export default function AboutPage() {
  return (
    <>
      <SEO title="About Us" description={`Learn about ${ORG_INFO.name}, our identity, core values, and journey in Parsa, Nepal.`} />
      <PageHeader
        badge="Our Identity"
        title="About Us"
        nepali="हामी को हौं"
        subtitle="Kalikamai Youth Society: A non-governmental, non-political, youth-driven movement dedicated to transforming lives and empowering communities across Nepal."
      />

      {/* Who We Are */}
      <section className="section-padding bg-slate-50" id="identity">
        <div className="container-app grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-sky-500">Who We Are</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-2">
              Youth-Led, Community-Rooted
            </h2>
            <p className="text-slate-600 text-base md:text-lg leading-relaxed mt-4">
              Kalikamai Youth Society is a <strong>non-governmental, non-political, and independent association of youth</strong> operating under the prevailing laws and policies of the Government of Nepal.
            </p>
            <p className="text-slate-600 text-base md:text-lg leading-relaxed mt-4">
              Our organization unifies youth power and strengthens community capacities through grassroots programs in education, health, women’s rights, environmental conservation, humanitarian relief, and Madhesi cultural preservation.
            </p>
            <div className="mt-6 p-4 rounded-xl bg-sky-50 border border-sky-100 text-sm text-sky-900 font-medium">
              {ORG_INFO.registration} • {ORG_INFO.address}
            </div>
          </div>
          <img
            src="/assets/we-are.jpg"
            alt="Kalikamai Youth Society Team"
            className="w-full rounded-3xl shadow-soft object-cover max-h-[420px]"
          />
        </div>
      </section>

      {/* Core Values */}
      <section className="section-padding bg-white" id="values">
        <div className="container-app">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-sky-500">Our Principles</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-1">
              हाम्रा मुख्य मान्यताहरू <span className="text-lg font-medium text-slate-500">(Core Values)</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CORE_VALUES.map((val) => {
              const Icon = ICON_MAP[val.icon] || Landmark;
              return (
                <Card key={val.title} hover className="p-6">
                  <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-500 flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{val.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{val.description}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* History Timeline */}
      <section className="section-padding bg-slate-900 text-white" id="history">
        <div className="container-app">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-400">Our Journey</span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white mt-2">
                हाम्रो इतिहास <span className="text-xl font-medium text-slate-300">(Our History)</span>
              </h2>
              <p className="text-slate-300 leading-relaxed mt-4 text-base md:text-lg">
                Started by passionate founders in their early twenties to uplift their rural community in Parsa, what began as informal gatherings has blossomed into a recognized NGO spanning multiple local districts.
              </p>
            </div>
            <img src="/assets/students.jpg" alt="Community journey" className="w-full rounded-3xl shadow-2xl object-cover max-h-[340px]" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {TIMELINE_EVENTS.map((ev, i) => (
              <div key={ev.phase} className="bg-slate-800/80 border border-slate-700 rounded-2xl p-6 relative">
                <span className="text-xs font-extrabold tracking-widest text-sky-400">0{i + 1} • {ev.phase}</span>
                <h3 className="text-xl font-bold text-white mt-2 mb-2">{ev.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{ev.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
