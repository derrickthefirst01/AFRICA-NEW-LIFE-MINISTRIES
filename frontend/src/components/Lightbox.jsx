import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { mediaUrl } from '../services/api';

export default function Lightbox({ items, index, onNavigate, onClose }) {
  const isOpen = index !== null && index >= 0 && index < items.length;
  const item = isOpen ? items[index] : null;

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft') onNavigate(-1);
      if (event.key === 'ArrowRight') onNavigate(1);
    };

    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose, onNavigate]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[150] flex items-center justify-center bg-brand-navy/95 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={item.title || 'Photo preview'}
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        autoFocus
        className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white hover:text-brand-navy"
        aria-label="Close photo preview"
      >
        <X size={22} />
      </button>

      {items.length > 1 && (
        <div className="absolute left-4 top-1/2 z-10 flex -translate-y-1/2 sm:left-6">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onNavigate(-1);
            }}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white hover:text-brand-navy"
            aria-label="Previous photo"
          >
            <ChevronLeft size={24} />
          </button>
        </div>
      )}

      {items.length > 1 && (
        <div className="absolute right-4 top-1/2 z-10 flex -translate-y-1/2 sm:right-6">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onNavigate(1);
            }}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white hover:text-brand-navy"
            aria-label="Next photo"
          >
            <ChevronRight size={24} />
          </button>
        </div>
      )}

      <div
        className="max-h-[92vh] w-full max-w-5xl overflow-hidden rounded-2xl bg-brand-navy shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex max-h-[72vh] items-center justify-center bg-black/40">
          <img
            src={mediaUrl(item.imageUrl || item.image)}
            alt={item.title || item.description || 'Gallery photograph'}
            className="max-h-[72vh] w-auto max-w-full object-contain"
          />
        </div>
        <div className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-brand-gold">
              {item.category || 'Gallery'}
            </p>
            <h3 className="mt-1 truncate font-display text-lg font-semibold text-white">
              {item.title || 'Untitled photo'}
            </h3>
            {item.description && <p className="mt-1 text-sm leading-6 text-white/60">{item.description}</p>}
          </div>
          <span className="shrink-0 text-xs font-bold tabular-nums text-white/45">
            {index + 1} / {items.length}
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
}
