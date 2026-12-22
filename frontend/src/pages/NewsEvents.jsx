import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Clock,
  MapPin,
  Newspaper,
} from 'lucide-react';
import PageHero from '../components/PageHero';
import SectionHeading from '../components/SectionHeading';
import Reveal from '../components/Reveal';
import NewsCard from '../components/NewsCard';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import NewsletterForm from '../components/NewsletterForm';
import useFetch from '../hooks/useFetch';
import { usePageMeta } from '../hooks/usePageMeta';
import { eventDateParts, formatEventDate, paragraphs } from '../utils/format';
import { mediaUrl } from '../services/api';

export default function NewsEvents() {
  usePageMeta(
    'News & Events',
    'News, stories, announcements, and upcoming events from Africa New Life Ministries — Bugesera Branch.',
  );

  const newsRequest = useFetch('/news?limit=60');
  const eventsRequest = useFetch('/events?limit=50');

  const news = newsRequest.data?.news || [];
  const events = eventsRequest.data?.events || [];

  const [category, setCategory] = useState('All');
  const [selectedEvent, setSelectedEvent] = useState(null);

  const categories = useMemo(() => {
    const unique = [...new Set(news.map((article) => article.category).filter(Boolean))];
    return ['All', ...unique];
  }, [news]);

  const filteredNews = category === 'All' ? news : news.filter((article) => article.category === category);

  return (
    <>
      <PageHero
        image="/images/bugesera-community.jpg"
        eyebrow="News & events"
        title="Stay close to what God is doing."
        description="Branch stories, announcements, and upcoming gatherings — updated by the ministry team."
        height="lg"
      >
        <a href="#newsletter" className="btn-primary">
          Get updates by email
          <ArrowRight size={15} aria-hidden="true" />
        </a>
      </PageHero>

      <section className="section">
        <div className="container-x">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Upcoming events"
              title="Gather with the branch."
              lead="Events published here are confirmed by the branch team. Times and venues are shown as provided."
            />
            <Link to="/contact" className="link-arrow shrink-0">
              Ask about events
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10">
            {eventsRequest.loading ? (
              <div className="grid gap-5 lg:grid-cols-2">
                {[1, 2].map((key) => (
                  <div key={key} className="h-64 animate-pulse rounded-3xl bg-brand-sand" />
                ))}
              </div>
            ) : eventsRequest.error ? (
              <EmptyState
                icon={CalendarDays}
                title="Events could not be loaded"
                message={eventsRequest.error}
                action={
                  <button type="button" onClick={eventsRequest.refetch} className="btn-soft">
                    Try again
                  </button>
                }
              />
            ) : events.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-brand-navy/15 bg-white/60 px-6 py-12 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-greenLight text-brand-green">
                  <CalendarDays size={26} aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-display text-2xl font-semibold text-brand-navy">
                  No events are scheduled right now.
                </h3>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-ink/60">
                  New gatherings and community activities will be published here once they are
                  confirmed. Contact the branch to ask about what is coming up.
                </p>
                <Link to="/contact" className="btn-soft mt-6">
                  Contact the branch
                </Link>
              </div>
            ) : (
              <div className="grid gap-5 lg:grid-cols-2">
                {events.map((event, index) => {
                  const parts = eventDateParts(event.date);
                  const image = mediaUrl(event.image);
                  return (
                    <Reveal key={event._id} delay={index * 60}>
                      <article className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-soft transition duration-500 hover:-translate-y-1 hover:shadow-card sm:flex-row">
                        <div className="flex w-full shrink-0 flex-col items-center justify-center gap-1 bg-brand-navy px-5 py-5 text-white sm:w-28 sm:py-8">
                          <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-brand-gold">
                            {parts.month}
                          </span>
                          <span className="font-display text-4xl font-semibold leading-none">{parts.day}</span>
                          <span className="text-[10px] font-semibold tracking-widest text-white/45">
                            {parts.year}
                          </span>
                        </div>

                        {image && (
                          <div className="aspect-[16/9] w-full overflow-hidden sm:aspect-auto sm:w-40">
                            <img
                              src={image}
                              alt={event.title}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                            />
                          </div>
                        )}

                        <div className="flex flex-1 flex-col p-5 sm:p-6">
                          <div className="flex flex-wrap items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.14em]">
                            <span className="text-brand-red">{formatEventDate(event.date)}</span>
                            {event.time && (
                              <span className="inline-flex items-center gap-1.5 text-ink/45">
                                <Clock size={12} aria-hidden="true" />
                                {event.time}
                              </span>
                            )}
                          </div>
                          <h3 className="mt-2 font-display text-xl font-semibold leading-snug text-brand-navy">
                            {event.title}
                          </h3>
                          {event.description && (
                            <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-ink/60">
                              {event.description}
                            </p>
                          )}
                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-brand-navy/5 pt-4">
                            {event.venue ? (
                              <span className="flex items-center gap-1.5 text-xs font-semibold text-ink/55">
                                <MapPin size={13} className="text-brand-green" aria-hidden="true" />
                                {event.venue}
                              </span>
                            ) : (
                              <span className="text-xs text-ink/40">Venue to be confirmed</span>
                            )}
                            <button
                              type="button"
                              onClick={() => setSelectedEvent(event)}
                              className="link-arrow"
                            >
                              Event details
                              <ArrowUpRight size={13} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </article>
                    </Reveal>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-x">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="News & stories"
              title="Latest from Bugesera."
              lead="Announcements, ministry updates, and stories published by the branch team."
            />
            {categories.length > 2 && (
              <div className="flex flex-wrap gap-2">
                {categories.map((item) => {
                  const active = category === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setCategory(item)}
                      aria-pressed={active}
                      className={`rounded-full px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.1em] transition ${
                        active
                          ? 'bg-brand-green text-white'
                          : 'border border-brand-navy/10 bg-white text-brand-navy/60 hover:border-brand-green hover:text-brand-green'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-10">
            {newsRequest.loading ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((key) => (
                  <div key={key} className="h-80 animate-pulse rounded-3xl bg-brand-sand" />
                ))}
              </div>
            ) : newsRequest.error ? (
              <EmptyState
                icon={Newspaper}
                title="News could not be loaded"
                message={newsRequest.error}
                action={
                  <button type="button" onClick={newsRequest.refetch} className="btn-soft">
                    Try again
                  </button>
                }
              />
            ) : filteredNews.length === 0 ? (
              <EmptyState
                icon={Newspaper}
                title={news.length === 0 ? 'Stories are coming soon' : 'No stories in this category yet'}
                message={
                  news.length === 0
                    ? 'The branch is preparing news and stories to share. Subscribe below to be notified when they are published.'
                    : 'Choose another category to keep reading.'
                }
                action={
                  news.length === 0 ? (
                    <a href="#newsletter" className="btn-soft">
                      Stay connected
                    </a>
                  ) : (
                    <button type="button" onClick={() => setCategory('All')} className="btn-soft">
                      Show all stories
                    </button>
                  )
                }
              />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredNews.map((article) => (
                  <NewsCard key={article._id} article={article} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="newsletter" className="scroll-mt-24 pb-20 sm:pb-24">
        <div className="container-x">
          <div className="grid items-center gap-8 rounded-[2rem] bg-brand-navy px-6 py-10 sm:px-10 lg:grid-cols-[1.1fr_0.9fr] lg:px-14">
            <div>
              <span className="eyebrow eyebrow-light">Newsletter</span>
              <h2 className="mt-4 text-balance font-display text-3xl font-semibold text-white">
                Stories delivered with care.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-6 text-white/60">
                Subscribe to receive branch updates and stories of hope. You can ask to be removed at
                any time.
              </p>
            </div>
            <NewsletterForm variant="dark" />
          </div>
        </div>
      </section>

      <Modal
        open={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.title}
        description={selectedEvent ? formatEventDate(selectedEvent.date) : ''}
        size="md"
        footer={
          <Link to="/contact" className="btn-primary btn-sm" onClick={() => setSelectedEvent(null)}>
            Contact the branch
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        }
      >
        {selectedEvent?.image && (
          <img
            src={mediaUrl(selectedEvent.image)}
            alt={selectedEvent.title}
            className="mb-5 aspect-[16/9] w-full rounded-2xl object-cover"
          />
        )}
        <dl className="space-y-3 rounded-2xl bg-brand-cream/70 p-4 text-sm">
          <div className="flex items-start gap-2.5">
            <CalendarDays size={17} className="mt-0.5 shrink-0 text-brand-green" aria-hidden="true" />
            <div>
              <dt className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink/40">Date</dt>
              <dd className="mt-0.5 font-semibold text-brand-navy">{formatEventDate(selectedEvent?.date)}</dd>
            </div>
          </div>
          {selectedEvent?.time && (
            <div className="flex items-start gap-2.5">
              <Clock size={17} className="mt-0.5 shrink-0 text-brand-green" aria-hidden="true" />
              <div>
                <dt className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink/40">Time</dt>
                <dd className="mt-0.5 font-semibold text-brand-navy">{selectedEvent.time}</dd>
              </div>
            </div>
          )}
          <div className="flex items-start gap-2.5">
            <MapPin size={17} className="mt-0.5 shrink-0 text-brand-green" aria-hidden="true" />
            <div>
              <dt className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink/40">Venue</dt>
              <dd className="mt-0.5 font-semibold text-brand-navy">
                {selectedEvent?.venue || 'Venue to be confirmed'}
              </dd>
            </div>
          </div>
        </dl>

        {selectedEvent?.description && (
          <div className="prose-brand mt-5">
            {paragraphs(selectedEvent.description).map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        )}

        {selectedEvent?.registrationInfo && (
          <div className="mt-5 rounded-2xl border border-brand-green/15 bg-brand-greenLight/60 p-4">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-green">
              Registration & information
            </p>
            <p className="mt-2 text-sm leading-6 text-ink/70">{selectedEvent.registrationInfo}</p>
          </div>
        )}
      </Modal>
    </>
  );
}
