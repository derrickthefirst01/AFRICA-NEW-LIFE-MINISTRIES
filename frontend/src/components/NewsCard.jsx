import { ArrowUpRight, CalendarDays } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate } from '../utils/format';
import { mediaUrl } from '../services/api';

export default function NewsCard({ article, variant = 'default' }) {
  const image = mediaUrl(article.image) || '/images/hero-boy.jpg';

  if (variant === 'horizontal') {
    return (
      <article className="group grid gap-4 sm:grid-cols-[190px_1fr]">
        <Link to={`/news/${article.slug}`} className="image-frame block aspect-[4/3] bg-brand-sand sm:aspect-auto sm:h-full">
          <img
            src={image}
            alt={article.title}
            loading="lazy"
            decoding="async"
            className="image-zoom"
          />
        </Link>
        <div className="flex min-w-0 flex-col justify-center">
          <div className="flex flex-wrap items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.14em]">
            <span className="text-brand-red">{article.category}</span>
            <span className="flex items-center gap-1.5 text-ink/45">
              <CalendarDays size={12} aria-hidden="true" />
              {formatDate(article.createdAt)}
            </span>
          </div>
          <h3 className="mt-2 font-display text-xl font-semibold leading-snug text-brand-navy">
            <Link to={`/news/${article.slug}`} className="transition hover:text-brand-green">
              {article.title}
            </Link>
          </h3>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-ink/60">{article.description}</p>
          <Link
            to={`/news/${article.slug}`}
            className="link-arrow mt-3"
          >
            Read story
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-soft transition duration-500 hover:-translate-y-1 hover:shadow-card">
      <Link to={`/news/${article.slug}`} className="block aspect-[16/10] overflow-hidden bg-brand-sand">
        <img
          src={image}
          alt={article.title}
          loading="lazy"
          decoding="async"
          className="image-zoom"
        />
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.14em]">
          <span className="text-brand-red">{article.category}</span>
          <span className="flex items-center gap-1.5 text-ink/45">
            <CalendarDays size={12} aria-hidden="true" />
            {formatDate(article.createdAt)}
          </span>
        </div>
        <h3 className="mt-3 font-display text-xl font-semibold leading-snug text-brand-navy">
          <Link to={`/news/${article.slug}`} className="transition hover:text-brand-green">
            {article.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-ink/60">{article.description}</p>
        <Link to={`/news/${article.slug}`} className="link-arrow mt-5">
          Read story
          <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
