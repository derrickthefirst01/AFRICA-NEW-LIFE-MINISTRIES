import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Gift,
  GraduationCap,
  HandHeart,
  HeartPulse,
  MapPin,
  Quote,
  Share2,
  Sprout,
  Users,
  Wrench,
} from 'lucide-react';
import Hero from '../components/Hero';
import Reveal from '../components/Reveal';
import SectionHeading from '../components/SectionHeading';
import MinistryCard from '../components/MinistryCard';
import ImpactSection from '../components/ImpactSection';
import GalleryCard from '../components/GalleryCard';
import GalleryLightbox from '../components/Lightbox';
import NewsCard from '../components/NewsCard';
import EmptyState from '../components/EmptyState';
import SocialLinks from '../components/SocialLinks';
import { useSiteSettings } from '../context/SiteSettingsContext';
import useFetch from '../hooks/useFetch';
import { usePageMeta } from '../hooks/usePageMeta';
import { eventDateParts } from '../utils/format';

const PILLARS = [
  {
    title: 'Education & Child Sponsorship',
    description:
      'School fees, materials, mentoring, and encouragement that help children stay in school and discover their God-given potential.',
    image: '/images/hero-boy.jpg',
    icon: GraduationCap,
    href: '/child-sponsorship',
  },
  {
    title: 'Church Ministry',
    description:
      'Worship, discipleship, prayer, and pastoral care through New Life Bible Church in Bugesera.',
    image: '/images/youth-group.jpg',
    icon: BookOpen,
    href: '/our-ministry',
  },
  {
    title: 'Health & Care',
    description:
      'Preventive care, community health checks, health education, and practical support for families.',
    image: '/images/health-check.jpg',
    icon: HeartPulse,
    href: '/programs',
  },
  {
    title: 'Community Development',
    description:
      'Food and household support, agricultural projects, and opportunities for families to build sustainable livelihoods.',
    image: '/images/garden-children.jpg',
    icon: Sprout,
    href: '/programs',
  },
];

const TIMELINE = [
  {
    year: '2011',
    title: 'A request to serve',
    text: 'The Government of Rwanda asks Africa New Life to manage a school built by UNICEF that had never opened.',
  },
  {
    year: 'January 2012',
    title: 'The school opens',
    text: 'Africa New Life opens the school in Bugesera with more than 300 sponsored students.',
  },
  {
    year: 'September 2012',
    title: 'A church is planted',
    text: 'New Life Bible Church in Bugesera holds its first service outdoors under a tent.',
  },
  {
    year: 'Fall 2015',
    title: 'A home for worship',
    text: 'The church building is completed, and ministry continues to grow across the community.',
  },
  {
    year: 'Today',
    title: 'A thriving community',
    text: 'More than 1,700 students are sponsored in the community, and Bugesera teachers have been featured on national television as an example of best practices.',
  },
];

const WAYS = [
  {
    icon: HandHeart,
    title: 'Pray with us',
    text: 'Join us in praying for children, families, and the Bugesera community.',
    to: '/contact',
    cta: 'Share a prayer request',
  },
  {
    icon: GraduationCap,
    title: 'Sponsor a child',
    text: 'Help a child stay in school with fees, materials, mentoring, and care.',
    to: '/child-sponsorship',
    cta: 'Start an inquiry',
  },
  {
    icon: Gift,
    title: 'Give a gift',
    text: 'Support education, health, church, and community programs through the branch.',
    to: '/give',
    cta: 'See giving options',
  },
  {
    icon: Users,
    title: 'Volunteer your time',
    text: 'Serve alongside the branch team in programs and community activities.',
    to: '/contact',
    cta: 'Offer to serve',
  },
  {
    icon: Wrench,
    title: 'Share your skills',
    text: 'Teachers, health workers, and professionals can help strengthen our work.',
    to: '/contact',
    cta: 'Talk with us',
  },
  {
    icon: Share2,
    title: 'Share the story',
    text: 'Tell others about the work God is doing in Bugesera.',
    to: '/gallery',
    cta: 'Explore photos',
  },
];

export default function Home() {
  usePageMeta(
    'Home',
    "Africa New Life Ministries — Bugesera Branch: sharing God's love through education, church ministry, health care, and community development in Bugesera District, Rwanda.",
  );

  const { settings } = useSiteSettings();
  const about = settings.about || {};

  const galleryRequest = useFetch('/gallery?limit=6');
  const newsRequest = useFetch('/news?limit=3');
  const eventsRequest = useFetch('/events?limit=3');
  const impactRequest = useFetch('/impact');

  const gallery = galleryRequest.data?.items || [];
  const news = newsRequest.data?.news || [];
  const events = eventsRequest.data?.events || [];
  const metrics = impactRequest.data?.metrics || [];

  const [lightboxIndex, setLightboxIndex] = useState(null);

  const navigateLightbox = useCallback(
    (delta) => {
      setLightboxIndex((current) => {
        if (current === null || gallery.length === 0) return current;
        return (current + delta + gallery.length) % gallery.length;
      });
    },
    [gallery.length],
  );

  return (
    <>
      <Hero />

      <section id="welcome" className="section overflow-hidden">
        <div className="container-x grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
          <Reveal>
            <div className="relative">
              <div className="image-frame aspect-[4/5] max-w-md shadow-card">
                <img
                  src="/images/hero-students.jpg"
                  alt="Students learning together in a Bugesera classroom"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="absolute -bottom-8 -right-2 hidden w-56 overflow-hidden rounded-2xl border-[6px] border-brand-cream shadow-card sm:block lg:-right-10 lg:w-64">
                <img
                  src="/images/garden-children.jpg"
                  alt="Children holding fresh greens from a community garden"
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="absolute -left-3 top-6 flex items-center gap-2 rounded-full bg-white px-4 py-2.5 shadow-card lg:-left-8">
                <MapPin size={15} className="text-brand-red" aria-hidden="true" />
                <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-navy">
                  Bugesera, Rwanda
                </span>
              </div>
            </div>
          </Reveal>

          <div>
            <SectionHeading
              eyebrow="Welcome to the branch"
              title="Rooted in Bugesera, serving with love."
              lead={about.whoWeAre}
            />
            <div className="mt-7 rounded-3xl border border-brand-green/10 bg-white p-6 shadow-soft">
              <Quote size={22} className="text-brand-red" aria-hidden="true" />
              <p className="mt-3 font-display text-xl leading-relaxed text-brand-navy">
                {about.vision}
              </p>
              <p className="mt-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink/40">
                Our vision
              </p>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/about" className="btn-primary">
                Our story
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link to="/our-ministry" className="btn-ghost">
                Explore our ministry
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-x">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              eyebrow="What we do"
              title="Four pillars, one mission."
              lead="Faith, education, health, and community development work together to help every person experience the fullness of life God intends."
            />
            <Link to="/our-ministry" className="link-arrow shrink-0">
              Our ministry approach
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((pillar, index) => (
              <Reveal key={pillar.title} delay={index * 90}>
                <MinistryCard {...pillar} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <ImpactSection metrics={metrics} loading={impactRequest.loading} />

      <section className="section">
        <div className="container-x">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            <div>
              <SectionHeading
                eyebrow="Our history"
                title="A story of hope, step by step."
                lead="From an empty school building to a thriving church and community — these are the milestones the branch shares with gratitude."
              />
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/about" className="btn-soft">
                  Read the full story
                </Link>
              </div>
            </div>

            <ol className="relative space-y-8 border-l border-brand-green/20 pl-8 sm:pl-10">
              {TIMELINE.map((item, index) => (
                <Reveal key={item.year} delay={index * 70}>
                  <li className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[41px] top-1.5 flex h-3 w-3 rounded-full border-2 border-brand-green bg-brand-cream sm:-left-[49px]"
                    />
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-brand-red">
                      {item.year}
                    </p>
                    <h3 className="mt-1.5 font-display text-xl font-semibold text-brand-navy">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-6 text-ink/65">{item.text}</p>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="section bg-brand-sand/60">
        <div className="container-x">
          <SectionHeading
            align="center"
            eyebrow="Get involved"
            title="Six ways to make a difference."
            lead="Whether you pray, give, sponsor, volunteer, share your skills, or simply tell someone about this work — there is a place for you here."
            className="mx-auto"
          />

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {WAYS.map((way, index) => (
              <Reveal key={way.title} delay={index * 60}>
                <article className="group flex h-full flex-col rounded-3xl border border-brand-navy/5 bg-white p-6 shadow-soft transition duration-500 hover:-translate-y-1 hover:shadow-card">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-greenLight text-brand-green transition group-hover:bg-brand-green group-hover:text-white">
                    <way.icon size={22} aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-semibold text-brand-navy">{way.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-ink/60">{way.text}</p>
                  <Link to={way.to} className="link-arrow mt-5">
                    {way.cta}
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Gallery"
              title="Life in Bugesera."
              lead="Glimpses of learning, worship, care, and community — shared with the permission of the branch."
            />
            <Link to="/gallery" className="link-arrow shrink-0">
              View full gallery
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10">
            {galleryRequest.loading ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((key) => (
                  <div key={key} className="aspect-[4/3] animate-pulse rounded-2xl bg-brand-sand" />
                ))}
              </div>
            ) : gallery.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {gallery.map((item, index) => (
                  <GalleryCard key={item._id} item={item} onClick={() => setLightboxIndex(index)} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="Photos are on the way"
                message="The branch is preparing a gallery of ministry moments to share here."
              />
            )}
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-x">
          <div className="grid gap-12 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16">
            <div>
              <div className="flex items-end justify-between gap-4">
                <SectionHeading eyebrow="News & stories" title="Latest from the branch." />
                <Link to="/news" className="link-arrow hidden shrink-0 sm:inline-flex">
                  All news
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-8">
                {newsRequest.loading ? (
                  <div className="grid gap-5 sm:grid-cols-2">
                    {[1, 2].map((key) => (
                      <div key={key} className="h-72 animate-pulse rounded-3xl bg-brand-sand" />
                    ))}
                  </div>
                ) : news.length > 0 ? (
                  <div className="grid gap-5 sm:grid-cols-2">
                    {news.slice(0, 2).map((article) => (
                      <NewsCard key={article._id} article={article} />
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    compact
                    title="Stories are coming soon"
                    message="Branch news and stories will appear here once they are published by the ministry team."
                  />
                )}
                {news.length > 2 && (
                  <Link to="/news" className="link-arrow mt-6 inline-flex sm:hidden">
                    All news
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-end justify-between gap-4">
                <SectionHeading eyebrow="Events" title="Upcoming." />
                <Link to="/news" className="link-arrow hidden shrink-0 sm:inline-flex">
                  All events
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-8 space-y-4">
                {eventsRequest.loading ? (
                  [1, 2].map((key) => (
                    <div key={key} className="h-28 animate-pulse rounded-2xl bg-brand-sand" />
                  ))
                ) : events.length > 0 ? (
                  events.map((event) => {
                    const parts = eventDateParts(event.date);
                    return (
                      <Link
                        key={event._id}
                        to="/news"
                        className="group flex gap-4 rounded-2xl border border-brand-navy/5 bg-brand-cream/60 p-4 transition hover:border-brand-green/20 hover:bg-brand-greenLight/50"
                      >
                        <span className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-white shadow-sm">
                          <span className="text-[10px] font-extrabold tracking-widest text-brand-red">
                            {parts.month}
                          </span>
                          <span className="font-display text-2xl font-semibold leading-none text-brand-navy">
                            {parts.day}
                          </span>
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-green">
                            {event.time || 'Time to be announced'}
                          </span>
                          <span className="mt-1 block font-display text-base font-semibold leading-snug text-brand-navy group-hover:text-brand-green">
                            {event.title}
                          </span>
                          {event.venue && (
                            <span className="mt-1 flex items-center gap-1.5 text-xs text-ink/50">
                              <MapPin size={12} aria-hidden="true" />
                              {event.venue}
                            </span>
                          )}
                        </span>
                      </Link>
                    );
                  })
                ) : (
                  <EmptyState
                    compact
                    icon={CalendarDays}
                    title="No events scheduled"
                    message="Check back soon, or contact the branch to ask about upcoming gatherings."
                    action={
                      <Link to="/contact" className="btn-soft btn-sm">
                        Contact the branch
                      </Link>
                    }
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-brand-navy py-20 sm:py-24">
        <img
          src="/images/children-strip.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-navy via-brand-navy/85 to-brand-navy/45" />
        <div className="container-x relative z-10 grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <span className="eyebrow eyebrow-light">Stay close to the work</span>
            <h2 className="mt-4 max-w-2xl text-balance font-display text-3xl font-semibold text-white sm:text-4xl">
              Follow the journey across Bugesera.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/65">
              Photos, ministry updates, and stories of hope — shared from the branch and the wider
              Africa New Life family.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <SocialLinks variant="light" />
              <Link to="/gallery" className="btn-outline">
                Browse the gallery
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-brand-gold">
              A note from the branch
            </p>
            <p className="mt-3 font-display text-xl leading-relaxed text-white">
              “Whatever you did for one of the least of these brothers and sisters of mine, you did
              for me.”
            </p>
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-white/45">
              Matthew 25:40
            </p>
          </div>
        </div>
      </section>

      <GalleryLightbox
        items={gallery}
        index={lightboxIndex}
        onNavigate={navigateLightbox}
        onClose={() => setLightboxIndex(null)}
      />
    </>
  );
}
