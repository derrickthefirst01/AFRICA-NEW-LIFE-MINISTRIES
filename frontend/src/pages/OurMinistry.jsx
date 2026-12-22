import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  GraduationCap,
  HeartPulse,
  ShieldCheck,
  Sprout,
  Users,
} from 'lucide-react';
import PageHero from '../components/PageHero';
import SectionHeading from '../components/SectionHeading';
import Reveal from '../components/Reveal';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { usePageMeta } from '../hooks/usePageMeta';

const AREAS = [
  {
    id: 'education',
    icon: GraduationCap,
    eyebrow: 'Education & child sponsorship',
    title: 'Helping children learn, grow, and hope.',
    image: '/images/hero-students.jpg',
    imageAlt: 'Students concentrating on their schoolwork in a Bugesera classroom',
    text: 'Education sits at the heart of the branch. Through child sponsorship, students receive support with school fees, scholastic materials, uniforms, and the encouragement they need to stay in school.',
    points: [
      'School fees and scholastic materials',
      'Center days, camps, tutoring, and mentoring',
      'Encouragement for families to keep children learning',
    ],
    link: { label: 'Explore child sponsorship', to: '/child-sponsorship' },
  },
  {
    id: 'church',
    icon: BookOpen,
    eyebrow: 'Church ministry',
    title: 'A church family growing in faith.',
    image: '/images/youth-group.jpg',
    imageAlt: 'Young people gathered together outside a community building',
    text: 'New Life Bible Church in Bugesera held its first service in September 2012, outdoors under a tent. The church building was completed in Fall 2015, and the church has continued to serve the community ever since.',
    points: [
      'Worship, prayer, and discipleship',
      'Pastoral care for children and families',
      'A welcoming community for every generation',
    ],
    link: { label: 'Read the branch story', to: '/about' },
  },
  {
    id: 'health',
    icon: HeartPulse,
    eyebrow: 'Health & care',
    title: 'Caring for the whole person.',
    image: '/images/health-check.jpg',
    imageAlt: 'A nurse checks a child during a community health visit',
    text: 'Children cannot learn or thrive when their health needs are unmet. Our health work focuses on preventive care, community health checks, health education, and practical support for families.',
    points: [
      'Community health checks and preventive care',
      'Health education for children and caregivers',
      'Support for families facing medical costs',
    ],
    link: { label: 'See related programs', to: '/programs' },
  },
  {
    id: 'community',
    icon: Sprout,
    eyebrow: 'Community development',
    title: 'Stronger families, flourishing communities.',
    image: '/images/garden-children.jpg',
    imageAlt: 'Children holding fresh greens grown in a community garden',
    text: 'We believe lasting change happens when we work alongside local families, churches, and leaders. Community development includes food and care initiatives, household support, agricultural projects, and opportunities for families to build sustainable livelihoods.',
    points: [
      'Food and household care initiatives',
      'Agricultural and livelihood projects',
      'Partnership with local leaders and churches',
    ],
    link: { label: 'Support community work', to: '/give' },
  },
];

export default function OurMinistry() {
  usePageMeta(
    'Our Ministry',
    'Education, church ministry, health care, and community development — the four pillars of Africa New Life Ministries in Bugesera.',
  );

  const { settings } = useSiteSettings();
  const about = settings.about || {};

  return (
    <>
      <PageHero
        image="/images/youth-group.jpg"
        eyebrow="Our ministry"
        title="Faith in action, every day."
        description="The branch serves the whole person and the whole community — through education, church ministry, health care, and community development."
        height="lg"
      >
        <div className="flex flex-wrap gap-3">
          <Link to="/child-sponsorship" className="btn-primary">
            Sponsor a child
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link to="/programs" className="btn-outline">
            View programs
          </Link>
        </div>
      </PageHero>

      <section className="section">
        <div className="container-x grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <SectionHeading
            eyebrow="Why we serve"
            title="A mission that reaches every part of life."
            lead={about.mission}
          />
          <div className="rounded-3xl border border-brand-green/10 bg-white p-7 shadow-soft">
            <p className="font-display text-xl leading-relaxed text-brand-navy">
              {about.vision}
            </p>
            <p className="mt-4 text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink/40">
              Our vision for Bugesera
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white pb-20 sm:pb-24">
        <div className="container-x space-y-20 pt-4 sm:space-y-24">
          {AREAS.map((area, index) => (
            <div
              key={area.id}
              id={area.id}
              className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16"
            >
              <Reveal className={index % 2 === 1 ? 'lg:order-2' : ''}>
                <div className="relative">
                  <div className="image-frame aspect-[4/3] shadow-card">
                    <img
                      src={area.image}
                      alt={area.imageAlt}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <span className="absolute -bottom-5 left-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-green text-white shadow-lg">
                    <area.icon size={24} aria-hidden="true" />
                  </span>
                </div>
              </Reveal>

              <Reveal delay={80}>
                <span className="eyebrow">{area.eyebrow}</span>
                <h2 className="mt-4 section-title text-balance">{area.title}</h2>
                <p className="mt-4 text-[15px] leading-7 text-ink/70">{area.text}</p>
                <ul className="mt-6 space-y-3">
                  {area.points.map((point) => (
                    <li key={point} className="flex items-start gap-3 text-sm leading-6 text-ink/70">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-greenLight text-brand-green">
                        <Check size={12} strokeWidth={3} aria-hidden="true" />
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
                <Link to={area.link.to} className="link-arrow mt-6">
                  {area.link.label}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </Reveal>
            </div>
          ))}
        </div>
      </section>

      <section className="section bg-brand-sand/60">
        <div className="container-x">
          <SectionHeading
            align="center"
            eyebrow="How we serve"
            title="Compassionate, accountable, and rooted here."
            lead="The branch works in step with local families, churches, and leaders — with careful stewardship of every resource entrusted to us."
          />

          <div className="mt-12 grid gap-5 sm:grid-cols-3">
            {[
              {
                icon: Users,
                title: 'Community-rooted',
                text: 'We serve alongside local families and leaders, listening first and building for the long term.',
              },
              {
                icon: HeartPulse,
                title: 'Whole-person care',
                text: 'Education, health, faith, and family support belong together — not in isolation.',
              },
              {
                icon: ShieldCheck,
                title: 'Careful stewardship',
                text: 'Every gift and resource is handled with integrity, transparency, and accountability.',
              },
            ].map((item, index) => (
              <Reveal key={item.title} delay={index * 80}>
                <article className="h-full rounded-3xl bg-white p-7 shadow-soft">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-greenLight text-brand-green">
                    <item.icon size={22} aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-semibold text-brand-navy">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-ink/60">{item.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-20 sm:pb-24">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-[2rem] bg-brand-navy px-6 py-12 sm:px-10 lg:px-14">
            <div className="surface-pattern absolute inset-0 opacity-30" aria-hidden="true" />
            <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_auto]">
              <div>
                <span className="eyebrow eyebrow-light">Take part</span>
                <h2 className="mt-4 max-w-2xl text-balance font-display text-3xl font-semibold text-white sm:text-4xl">
                  There is a place for you in this work.
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-7 text-white/65">
                  Sponsor a child, support a program, volunteer your time, or pray with the branch.
                  Every act of faithfulness matters.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link to="/give" className="btn-red">
                  Give now
                </Link>
                <Link to="/contact" className="btn-outline">
                  Talk with us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
