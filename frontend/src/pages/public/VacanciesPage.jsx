import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, MapPin, Calendar, Users } from 'lucide-react';
import { apiService } from '../../services/api';
import { formatDate, formatEmploymentType } from '../../utils/format';
import { PageHeader, SEO } from '../../components/common';
import { Badge, Button, Card, EmptyState, ErrorState, LoadingScreen } from '../../components/ui';
import { VacancyApplyModal } from '../../components/forms';

export default function VacanciesPage() {
  const [vacancies, setVacancies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiService.getVacancies({ limit: 50 });
      setVacancies(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <>
      <SEO title="Vacancies & Careers" description="Explore current job openings and career opportunities at Kalikamai Youth Society." />
      <PageHeader
        badge="Careers"
        title="Vacancies & Opportunities"
        nepali="रोजगारी अवसरहरू"
        subtitle="Join a passionate youth-led team advancing education, health, social justice, and sustainable change."
      />

      <section className="section-padding bg-slate-50">
        <div className="container-app max-w-4xl">
          {loading ? (
            <LoadingScreen label="Loading open positions..." />
          ) : error ? (
            <ErrorState message={error} onRetry={load} />
          ) : vacancies.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No Active Vacancies Right Now"
              description="We don't have paid openings at the moment. However, we'd love to welcome you as a volunteer!"
              action={
                <Link to="/volunteer">
                  <Button variant="secondary">Join as a Volunteer</Button>
                </Link>
              }
            />
          ) : (
            <div className="space-y-5">
              {vacancies.map((v) => (
                <Card key={v.id} hover className="p-6 sm:p-8">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <Badge color="sky">{formatEmploymentType(v.type)}</Badge>
                        <Badge color="emerald">{v.numOpenings} Opening{v.numOpenings > 1 ? 's' : ''}</Badge>
                      </div>
                      <h2 className="text-2xl font-bold text-slate-900">{v.title}</h2>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 mt-2">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-sky-500" /> {v.location}
                        </span>
                        {v.deadline && (
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="w-4 h-4 text-rose-500" /> Deadline: {formatDate(v.deadline)}
                          </span>
                        )}
                      </div>
                    </div>
                    <Button onClick={() => setSelected(v)} className="shrink-0">Apply Now</Button>
                  </div>
                  <p className="text-slate-600 text-sm sm:text-base mt-4 whitespace-pre-line leading-relaxed">{v.description}</p>
                  {v.requirements && (
                    <div className="mt-4 pt-4 border-t border-slate-100">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Requirements</h3>
                      <p className="text-sm text-slate-600 whitespace-pre-line">{v.requirements}</p>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}

          <Card className="mt-10 p-6 sm:p-8 bg-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4 border-slate-800">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-400/20 text-amber-400 flex items-center justify-center shrink-0">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Interested in volunteering instead?</h3>
                <p className="text-sm text-slate-300">Help us organize camps, workshops, and relief drives in Parsa.</p>
              </div>
            </div>
            <Link to="/volunteer">
              <Button variant="secondary">Register as Volunteer</Button>
            </Link>
          </Card>
        </div>
      </section>

      <VacancyApplyModal vacancy={selected} open={Boolean(selected)} onClose={() => setSelected(null)} />
    </>
  );
}
