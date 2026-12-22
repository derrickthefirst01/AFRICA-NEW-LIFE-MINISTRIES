import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Check,
  Clock,
  Link2,
  Newspaper,
  UserRound,
} from 'lucide-react';
import PageHero from '../components/PageHero';
import SectionHeading from '../components/SectionHeading';
import NewsCard from '../components/NewsCard';
import EmptyState from '../components/EmptyState';
import Loading from '../components/Loading';
import NewsletterForm from '../components/NewsletterForm';
import useFetch from '../hooks/useFetch';
import { usePageMeta } from '../hooks/usePageMeta';
import { useToast } from '../context/ToastContext';
import { formatDate, paragraphs, readingTime } from '../utils/format';
import { mediaUrl } from '../services/api';

export default function NewsDetail() {
  const { slug } = useParams();
  const toast = useToast();
  const { data, loading, error } = useFetch(slug ? `/news/${slug}` : null);
  const relatedRequest = useFetch('/news?limit=4');

  const [copied, setCopied] = useState(false);
  const article = data?.article;

  usePageMeta(
    article?.title || 'News',
    article?.description || 'A story from Africa New Life Ministries — Bugesera Branch.',
  );

  const related = (relatedRequest.data?.news || [])
    .filter((item) => item.slug !== slug)
    .slice(0, 3);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success('Article link copied.');
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error('The link could not be copied. Please copy it from your browser.');
    }
  }

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-brand-cream pt-24">
        <Loading full label="Loading the story…" />
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="bg-brand-cream pb-20 pt-36">
        <div className="container-x max-w-3xl">
          <EmptyState
            icon={Newspaper}
            title="This story could not be found"
            message={error || 'The article may have been moved or unpublished. Browse all news to find something else.'}
            action={
              <Link to="/news" className="btn-primary">
                Back to news & events
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHero
        image={article.image ? mediaUrl(article.image) : '/images/bugesera-community.jpg'}
        eyebrow={article.category || 'News & stories'}
        title={article.title}
        description={article.description}
        height="lg"
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[11px] font-bold uppercase tracking-[0.14em] text-white/70">
          <span className="inline-flex items-center gap-2">
            <CalendarDays size={14} className="text-brand-gold" aria-hidden="true" />
            {formatDate(article.createdAt)}
          </span>
          <span className="inline-flex items-center gap-2">
            <Clock size={14} className="text-brand-gold" aria-hidden="true" />
            {readingTime(article.content || article.description)} min read
          </span>
          {article.author && (
            <span className="inline-flex items-center gap-2">
              <UserRound size={14} className="text-brand-gold" aria-hidden="true" />
              {article.author}
            </span>
          )}
        </div>
      </PageHero>

      <section className="section">
        <div className="container-x max-w-4xl">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/news"
              className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand-navy/55 transition hover:text-brand-green"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              All news & events
            </Link>
            <button
              type="button"
              onClick={copyLink}
              className="inline-flex items-center gap-2 rounded-full border border-brand-navy/10 bg-white px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.12em] text-brand-navy/70 transition hover:border-brand-green hover:text-brand-green"
            >
              {copied ? (
                <Check size={14} className="text-brand-green" aria-hidden="true" />
              ) : (
                <Link2 size={14} aria-hidden="true" />
              )}
              {copied ? 'Link copied' : 'Copy link'}
            </button>
          </div>

          <article className="rounded-3xl bg-white p-6 shadow-card sm:p-10">
            <div className="prose-brand max-w-none text-[16px] leading-8">
              {paragraphs(article.content || article.description).map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            {article.author && (
              <div className="mt-10 flex items-center gap-4 border-t border-brand-navy/10 pt-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-greenLight text-brand-green">
                  <UserRound size={20} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink/40">
                    Published by
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-brand-navy">{article.author}</p>
                </div>
              </div>
            )}
          </article>
        </div>
      </section>

      {related.length > 0 && (
        <section className="pb-16">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading eyebrow="Keep reading" title="More from the branch." />
              <Link to="/news" className="link-arrow">
                All stories
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <NewsCard key={item._id} article={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="pb-20 sm:pb-24">
        <div className="container-x">
          <div className="grid items-center gap-8 rounded-[2rem] bg-brand-navy px-6 py-10 sm:px-10 lg:grid-cols-[1.1fr_0.9fr] lg:px-14">
            <div>
              <span className="eyebrow eyebrow-light">Stay connected</span>
              <h2 className="mt-4 text-balance font-display text-3xl font-semibold text-white">
                More stories, directly to you.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-6 text-white/60">
                Receive branch updates and stories of hope by email. You can unsubscribe whenever you
                wish.
              </p>
            </div>
            <NewsletterForm variant="dark" />
          </div>
        </div>
      </section>
    </>
  );
}
