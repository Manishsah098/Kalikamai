import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Target,
  Eye,
  Heart,
  Users,
  Briefcase,
  CheckCircle2,
  Info,
  Newspaper,
  Code2,
} from 'lucide-react';
import { apiService } from '../../services/api';
import { ORG_INFO, LEADERSHIP_MESSAGES } from '../../utils/constants';
import { resolveAssetUrl, truncate } from '../../utils/format';
import { SEO } from '../../components/common';
import { Badge, Button, Card, SkeletonCard, STATUS_COLORS } from '../../components/ui';
import { VolunteerModal } from '../../components/forms';

export default function HomePage() {
  const [posts, setPosts] = useState([]);
  const [vacancies, setVacancies] = useState([]);
  const [stats, setStats] = useState({
    experienceYears: 2,
    programsAndProjects: 10,
    districtReaches: 6,
    awardsAndAccreditations: 5,
  });
  const [loading, setLoading] = useState(true);
  const [volunteerOpen, setVolunteerOpen] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      apiService.getPosts({ type: 'NEWS,PROJECT', limit: 6 }),
      apiService.getVacancies({ limit: 5 }),
      apiService.getPublicStats(),
    ]).then(([postsRes, vacRes, statsRes]) => {
      if (!active) return;
      if (postsRes.status === 'fulfilled') setPosts(postsRes.value.data || []);
      if (vacRes.status === 'fulfilled') setVacancies(vacRes.value.data || []);
      if (statsRes.status === 'fulfilled' && statsRes.value.data) setStats(statsRes.value.data);
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  return (
    <>
      <SEO description="Kalikamai Youth Society — youth-led NGO in Kalikamai RM-02 (Bhedihari), Parsa, Nepal empowering youth and transforming communities." />

      {/* Hero Section */}
      <section className="relative min-h-[92vh] flex items-center justify-center pt-24 pb-16 overflow-hidden">
        <img
          src={ORG_INFO.heroImage}
          alt="Kalikamai Youth Society community action"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/75 to-slate-900/50" />
        <div className="container-app relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="glass-card rounded-3xl p-8 sm:p-12 md:p-14 max-w-4xl mx-auto"
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-amber-400/20 border border-amber-300/30 text-amber-300 text-xs sm:text-sm font-bold uppercase tracking-widest mb-5">
              {ORG_INFO.registration}
            </span>
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-amber-400 leading-tight drop-shadow">
              {ORG_INFO.nepaliTagline}
            </h1>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mt-3 leading-snug">
              Empowering Youth, Transforming Communities.
            </h2>
            <p className="text-slate-200/90 text-base sm:text-lg max-w-2xl mx-auto mt-5 leading-relaxed">
              Since our inception, we have believed that small steps taken together lead to lasting change. Join us in building an empowered, equitable future for Parsa and beyond.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link to="/work">
                <Button variant="primary" size="lg">
                  Explore Our Work <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link to="/impact">
                <Button variant="outline-light" size="lg">
                  See Our Impact
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Mission, Vision, Impact Triad */}
      <section className="section-padding bg-slate-50 pb-28">
        <div className="container-app grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card hover className="p-8">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mb-5">
              <Target className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-900">
              हाम्रो अभियान <span className="block text-sm font-semibold text-slate-500 mt-0.5">Our Mission</span>
            </h3>
            <p className="text-slate-600 leading-relaxed mt-4">
              Kalikamai Youth Society empowers disenfranchised communities in Nepal to achieve sustainable development and social justice through collaborative, community-led solutions.
            </p>
          </Card>

          <Card hover className="p-8">
            <div className="w-14 h-14 rounded-2xl bg-sky-50 text-sky-500 flex items-center justify-center mb-5">
              <Eye className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-900">
              हाम्रो दृष्टि <span className="block text-sm font-semibold text-slate-500 mt-0.5">Our Vision</span>
            </h3>
            <p className="text-slate-600 leading-relaxed mt-4">
              A Nepal where every youth has the skills, opportunity, and platform to contribute meaningfully to an empowered, self-reliant, and equitable society.
            </p>
          </Card>

          <Card hover className="p-8 flex flex-col items-center text-center">
            <img
              src="/assets/education.png"
              alt="Our community impact"
              className="w-24 h-24 rounded-full object-cover shadow-md ring-4 ring-sky-100 mb-4"
            />
            <h3 className="text-2xl font-extrabold text-slate-900">Our Impact</h3>
            <p className="text-slate-600 text-sm leading-relaxed mt-2 mb-5">
              Delivering high-impact grassroots initiatives in healthcare, child protection, literacy, anti-dowry justice, and sustainability.
            </p>
            <Link to="/impact">
              <Button variant="secondary" size="sm">Read More</Button>
            </Link>
          </Card>
        </div>
      </section>

      {/* Stats Pill */}
      <section className="relative z-20 -mt-16 px-4">
        <div className="max-w-5xl mx-auto bg-slate-900 rounded-3xl p-8 md:p-12 shadow-2xl border border-slate-700/60 grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          {[
            { value: stats.experienceYears, label: 'Experience Years', suffix: '+' },
            { value: stats.programsAndProjects, label: 'Programs & Projects', suffix: '+' },
            { value: stats.districtReaches, label: 'District Reaches', suffix: '' },
            { value: stats.awardsAndAccreditations, label: 'Awards & Honors', suffix: '+' },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-4xl md:text-5xl font-extrabold text-amber-400 font-heading">
                {stat.value}{stat.suffix}
              </p>
              <p className="text-xs sm:text-sm uppercase tracking-wider font-semibold text-slate-200 mt-2">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Latest News & Projects */}
      <section className="section-padding bg-white">
        <div className="container-app">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-sky-500">Latest Stories</span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-1">
                समाचार र अपडेटहरू <span className="text-lg font-medium text-slate-500">(News & Updates)</span>
              </h2>
            </div>
            <Link to="/news">
              <Button variant="outline" size="sm">
                View All <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
            </div>
          ) : posts.length === 0 ? (
            <Card className="p-10 text-center text-slate-500">
              <Newspaper className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p>Connect the backend API to display the latest published news and projects.</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => (
                <Card key={post.id} hover className="overflow-hidden flex flex-col">
                  <Link to={`/news/${post.slug || post.id}`} className="block h-52 bg-slate-100 overflow-hidden">
                    {post.imageUrl ? (
                      <img
                        src={resolveAssetUrl(post.imageUrl)}
                        alt={post.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300">
                        <Newspaper className="w-12 h-12" />
                      </div>
                    )}
                  </Link>
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <Badge color={STATUS_COLORS[post.type] || 'sky'}>{post.type}</Badge>
                      {post.eventDate && <span className="text-xs text-slate-400">{post.eventDate}</span>}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 line-clamp-2 mb-2">{post.title}</h3>
                    <p className="text-sm text-slate-500 line-clamp-2 flex-1">
                      {post.subtitle || truncate(post.content, 110)}
                    </p>
                    <Link
                      to={`/news/${post.slug || post.id}`}
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-sky-600 hover:text-sky-700"
                    >
                      Read More <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Leadership Messages / Testimonials */}
      <section className="section-padding bg-slate-50">
        <div className="container-app">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-sky-500">Leadership Messages</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-1">
              हाम्रो संस्थाको लागि उत्कृष्ट सन्देशहरू
            </h2>
            <p className="text-slate-500 mt-2">Guiding words from the founders and executive leadership of Kalikamai Youth Society.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {LEADERSHIP_MESSAGES.map((msg) => (
              <Card key={msg.name} className="p-8 flex flex-col">
                <div className="flex items-center gap-4 mb-5">
                  <img
                    src={msg.image}
                    alt={msg.name}
                    className="w-16 h-16 rounded-full object-cover ring-4 ring-sky-100 shrink-0"
                  />
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{msg.name}</h3>
                    <p className="text-sm font-medium text-sky-600">{msg.role}</p>
                  </div>
                </div>
                <p className="text-slate-600 italic leading-relaxed flex-1">"{msg.quote}"</p>
                <div className="mt-6">
                  <Link to={msg.link}>
                    <Button variant="ghost" size="sm" className="text-sky-600 hover:text-sky-700 px-0 hover:bg-transparent">
                      {msg.linkLabel} <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Organizational Identity Banner */}
      <section className="relative py-20 bg-slate-900 overflow-hidden">
        <img
          src="/assets/education.png"
          alt="We are Kalikamai Youth Society"
          className="absolute right-0 top-0 h-full w-full md:w-2/3 object-cover opacity-35 md:opacity-55"
        />
        <div className="container-app relative z-10">
          <div className="max-w-xl bg-amber-400 text-slate-900 rounded-3xl p-8 md:p-12 shadow-2xl">
            <h2 className="text-3xl md:text-4xl font-extrabold leading-tight">
              हामी कालिकामाई युवा समाज हौं
              <span className="block text-lg font-semibold text-slate-800/80 mt-2">(We are Kalikamai Youth Society)</span>
            </h2>
            <p className="mt-4 text-base md:text-lg font-medium text-slate-800 leading-relaxed">
              We empower children, young girls, women, and youth through community-based efforts, addressing diverse needs and building economic opportunity and social justice.
            </p>
            <div className="mt-6">
              <Link to="/about">
                <Button variant="dark">Discover Our Story <ArrowRight className="w-4 h-4" /></Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Careers / Vacancies Spotlight */}
      <section className="section-padding bg-slate-50">
        <div className="container-app">
          <Card className="p-8 md:p-12 grid grid-cols-1 lg:grid-cols-5 gap-8 items-center">
            <div className="lg:col-span-3">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky-500">
                <Briefcase className="w-4 h-4" /> Join Our Organization
              </span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-2">
                रोजगारी अवसरहरू <span className="text-lg font-medium text-slate-500">(Careers & Openings)</span>
              </h2>
              <p className="text-slate-600 text-base md:text-lg leading-relaxed mt-4">
                If you are passionate about social justice, sustainable development, and youth empowerment in Nepal, explore our current career openings or join us as a community volunteer.
              </p>
            </div>
            <div className="lg:col-span-2 bg-slate-900 text-white rounded-2xl p-7 shadow-xl">
              {vacancies.length === 0 ? (
                <>
                  <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                    <Info className="w-7 h-7 text-amber-400 shrink-0" />
                    <h3 className="text-lg font-bold text-amber-400">No Vacancy Available</h3>
                  </div>
                  <p className="text-sm text-slate-300 mt-4 leading-relaxed">
                    We don't have paid openings at the moment, but we always welcome passionate volunteers!
                  </p>
                  <Button variant="secondary" className="w-full mt-5" onClick={() => setVolunteerOpen(true)}>
                    Join as a Volunteer
                  </Button>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                    <CheckCircle2 className="w-7 h-7 text-emerald-400 shrink-0" />
                    <h3 className="text-lg font-bold text-emerald-400">We Are Hiring!</h3>
                  </div>
                  <p className="text-4xl font-extrabold text-amber-400 mt-4 font-heading">{vacancies.length}</p>
                  <p className="text-sm font-semibold text-slate-200 mt-1">Open Position(s) Available</p>
                  <Link to="/vacancies">
                    <Button variant="primary" className="w-full mt-5">
                      Explore & Apply <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </Card>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20 bg-gradient-to-br from-sky-600 to-slate-900 text-white text-center">
        <div className="container-app max-w-3xl">
          <h2 className="text-3xl md:text-4xl font-extrabold text-white">Your Little Step Can Make a Huge Impact!</h2>
          <p className="text-sky-100 text-base md:text-lg mt-4">
            Support our grassroots causes as a donor, partner, or active community volunteer.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link to="/donate">
              <Button variant="secondary" size="lg"><Heart className="w-5 h-5" /> Donate Now</Button>
            </Link>
            <Button variant="outline-light" size="lg" onClick={() => setVolunteerOpen(true)}>
              <Users className="w-5 h-5" /> Become a Volunteer
            </Button>
          </div>
        </div>
      </section>

      {/* Developer Credit Banner */}
      <section className="py-12 bg-slate-100 border-t border-slate-200">
        <div className="container-app flex flex-col sm:flex-row items-center justify-center gap-6 text-center sm:text-left">
          <img
            src={ORG_INFO.developer.photo}
            alt={ORG_INFO.developer.name}
            className="w-20 h-20 rounded-full object-cover object-top ring-4 ring-sky-500/40 bg-white shadow-md"
          />
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-sky-600 inline-flex items-center gap-1.5">
              <Code2 className="w-3.5 h-3.5" /> Engineered & Designed By
            </p>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">{ORG_INFO.developer.name}</h3>
            <p className="text-sm text-slate-600">Founder of {ORG_INFO.developer.company} • {ORG_INFO.developer.role}</p>
          </div>
          <Link to="/developer" className="sm:ml-6">
            <Button variant="outline" size="sm">Developer Profile</Button>
          </Link>
        </div>
      </section>

      <VolunteerModal open={volunteerOpen} onClose={() => setVolunteerOpen(false)} />
    </>
  );
}
