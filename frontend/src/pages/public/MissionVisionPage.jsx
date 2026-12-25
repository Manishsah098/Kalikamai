import { Link } from 'react-router-dom';
import { Target, Eye, Handshake, ArrowRight } from 'lucide-react';
import { PageHeader, SEO } from '../../components/common';
import { Button, Card } from '../../components/ui';

export default function MissionVisionPage() {
  return (
    <>
      <SEO title="Mission & Vision" description="Our mission, vision, and community-led approach at Kalikamai Youth Society." />
      <PageHeader
        badge="Purpose & Direction"
        title="Mission & Vision"
        nepali="हाम्रो अभियान र दृष्टि"
        subtitle="Driving sustainable social transformation by equipping youth and marginalized communities with knowledge, dignity, and opportunity."
      />

      <section className="section-padding bg-slate-50">
        <div className="container-app grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="p-8">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mb-5">
              <Target className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900">Our Mission</h2>
            <p className="text-slate-600 leading-relaxed mt-3">
              To conduct awareness programs against social distortions and malpractices, empower disenfranchised communities, and build a developed, self-reliant society by uniting the energy of youth.
            </p>
          </Card>

          <Card className="p-8">
            <div className="w-14 h-14 rounded-2xl bg-sky-50 text-sky-500 flex items-center justify-center mb-5">
              <Eye className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900">Our Vision</h2>
            <p className="text-slate-600 leading-relaxed mt-3">
              A Nepal where every child, woman, and youth lives with dignity and possesses the skills, opportunity, and platform to contribute meaningfully to an equitable society.
            </p>
          </Card>

          <Card className="p-8">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-500 flex items-center justify-center mb-5">
              <Handshake className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900">Our Approach</h2>
            <p className="text-slate-600 leading-relaxed mt-3">
              Community-led and youth-driven. We coordinate closely with local governments, schools, health professionals, and grassroots leaders to build sustainable, locally owned solutions.
            </p>
          </Card>
        </div>

        <div className="container-app mt-14 text-center">
          <Link to="/work">
            <Button size="lg">Explore Our Focus Areas <ArrowRight className="w-5 h-5" /></Button>
          </Link>
        </div>
      </section>
    </>
  );
}
