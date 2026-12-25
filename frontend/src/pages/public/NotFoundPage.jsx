import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import { SEO } from '../../components/common';
import { Button } from '../../components/ui';

export default function NotFoundPage() {
  return (
    <>
      <SEO title="Page Not Found" />
      <section className="min-h-[80vh] flex items-center justify-center bg-slate-50 px-4 pt-24 pb-16">
        <div className="text-center max-w-lg">
          <p className="text-7xl sm:text-8xl font-extrabold text-sky-500 font-heading">404</p>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-4">Page Not Found</h1>
          <p className="text-slate-600 mt-3 leading-relaxed">
            The page you're looking for might have been moved, renamed, or does not exist.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link to="/"><Button><Home className="w-4 h-4" /> Back to Home</Button></Link>
            <Button variant="outline" onClick={() => window.history.back()}>
              <ArrowLeft className="w-4 h-4" /> Go Back
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
