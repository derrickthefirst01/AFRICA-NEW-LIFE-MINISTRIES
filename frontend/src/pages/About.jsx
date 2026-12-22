import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  GraduationCap,
  HandHeart,
  Heart,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import PageHero from '../components/PageHero';
import SectionHeading from '../components/SectionHeading';
import Reveal from '../components/Reveal';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { paragraphs } from '../utils/format';

const VALUE_ICONS = [Heart, ShieldCheck, GraduationCap, HandHeart, Users, Sparkles, BookOpen];

export default function About() {
  usePageMeta(
    'About Us',
    'Learn about Africa New Life Ministries — Bugesera Branch: our story, the community we serve, our vision, mission and values.',
  );

  const { settings } = useSiteSettings();
  const about = settings.about || {};
  const leadership = Array.isArray(about.leadership) ? about.leadership : [];
  const values = Array.isArray(about.values) ? about.values : [];

  return (
    <>
      <PageHero
        image="/images/bugesera-community.jpg"
        eyebrow="About the branch"
        title="A local branch, rooted in a shared mission."
        description="Africa New Life Ministries — Bugesera Branch serves children, families, and churches in Bugesera District, Eastern Province, Rwanda."
        height="lg"
      >
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/our-ministry" className="btn-primary">
            Explore our ministry
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link to="/contact" className="btn-outline">
            Contact the branch
          </Link>
        </div>
      </PageHero>

      <section className="section">
        <div className="container-x grid items-start gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
          <Reveal>
            <div className="relative">
              <div className="image-frame aspect-[4/5] shadow-card">
                <img
                  src="/images/ministry-education.jpg"
                  alt="Children learning in a Bugesera classroom"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="absolute -bottom-7 right-4 hidden w-52 overflow-hidden rounded-2xl border-[6px] border-brand-cream shadow-card sm:block">
                <img
                  src="/images/family.jpg"
                  alt="A mother with her children in school uniforms"
                  loading="lazy"
                  decoding="async"
                  className="aspect-square w-full object-cover"
                />
              </div>
              <div className="absolute left-4 top-4 rounded-full bg-white/95 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-navy shadow-sm backdrop-blur">
                Bugesera District · Rwanda
              </div>
            </div>
          </Reveal>

          <div>
            <SectionHeading
              eyebrow="Our story"
              title="Called to serve, grateful for every step."
              lead={about.whoWeAre}
            />
            <div className="prose-brand mt-6 space-y-4">
              {paragraphs(about.story).map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-brand-green/10 bg-white p-5 shadow-soft">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-red">
                  Our vision
                </p>
                <p className="mt-2 text-sm leading-6 text-ink/70">{about.vision}</p>
              </div>
              <div className="rounded-2xl border border-brand-green/10 bg-white p-5 shadow-soft">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-red">
                  Our mission
                </p>
                <p className="mt-2 text-sm leading-6 text-ink/70">{about.mission}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-brand-navy py-20 sm:py-24">
        <img
          src="/images/bugesera-landscape.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-navy via-brand-navy/90 to-brand-navy/55" />
        <div className="container-x relative z-10 grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div>
            <span className="eyebrow eyebrow-light">The community</span>
            <h2 className="mt-4 max-w-2xl text-balance font-display text-3xl font-semibold text-white sm:text-4xl">
              Serving a place with a deep history and a hopeful future.
            </h2>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-white/70 sm:text-base">
              {about.community}
            </p>
            <Link
              to="/programs"
              className="mt-8 inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand-gold transition hover:gap-3"
            >
              See our programs
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <MapPin size={22} className="text-brand-gold" aria-hidden="true" />
              <h3 className="mt-4 font-display text-xl font-semibold text-white">Bugesera District</h3>
              <p className="mt-2 text-sm leading-6 text-white/60">
                Eastern Province, Rwanda — about one hour south of Kigali. The branch serves children
                and families across this dry, arid district.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <BookOpen size={22} className="text-brand-gold" aria-hidden="true" />
              <h3 className="mt-4 font-display text-xl font-semibold text-white">New Life Bible Church</h3>
              <p className="mt-2 text-sm leading-6 text-white/60">
                The branch family worships together in Bugesera, growing in faith and serving the
                community throughout the week.
              </p>
            </div>
          </div>
        </div>
      </section>

      {values.length > 0 && (
        <section className="section bg-white">
          <div className="container-x">
            <SectionHeading
              align="center"
              eyebrow="What guides us"
              title="Values that shape every decision."
              lead="These commitments guide how the branch serves children, families, partners, and one another."
            />

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {values.map((value, index) => {
                const Icon = VALUE_ICONS[index % VALUE_ICONS.length];
                return (
                  <Reveal key={value.title} delay={index * 70}>
                    <article className="group h-full rounded-3xl border border-brand-navy/5 bg-brand-cream/50 p-6 transition duration-500 hover:-translate-y-1 hover:bg-white hover:shadow-card">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-brand-green shadow-sm transition group-hover:bg-brand-green group-hover:text-white">
                        <Icon size={20} aria-hidden="true" />
                      </span>
                      <h3 className="mt-5 font-display text-lg font-semibold text-brand-navy">
                        {value.title}
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-ink/60">{value.description}</p>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container-x grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <SectionHeading
            eyebrow="Our history"
            title="Milestones along the way."
            lead={about.history}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { year: '2011', text: 'The Government of Rwanda asks Africa New Life to manage a school built by UNICEF that had never opened.' },
              { year: '2012', text: 'The school opens with more than 300 sponsored students, and New Life Bible Church holds its first service under a tent.' },
              { year: '2015', text: 'The church building is completed in the fall, creating a lasting home for worship and community life.' },
              { year: 'Today', text: 'More than 1,700 students are sponsored, and Bugesera teachers are recognized nationally for best practices.' },
            ].map((milestone, index) => (
              <Reveal key={milestone.year} delay={index * 80}>
                <div className="h-full rounded-2xl border border-brand-navy/5 bg-white p-6 shadow-soft">
                  <p className="font-display text-3xl font-semibold text-brand-green">{milestone.year}</p>
                  <p className="mt-3 text-sm leading-6 text-ink/65">{milestone.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {leadership.length > 0 && (
        <section className="section bg-brand-sand/60">
          <div className="container-x">
            <SectionHeading
              align="center"
              eyebrow="Branch leadership"
              title="The people serving alongside the community."
              lead="Leadership details are maintained by the branch team."
            />
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {leadership.map((leader) => (
                <article key={leader.name} className="rounded-3xl bg-white p-6 shadow-soft">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-greenLight font-display text-xl font-semibold text-brand-green">
                    {leader.name?.slice(0, 1) || '•'}
                  </span>
                  <h3 className="mt-5 font-display text-lg font-semibold text-brand-navy">{leader.name}</h3>
                  <p className="mt-1 text-xs font-extrabold uppercase tracking-[0.14em] text-brand-red">
                    {leader.role}
                  </p>
                  {leader.bio && <p className="mt-3 text-sm leading-6 text-ink/60">{leader.bio}</p>}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="pb-20 sm:pb-24">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-[2rem] bg-brand-green px-6 py-12 shadow-card sm:px-10 lg:px-14">
            <div className="surface-pattern absolute inset-0 opacity-30" aria-hidden="true" />
            <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_auto]">
              <div>
                <h2 className="max-w-2xl text-balance font-display text-3xl font-semibold text-white sm:text-4xl">
                  Come alongside the work in Bugesera.
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-7 text-white/75">
                  Whether you want to learn more, partner, or simply reach out — the branch team
                  would be glad to hear from you.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link to="/contact" className="btn bg-white text-brand-green hover:bg-brand-cream">
                  Contact us
                </Link>
                <Link to="/give" className="btn-outline">
                  Give now
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
