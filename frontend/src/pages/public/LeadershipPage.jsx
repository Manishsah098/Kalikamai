import { useEffect, useState } from 'react';
import { apiService } from '../../services/api';
import { LEADERSHIP_MESSAGES } from '../../utils/constants';
import { PageHeader, SEO } from '../../components/common';
import { Card, LoadingScreen } from '../../components/ui';
import { MemberCard } from './MembersPage';

export default function LeadershipPage() {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiService
      .getMembers({ leadership: 'true', limit: 20 })
      .then((res) => setLeaders(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SEO title="Leadership" description="Meet the founders and executive leadership guiding Kalikamai Youth Society." />
      <PageHeader
        badge="Governance"
        title="Leadership"
        nepali="नेतृत्व"
        subtitle="Dedicated youth visionaries guiding strategy, accountability, and grassroots impact."
      />

      <section className="section-padding bg-slate-50">
        <div className="container-app space-y-14">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {LEADERSHIP_MESSAGES.map((msg) => (
              <Card key={msg.name} className="p-8">
                <div className="flex items-center gap-4 mb-4">
                  <img src={msg.image} alt={msg.name} className="w-20 h-20 rounded-full object-cover ring-4 ring-sky-100" />
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">{msg.name}</h2>
                    <p className="text-sm font-semibold text-sky-600">{msg.role}</p>
                  </div>
                </div>
                <p className="text-slate-600 leading-relaxed italic">"{msg.quote}"</p>
              </Card>
            ))}
          </div>

          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-6">Executive Officers</h2>
            {loading ? (
              <LoadingScreen label="Loading leadership team..." />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {leaders.map((leader) => <MemberCard key={leader.id} member={leader} />)}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
