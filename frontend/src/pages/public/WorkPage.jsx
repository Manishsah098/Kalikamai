import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  HeartPulse,
  Scale,
  Trees,
  Landmark,
  HandHeart,
  ArrowRight,
} from 'lucide-react';
import { apiService } from '../../services/api';
import { FOCUS_PILLARS } from '../../utils/constants';
import { resolveAssetUrl, truncate } from '../../utils/format';
import { PageHeader, SEO } from '../../components/common';
import { Badge, Card, SkeletonCard } from '../../components/ui';

const ICON_MAP = { GraduationCap, HeartPulse, Scale, Trees, Landmark, HandHeart };

export default function WorkPage() {
  const [works, setWorks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiService
      .getPosts({ type: 'WORK', limit: 24 })
      .then((res) => setWorks(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SEO title="Our Work" description="Explore the six key focus areas and grassroots programs of Kalikamai Youth Society." />
      <PageHeader
        badge="What We Do"
        title="Our Work"
        nepali="हाम्रो कार्य क्षेत्रहरू"
        subtitle="Six interconnected pillars guiding our community-led interventions across Parsa and Madhesh Province."
      />

      <section className="section-padding bg-slate-50">
        <div className="container-app grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FOCUS_PILLARS.map((pillar) => {
            const Icon = ICON_MAP[pillar.icon] || Landmark;
            return (
              <Card key={pillar.slug} hover className="overflow-hidden flex flex-col">
                <div className="h-44 overflow-hidden bg-slate-100">
                  <img src={pillar.image} alt={pillar.title} className="w-full h-full object-cover" loading="lazy" />
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center mb-3 -mt-11 ring-4 ring-white shadow-sm">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">{pillar.title}</h3>
                  <p className="text-xs font-semibold text-sky-600 mt-0.5">{pillar.nepali}</p>
                  <p className="text-sm text-slate-600 leading-relaxed mt-3 flex-1">{pillar.description}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="section-padding bg-white">
        <div className="container-app">
          <div className="mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-sky-500">Dynamic Programs</span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-1">Published Work Initiatives</h2>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
            </div>
          ) : works.length === 0 ? (
            <p className="text-slate-500">Our pillar initiatives above reflect our ongoing core programs.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {works.map((work) => (
                <Card key={work.id} hover className="p-6 flex flex-col">
                  {work.imageUrl && (
                    <img
                      src={resolveAssetUrl(work.imageUrl)}
                      alt={work.title}
                      className="w-full h-44 object-cover rounded-xl mb-4"
                      loading="lazy"
                    />
                  )}
                  <Badge color="violet" className="self-start mb-2">Work</Badge>
                  <h3 className="text-lg font-bold text-slate-900">{work.title}</h3>
                  <p className="text-sm text-slate-600 mt-2 flex-1">{work.subtitle || truncate(work.content, 110)}</p>
                  <Link to={`/news/${work.slug || work.id}`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-sky-600">
                    Learn More <ArrowRight className="w-4 h-4" />
                  </Link>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
