import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Search, Users, FolderKanban } from 'lucide-react';
import { apiService } from '../../services/api';
import { resolveAssetUrl, truncate } from '../../utils/format';
import { PageHeader, SEO } from '../../components/common';
import { Badge, Card, EmptyState, ErrorState, Input, Pagination, Select, SkeletonCard, STATUS_COLORS } from '../../components/ui';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [projRes, postRes] = await Promise.all([
        apiService.getProjects({ page, limit: 9, search: search || undefined, projectStatus: statusFilter || undefined }),
        page === 1 && !statusFilter ? apiService.getPosts({ type: 'PROJECT', limit: 12, search: search || undefined }) : Promise.resolve({ data: [] }),
      ]);
      const merged = [
        ...(projRes.data || []).map((p) => ({ ...p, _source: 'project' })),
        ...(postRes.data || [])
          .filter((post) => !(projRes.data || []).some((p) => p.title === post.title))
          .map((post) => ({
            id: post.id,
            slug: post.slug,
            title: post.title,
            summary: post.subtitle,
            description: post.content,
            imageUrl: post.imageUrl,
            location: post.location,
            projectStatus: 'COMPLETED',
            _source: 'post',
          })),
      ];
      setProjects(merged);
      setPagination(projRes.meta?.pagination || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [page, statusFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchData();
  };

  return (
    <>
      <SEO title="Projects & Initiatives" description="Community projects and ground operations led by Kalikamai Youth Society." />
      <PageHeader
        badge="Ground Operations"
        title="Projects & Initiatives"
        nepali="हाम्रा परियोजनाहरू"
        subtitle="Discover our ongoing and completed initiatives creating measurable social change across Kalikamai."
      />

      <section className="section-padding bg-slate-50">
        <div className="container-app">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 mb-10">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Search projects by title or location..."
                className="pl-10"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select className="sm:w-52" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
              <option value="">All Statuses</option>
              <option value="ONGOING">Ongoing</option>
              <option value="COMPLETED">Completed</option>
              <option value="PLANNED">Planned</option>
            </Select>
          </form>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => <SkeletonCard key={i} />)}
            </div>
          ) : error ? (
            <ErrorState message={error} onRetry={fetchData} />
          ) : projects.length === 0 ? (
            <EmptyState icon={FolderKanban} title="No projects found" description="Try adjusting your search or filter criteria." />
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((project) => (
                  <Card key={`${project._source}-${project.id}`} hover className="overflow-hidden flex flex-col">
                    <div className="h-52 bg-slate-100 overflow-hidden">
                      {project.imageUrl ? (
                        <img src={resolveAssetUrl(project.imageUrl)} alt={project.title} className="w-full h-full object-cover" loading="lazy" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                          <FolderKanban className="w-12 h-12" />
                        </div>
                      )}
                    </div>
                    <div className="p-6 flex-1 flex flex-col">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <Badge color={STATUS_COLORS[project.projectStatus] || 'emerald'}>
                          {(project.projectStatus || 'PROJECT').replace(/_/g, ' ')}
                        </Badge>
                        {project.beneficiaries ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                            <Users className="w-3.5 h-3.5" /> {project.beneficiaries.toLocaleString()}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 mb-2">{project.title}</h3>
                      {project.location && (
                        <p className="text-xs text-slate-500 inline-flex items-center gap-1 mb-2">
                          <MapPin className="w-3.5 h-3.5 text-sky-500" /> {project.location}
                        </p>
                      )}
                      <p className="text-sm text-slate-600 line-clamp-3 flex-1">
                        {project.summary || truncate(project.description, 120)}
                      </p>
                      {project._source === 'post' && (
                        <Link to={`/news/${project.slug || project.id}`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-sky-600">
                          Read Story <ArrowRight className="w-4 h-4" />
                        </Link>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
              <Pagination pagination={pagination} onPageChange={setPage} />
            </>
          )}
        </div>
      </section>
    </>
  );
}
