import { mediaUrl } from '../services/api';

export default function GalleryCard({ item, onClick, className = '', aspect = 'aspect-[4/3]' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative block w-full overflow-hidden rounded-2xl bg-brand-navy text-left focus:outline-none ${className}`}
      aria-label={`Open photo: ${item.title || 'Gallery photo'}`}
    >
      <div className={`${aspect} w-full overflow-hidden`}>
        <img
          src={mediaUrl(item.imageUrl)}
          alt={item.title || item.description || 'Ministry photograph'}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/85 via-brand-navy/10 to-transparent opacity-90 transition group-hover:from-brand-navy/95" />
      <div className="absolute inset-x-0 bottom-0 p-4">
        <span className="badge bg-brand-green/90 text-white">{item.category}</span>
        <h3 className="mt-2 line-clamp-1 text-sm font-bold text-white">{item.title}</h3>
        {item.description && <p className="mt-1 line-clamp-1 text-xs text-white/60">{item.description}</p>}
      </div>
      <span className="absolute right-3 top-3 flex h-9 w-9 translate-y-1 items-center justify-center rounded-full bg-white/90 text-brand-navy opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </button>
  );
}
