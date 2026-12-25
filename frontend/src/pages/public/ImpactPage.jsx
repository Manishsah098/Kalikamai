import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { apiService } from '../../services/api';
import { resolveAssetUrl, truncate } from '../../utils/format';
import { PageHeader, SEO } from '../../components/common';
import { Badge, Card, EmptyState, ErrorState, SkeletonCard } from '../../components/ui';

export default function ImpactPage() {
  const [impacts, setImpacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiService.getPosts({ type: 'IMPACT', limit: 24 });
      setImpacts(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <>
      <SEO title="Community Impact" description="Real community impact stories from Kalikamai Youth Society across Parsa, Nepal." />
      <PageHeader
        badge="Measurable Change"
        title="Our Impact"
        nepali="हाम्रो प्रभाव"
        subtitle="Stories of hope, resilience, and measurable progress made possible by our youth volunteers and community partners."
      />

      <section className="section-padding bg-slate-50">
        <div className="container-app">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
            </div>
          ) : error ? (
            <ErrorState message={error} onRetry={load} />
          ) : impacts.length === 0 ? (
            <EmptyState icon={Sparkles} title="No impact stories yet" description="Impact reports published in the admin dashboard will appear here." />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {impacts.map((item) => (
                <Card key={item.id} hover className="overflow-hidden flex flex-col">
                  <Link to={`/news/${item.slug || item.id}`} className="block h-52 bg-slate-100 overflow-hidden">
                    {item.imageUrl ? (
                      <img src={resolveAssetUrl(item.imageUrl)} alt={item.title} className="w-full h-full object-cover" loading="lazy" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-amber-300"><Sparkles className="w-12 h-12" /></div>
                    )}
                  </Link>
                  <div className="p-6 flex-1 flex flex-col">
                    <Badge color="amber" className="self-start mb-3">Impact Story</Badge>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">{item.title}</h3>
                    <p className="text-sm text-slate-600 flex-1 line-clamp-3">{item.subtitle || truncate(item.content, 130)}</p>
                    <Link to={`/news/${item.slug || item.id}`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-sky-600">
                      Read Impact Story <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
