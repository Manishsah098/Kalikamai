import { useEffect, useState } from 'react';
import { Phone, User, Facebook, Twitter, Linkedin, Mail, Users } from 'lucide-react';
import { apiService } from '../../services/api';
import { resolveAssetUrl } from '../../utils/format';
import { PageHeader, SEO } from '../../components/common';
import { Badge, Card, EmptyState, ErrorState, SkeletonCard } from '../../components/ui';

export function MemberCard({ member }) {
  return (
    <Card hover className="p-6 text-center relative overflow-hidden flex flex-col">
      <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-sky-500 to-amber-400" />
      <div className="w-24 h-24 rounded-full mx-auto mb-4 overflow-hidden ring-4 ring-slate-100 bg-slate-100 flex items-center justify-center">
        {member.imageUrl ? (
          <img src={resolveAssetUrl(member.imageUrl)} alt={member.name} className="w-full h-full object-cover object-top" loading="lazy" />
        ) : (
          <User className="w-10 h-10 text-slate-400" />
        )}
      </div>
      <Badge color="sky" className="self-center mb-2">{member.role}</Badge>
      <h3 className="text-lg font-bold text-slate-900">{member.name}</h3>
      {(member.qualification || member.department?.name) && (
        <p className="text-xs font-medium text-slate-500 mt-1">
          {member.qualification || member.department?.name}
        </p>
      )}
      {member.phone && (
        <p className="text-sm text-slate-600 mt-3 inline-flex items-center justify-center gap-1.5">
          <Phone className="w-3.5 h-3.5 text-sky-500" /> {member.phone}
        </p>
      )}
      <div className="w-10 h-0.5 bg-gradient-to-r from-sky-500 to-amber-400 rounded-full mx-auto my-4" />
      <div className="flex items-center justify-center gap-2 mt-auto">
        {member.facebookUrl && (
          <a href={member.facebookUrl} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="w-8 h-8 rounded-full bg-slate-100 hover:bg-sky-500 text-slate-600 hover:text-white flex items-center justify-center transition">
            <Facebook className="w-3.5 h-3.5" />
          </a>
        )}
        {member.twitterUrl && (
          <a href={member.twitterUrl} target="_blank" rel="noopener noreferrer" aria-label="Twitter" className="w-8 h-8 rounded-full bg-slate-100 hover:bg-sky-500 text-slate-600 hover:text-white flex items-center justify-center transition">
            <Twitter className="w-3.5 h-3.5" />
          </a>
        )}
        {member.linkedinUrl && (
          <a href={member.linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="w-8 h-8 rounded-full bg-slate-100 hover:bg-sky-500 text-slate-600 hover:text-white flex items-center justify-center transition">
            <Linkedin className="w-3.5 h-3.5" />
          </a>
        )}
        {member.email && (
          <a href={`mailto:${member.email}`} aria-label="Email" className="w-8 h-8 rounded-full bg-slate-100 hover:bg-sky-500 text-slate-600 hover:text-white flex items-center justify-center transition">
            <Mail className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </Card>
  );
}

export default function MembersPage() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiService.getMembers({ limit: 100 });
      setMembers(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <>
      <SEO title="Our Team Members" description="Meet the executive committee and dedicated team members of Kalikamai Youth Society." />
      <PageHeader
        badge="Our People"
        title="Executive Committee Members"
        nepali="कार्यसमिति सदस्यहरू"
        subtitle="The dedicated youth leaders behind Kalikamai Youth Society's mission and community impact."
      />

      <section className="section-padding bg-slate-50">
        <div className="container-app">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => <SkeletonCard key={i} />)}
            </div>
          ) : error ? (
            <ErrorState message={error} onRetry={load} />
          ) : members.length === 0 ? (
            <EmptyState icon={Users} title="No team members listed yet" description="Add executive members in the admin dashboard to display them here." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {members.map((member) => <MemberCard key={member.id} member={member} />)}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
