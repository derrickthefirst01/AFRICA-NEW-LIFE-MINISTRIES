import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Camera, Images } from 'lucide-react';
import PageHero from '../components/PageHero';
import GalleryCard from '../components/GalleryCard';
import Lightbox from '../components/Lightbox';
import EmptyState from '../components/EmptyState';
import Loading from '../components/Loading';
import useFetch from '../hooks/useFetch';
import { usePageMeta } from '../hooks/usePageMeta';

export default function Gallery() {
  usePageMeta(
    'Gallery',
    'Photos of learning, worship, care, and community life from Africa New Life Ministries — Bugesera Branch.',
  );

  const { data, loading, error, refetch } = useFetch('/gallery?limit=100');
  const [category, setCategory] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const items = data?.items || [];

  const categories = useMemo(() => {
    const unique = [...new Set(items.map((item) => item.category).filter(Boolean))];
    return ['All', ...unique];
  }, [items]);

  const filtered = category === 'All' ? items : items.filter((item) => item.category === category);

  const navigateLightbox = useCallback(
    (delta) => {
      setLightboxIndex((current) => {
        if (current === null || filtered.length === 0) return current;
        return (current + delta + filtered.length) % filtered.length;
      });
    },
    [filtered.length],
  );

  function chooseCategory(next) {
    setCategory(next);
    setLightboxIndex(null);
  }

  return (
    <>
      <PageHero
        image="/images/children-strip.jpg"
        eyebrow="Gallery"
        title="Moments from the life of the branch."
        description="Learning, worship, care, and community — a window into the work and the people of Bugesera."
        height="lg"
      >
        <Link to="/news" className="btn-outline">
          Read the latest stories
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </PageHero>

      <section className="section">
        <div className="container-x">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="eyebrow">Photo journal</span>
              <h2 className="mt-4 section-title">Life in Bugesera.</h2>
              <p className="section-lead">
                Ministry photographs from the branch and the wider Africa New Life family. Select a
                photo to view it larger.
              </p>
            </div>
            <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-ink/40">
              <Camera size={14} aria-hidden="true" />
              {filtered.length} {filtered.length === 1 ? 'photo' : 'photos'}
            </p>
          </div>

          {categories.length > 2 && (
            <div className="mt-8 flex flex-wrap gap-2">
              {categories.map((item) => {
                const active = category === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => chooseCategory(item)}
                    aria-pressed={active}
                    className={`rounded-full px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.12em] transition ${
                      active
                        ? 'bg-brand-green text-white shadow-md shadow-brand-green/20'
                        : 'border border-brand-navy/10 bg-white text-brand-navy/65 hover:border-brand-green hover:text-brand-green'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-10">
            {loading ? (
              <Loading label="Loading photos…" />
            ) : error ? (
              <EmptyState
                icon={Images}
                title="The gallery could not be loaded"
                message={error}
                action={
                  <button type="button" onClick={refetch} className="btn-soft">
                    Try again
                  </button>
                }
              />
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={Images}
                title={items.length === 0 ? 'Photos are on the way' : 'No photos in this category yet'}
                message={
                  items.length === 0
                    ? 'The branch is preparing photographs to share. Please check back soon.'
                    : 'Choose another category to keep exploring.'
                }
                action={
                  items.length > 0 ? (
                    <button type="button" onClick={() => chooseCategory('All')} className="btn-soft">
                      Show all photos
                    </button>
                  ) : null
                }
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((item, index) => (
                  <GalleryCard
                    key={item._id}
                    item={item}
                    onClick={() => setLightboxIndex(index)}
                    className={index === 0 && filtered.length > 4 ? 'sm:col-span-2' : ''}
                    aspect={index === 0 && filtered.length > 4 ? 'aspect-[16/9]' : 'aspect-[4/3]'}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="mt-14 rounded-3xl border border-brand-navy/5 bg-white p-7 shadow-soft sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-2xl font-semibold text-brand-navy">
                  See something that moves you?
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-ink/60">
                  Every photo represents a child, a family, or a community the branch is walking
                  with. Learn how you can be part of the story.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <Link to="/child-sponsorship" className="btn-primary">
                  Sponsor a child
                </Link>
                <Link to="/contact" className="btn-ghost">
                  Contact us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Lightbox
        items={filtered}
        index={lightboxIndex}
        onNavigate={navigateLightbox}
        onClose={() => setLightboxIndex(null)}
      />
    </>
  );
}
