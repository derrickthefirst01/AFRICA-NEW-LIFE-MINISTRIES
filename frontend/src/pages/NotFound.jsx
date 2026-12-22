import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, Home, Search } from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';

export default function NotFound() {
  usePageMeta('Page Not Found', 'The page you are looking for could not be found.');

  return (
    <section className="relative isolate flex min-h-[80vh] items-center overflow-hidden bg-brand-cream pb-20 pt-36">
      <div
        className="absolute inset-0 opacity-[0.05]"
        aria-hidden="true"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 30%, #0E6B45 0, transparent 40%), radial-gradient(circle at 80% 70%, #C41E3A 0, transparent 35%)',
        }}
      />
      <div className="container-x relative z-10">
        <div className="mx-auto max-w-2xl text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-brand-green shadow-card">
            <Compass size={30} aria-hidden="true" />
          </span>
          <p className="mt-8 font-display text-7xl font-semibold leading-none text-brand-green/20 sm:text-8xl">
            404
          </p>
          <h1 className="mt-4 text-balance font-display text-3xl font-semibold text-brand-navy sm:text-4xl">
            This path doesn&apos;t lead anywhere yet.
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-ink/60 sm:text-base">
            The page may have been moved, renamed, or never existed. Let&apos;s get you back to the
            ministry.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/" className="btn-primary">
              <Home size={15} aria-hidden="true" />
              Go home
            </Link>
            <Link to="/contact" className="btn-ghost">
              <ArrowLeft size={15} aria-hidden="true" />
              Contact the branch
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand-navy/45">
            <span className="inline-flex items-center gap-1.5">
              <Search size={13} aria-hidden="true" />
              Try instead
            </span>
            <Link to="/programs" className="transition hover:text-brand-green">
              Programs
            </Link>
            <Link to="/gallery" className="transition hover:text-brand-green">
              Gallery
            </Link>
            <Link to="/news" className="transition hover:text-brand-green">
              News & Events
            </Link>
            <Link to="/give" className="transition hover:text-brand-green">
              Give
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
