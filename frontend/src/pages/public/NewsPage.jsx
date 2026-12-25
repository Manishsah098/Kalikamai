import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Newspaper, Search } from 'lucide-react';
import { apiService } from '../../services/api';
import { formatDate, resolveAssetUrl, truncate } from '../../utils/format';
import { PageHeader, SEO } from '../../components/common';
import { Badge, Card, EmptyState, ErrorState, Input, Pagination, Select, SkeletonCard, STATUS_COLORS } from '../../components/ui';

export default function NewsPage() {
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState('');
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiService.getPosts({
        page,
        limit: 9,
        type: typeFilter || undefined,
        search: search || undefined,
      });
      setPosts(res.data || []);
      setPagination(res.meta?.pagination || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [page, typeFilter]);

  const onSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    load();
  };

  return (
    <>
      <SEO title="News & Updates" description="Latest news, press releases, campaigns, and updates from Kalikamai Youth Society." />
      <PageHeader
        badge="Press & Stories"
        title="News & Updates"
        nepali="समाचार र अपडेटहरू"
        subtitle="Stay informed with our latest community campaigns, trainings, events, and announcements."
      />

      <section className="section-padding bg-slate-50">
        <div className="container-app">
          <form onSubmit={onSearchSubmit} className="flex flex-col sm:flex-row gap-3 mb-10">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Search news and stories..."
                className="pl-10"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select className="sm:w-52" value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}>
              <option value="">All Categories</option>
              <option value="NEWS">News</option>
              <option value="PROJECT">Projects</option>
              <option value="IMPACT">Impact Stories</option>
              <option value="WORK">Our Work</option>
            </Select>
          </form>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => <SkeletonCard key={i} />)}
            </div>
          ) : error ? (
            <ErrorState message={error} onRetry={load} />
          ) : posts.length === 0 ? (
            <EmptyState icon={Newspaper} title="No news posts found" description="Try clearing your search or category filter." />
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {posts.map((post) => (
                  <Card key={post.id} hover className="overflow-hidden flex flex-col">
                    <Link to={`/news/${post.slug || post.id}`} className="block h-52 bg-slate-100 overflow-hidden">
                      {post.imageUrl ? (
                        <img src={resolveAssetUrl(post.imageUrl)} alt={post.title} className="w-full h-full object-cover" loading="lazy" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300"><Newspaper className="w-12 h-12" /></div>
                      )}
                    </Link>
                    <div className="p-6 flex-1 flex flex-col">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <Badge color={STATUS_COLORS[post.type] || 'sky'}>{post.type}</Badge>
                        <span className="text-xs text-slate-400">{post.eventDate || formatDate(post.publishedAt || post.createdAt)}</span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 line-clamp-2 mb-2">{post.title}</h3>
                      <p className="text-sm text-slate-600 line-clamp-3 flex-1">{post.subtitle || truncate(post.content, 120)}</p>
                      <Link to={`/news/${post.slug || post.id}`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-sky-600">
                        Read Story <ArrowRight className="w-4 h-4" />
                      </Link>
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
