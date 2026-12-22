import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import PageHero from '../components/PageHero';
import SectionHeading from '../components/SectionHeading';
import Reveal from '../components/Reveal';
import EmptyState from '../components/EmptyState';
import Loading from '../components/Loading';
import Modal from '../components/Modal';
import useFetch from '../hooks/useFetch';
import { usePageMeta } from '../hooks/usePageMeta';
import { mediaUrl } from '../services/api';
import { paragraphs } from '../utils/format';

const PRINCIPLES = [
  {
    icon: Users,
    title: 'Relationship first',
    text: 'Programs are built with the community, not simply delivered to it.',
  },
  {
    icon: HeartHandshake,
    title: 'Whole-person care',
    text: 'Education, health, faith, and family support are connected by design.',
  },
  {
    icon: ShieldCheck,
    title: 'Careful stewardship',
    text: 'Every resource is managed with integrity and reported honestly.',
  },
];

export default function Programs() {
  usePageMeta(
    'Programs',
    'Explore the education, church, health, and community development programs of Africa New Life Ministries — Bugesera Branch.',
  );

  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState(null);
  const { data, loading, error, refetch } = useFetch('/programs?limit=100');

  const programs = data?.programs || [];
  const categories = useMemo(() => {
    const unique = [...new Set(programs.map((program) => program.category).filter(Boolean))];
    return ['All', ...unique];
  }, [programs]);

  const filtered = category === 'All' ? programs : programs.filter((program) => program.category === category);

  return (
    <>
      <PageHero
        image="/images/ministry-education.jpg"
        eyebrow="Programs"
        title="Programs that meet real needs."
        description="Education, church ministry, health care, and community development — practical expressions of God's love in Bugesera."
        height="lg"
      >
        <div className="flex flex-wrap gap-3">
          <Link to="/child-sponsorship" className="btn-primary">
            Sponsor a child
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link to="/contact" className="btn-outline">
            Ask about a program
          </Link>
        </div>
      </PageHero>

      <section className="section">
        <div className="container-x">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              eyebrow="What we run"
              title="Care in action, across the community."
              lead="Browse current programs published by the branch. Each one exists to help children and families flourish."
            />
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink/40">
              {filtered.length} {filtered.length === 1 ? 'program' : 'programs'}
              {category !== 'All' ? ` in ${category}` : ''}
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
                    onClick={() => setCategory(item)}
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
              <Loading label="Loading programs…" />
            ) : error ? (
              <EmptyState
                title="Programs could not be loaded"
                message={error}
                action={
                  <button type="button" onClick={refetch} className="btn-soft">
                    Try again
                  </button>
                }
              />
            ) : filtered.length === 0 ? (
              <EmptyState
                title={programs.length === 0 ? 'Programs are being prepared' : 'No programs in this category yet'}
                message={
                  programs.length === 0
                    ? 'The branch team is preparing program information for publication. Please check back soon.'
                    : 'Try another category, or contact the branch to learn what is currently available.'
                }
                action={
                  programs.length === 0 ? (
                    <Link to="/contact" className="btn-soft">
                      Contact the branch
                    </Link>
                  ) : (
                    <button type="button" onClick={() => setCategory('All')} className="btn-soft">
                      Show all programs
                    </button>
                  )
                }
              />
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {filtered.map((program, index) => (
                  <Reveal key={program._id} delay={index * 60}>
                    <article className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-soft transition duration-500 hover:-translate-y-1 hover:shadow-card">
                      <button
                        type="button"
                        onClick={() => setSelected(program)}
                        className="relative block aspect-[16/9] overflow-hidden bg-brand-sand text-left"
                        aria-label={`View details for ${program.title}`}
                      >
                        {program.image ? (
                          <img
                            src={mediaUrl(program.image)}
                            alt={program.title}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center bg-brand-greenLight text-brand-green">
                            <Sparkles size={30} aria-hidden="true" />
                          </span>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/60 via-transparent to-transparent" />
                        <span className="absolute left-4 top-4 badge bg-white/95 text-brand-green shadow-sm">
                          {program.category}
                        </span>
                        {program.featured && (
                          <span className="absolute right-4 top-4 badge bg-brand-gold text-brand-navy shadow-sm">
                            <Sparkles size={11} aria-hidden="true" />
                            Featured
                          </span>
                        )}
                      </button>

                      <div className="flex flex-1 flex-col p-6">
                        <h2 className="font-display text-2xl font-semibold leading-snug text-brand-navy">
                          {program.title}
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-ink/65">{program.summary}</p>
                        <div className="mt-5 flex items-center justify-between gap-4 border-t border-brand-navy/5 pt-4">
                          <button
                            type="button"
                            onClick={() => setSelected(program)}
                            className="link-arrow"
                          >
                            View program details
                            <ArrowUpRight size={14} aria-hidden="true" />
                          </button>
                          <Link
                            to="/contact"
                            className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-ink/40 transition hover:text-brand-red"
                          >
                            Ask a question
                          </Link>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-x">
          <SectionHeading
            align="center"
            eyebrow="Our approach"
            title="Programs shaped by relationship."
            lead="Lasting change is not a project — it is a partnership. These commitments shape every program the branch runs."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-3">
            {PRINCIPLES.map((item, index) => (
              <Reveal key={item.title} delay={index * 80}>
                <article className="h-full rounded-3xl border border-brand-navy/5 bg-brand-cream/50 p-7">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand-green shadow-sm">
                    <item.icon size={22} aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-semibold text-brand-navy">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-ink/60">{item.text}</p>
                </article>
              </Reveal>
            ))}
          </div>

          <div className="mt-12 rounded-3xl bg-brand-greenLight/70 p-6 sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-2xl font-semibold text-brand-navy">
                  Not sure where to start?
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-ink/65">
                  Tell the branch team what you care about most. They can help you find the program or
                  giving option that fits.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <Link to="/contact" className="btn-primary">
                  Contact us
                </Link>
                <Link to="/give" className="btn-ghost">
                  Give now
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title}
        description={selected?.category}
        size="lg"
        footer={
          <>
            <Link to="/contact" className="btn-ghost btn-sm" onClick={() => setSelected(null)}>
              Ask about this program
            </Link>
            <Link to="/give" className="btn-primary btn-sm" onClick={() => setSelected(null)}>
              Support this work
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </>
        }
      >
        {selected?.image && (
          <img
            src={mediaUrl(selected.image)}
            alt={selected.title}
            className="mb-5 aspect-[16/9] w-full rounded-2xl object-cover"
          />
        )}
        {selected?.summary && (
          <p className="font-display text-lg leading-relaxed text-brand-navy">{selected.summary}</p>
        )}
        <div className="prose-brand mt-4">
          {paragraphs(selected?.description).map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
        <ul className="mt-5 flex flex-wrap gap-3">
          {['Published by the branch', 'Community-rooted', 'Carefully stewarded'].map((item) => (
            <li
              key={item}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-greenLight px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-brand-green"
            >
              <Check size={11} strokeWidth={3} aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </Modal>
    </>
  );
}
