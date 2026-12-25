import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, Eye } from 'lucide-react';
import { apiService } from '../../services/api';
import { formatDate, resolveAssetUrl } from '../../utils/format';
import { SafeHtml, SEO } from '../../components/common';
import { Badge, Button, Card, ErrorState, LoadingScreen, STATUS_COLORS } from '../../components/ui';

export default function NewsDetailPage() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    apiService
      .getPost(id)
      .then((res) => setPost(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="pt-28"><LoadingScreen label="Loading story..." /></div>;
  if (error || !post) {
    return (
      <div className="container-app pt-32 pb-20">
        <ErrorState message={error || 'Story not found'} />
        <div className="text-center mt-6">
          <Link to="/news"><Button variant="outline"><ArrowLeft className="w-4 h-4" /> Back to News</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <SEO title={post.title} description={post.subtitle || post.title} />
      <article className="bg-slate-50 pt-28 pb-20">
        <div className="container-app max-w-4xl">
          <Link to="/news" className="inline-flex items-center gap-2 text-sm font-semibold text-sky-600 hover:text-sky-700 mb-6">
            <ArrowLeft className="w-4 h-4" /> Back to all stories
          </Link>

          <Card className="overflow-hidden">
            {post.imageUrl && (
              <div className="w-full max-h-[480px] overflow-hidden bg-slate-100">
                <img src={resolveAssetUrl(post.imageUrl)} alt={post.title} className="w-full h-full object-cover" />
              </div>
            )}
            <div className="p-6 sm:p-10 md:p-12">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <Badge color={STATUS_COLORS[post.type] || 'sky'}>{post.type}</Badge>
                {post.category && <Badge color="slate">{post.category.name}</Badge>}
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight">{post.title}</h1>
              {post.subtitle && <p className="text-lg text-slate-600 mt-3 leading-relaxed">{post.subtitle}</p>}

              <div className="flex flex-wrap items-center gap-5 text-sm text-slate-500 mt-6 pb-6 border-b border-slate-100">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-sky-500" />
                  {post.eventDate || formatDate(post.publishedAt || post.createdAt)}
                </span>
                {post.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-sky-500" /> {post.location}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-sky-500" /> {post.viewCount || 0} views
                </span>
              </div>

              <div className="mt-8">
                <SafeHtml html={post.content} />
              </div>
            </div>
          </Card>
        </div>
      </article>
    </>
  );
}
