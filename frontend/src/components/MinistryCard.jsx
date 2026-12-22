import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function MinistryCard({ image, icon: Icon, title, description, href }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-soft transition duration-500 hover:-translate-y-1.5 hover:shadow-card">
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={image}
          alt={title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/65 via-brand-navy/5 to-transparent" />
        <span className="absolute bottom-4 left-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/95 text-brand-green shadow-lg backdrop-blur">
          <Icon size={22} aria-hidden="true" />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-xl font-semibold text-brand-navy">{title}</h3>
        <p className="mt-2 flex-1 text-sm leading-6 text-ink/65">{description}</p>
        <Link
          to={href}
          className="mt-5 inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand-red transition hover:gap-3"
        >
          Learn more
          <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
