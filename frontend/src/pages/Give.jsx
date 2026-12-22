import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  GraduationCap,
  HeartHandshake,
  HeartPulse,
  Landmark,
  ShieldCheck,
  Smartphone,
  Sprout,
} from 'lucide-react';
import PageHero from '../components/PageHero';
import SectionHeading from '../components/SectionHeading';
import Reveal from '../components/Reveal';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { usePageMeta } from '../hooks/usePageMeta';

const USES = [
  {
    icon: GraduationCap,
    title: 'Education',
    text: 'School fees, scholastic materials, uniforms, and support that keeps children learning.',
  },
  {
    icon: HeartPulse,
    title: 'Health & care',
    text: 'Preventive care, community health checks, health education, and practical family support.',
  },
  {
    icon: BookOpen,
    title: 'Church ministry',
    text: 'Worship, discipleship, prayer, and pastoral care through New Life Bible Church in Bugesera.',
  },
  {
    icon: Sprout,
    title: 'Community development',
    text: 'Food and household initiatives, agricultural projects, and livelihood opportunities.',
  },
];

export default function Give() {
  usePageMeta(
    'Give Now',
    'Support the work of Africa New Life Ministries in Bugesera through education, health, church ministry, and community development.',
  );

  const { settings } = useSiteSettings();
  const giving = settings.giving || {};
  const hasBankDetails = Boolean(giving.bankName || giving.accountName || giving.accountNumber);
  const hasMobileMoney = Boolean(giving.mobileMoney);
  const hasDirectDetails = hasBankDetails || hasMobileMoney;

  const methods = [
    {
      icon: HeartHandshake,
      title: 'Give toward a program',
      text: 'Contact the branch to give toward education, health, church ministry, or a specific community initiative.',
      action: { label: 'Contact the branch', to: '/contact' },
    },
    {
      icon: GraduationCap,
      title: 'Sponsor a child',
      text: 'Begin a sponsorship inquiry and the branch will explain the current process and commitments privately.',
      action: { label: 'Start an inquiry', to: '/child-sponsorship' },
    },
    {
      icon: ShieldCheck,
      title: 'Partner with your church or business',
      text: 'Churches, businesses, and community groups can partner with the branch on programs and projects.',
      action: { label: 'Talk with us', to: '/contact' },
    },
  ];

  return (
    <>
      <PageHero
        image="/images/garden-children.jpg"
        eyebrow="Give now"
        title="Your generosity carries hope."
        description="Every gift helps sustain education, care, church ministry, and community development for children and families in Bugesera."
        height="lg"
      >
        <div className="flex flex-wrap gap-3">
          <a href="#ways-to-give" className="btn-primary">
            Ways to give
            <ArrowRight size={15} aria-hidden="true" />
          </a>
          <Link to="/child-sponsorship" className="btn-outline">
            Sponsor a child
          </Link>
        </div>
      </PageHero>

      <section className="section">
        <div className="container-x grid items-start gap-12 lg:grid-cols-[1fr_0.9fr] lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="Why give"
              title="Generosity that reaches real needs."
              lead={giving.intro}
            />
            <div className="mt-8 flex items-start gap-3 rounded-2xl border border-brand-green/10 bg-brand-greenLight/60 p-5">
              <ShieldCheck size={22} className="mt-0.5 shrink-0 text-brand-green" aria-hidden="true" />
              <p className="text-xs leading-6 text-ink/70">
                {giving.note ||
                  'The branch will confirm secure giving instructions directly. Please do not send payment details through this website.'}
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-7 shadow-card">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-red">
              Stewardship
            </p>
            <p className="mt-3 font-display text-2xl leading-relaxed text-brand-navy">
              Every resource is handled with integrity, transparency, and accountability.
            </p>
            <p className="mt-4 text-sm leading-7 text-ink/60">
              The branch will provide current, verified giving information before any gift is made.
              If you have questions about how a gift will be used, please ask the team directly.
            </p>
            <Link to="/contact" className="link-arrow mt-6">
              Ask a giving question
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section id="ways-to-give" className="section scroll-mt-24 bg-white">
        <div className="container-x">
          <SectionHeading
            align="center"
            eyebrow="Ways to give"
            title="Choose the next step that fits you."
            lead="Online giving is not enabled on this website. The branch will confirm secure giving instructions directly."
          />

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {methods.map((method, index) => (
              <Reveal key={method.title} delay={index * 80}>
                <article className="flex h-full flex-col rounded-3xl border border-brand-navy/5 bg-brand-cream/50 p-6">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand-green shadow-sm">
                    <method.icon size={22} aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-semibold text-brand-navy">{method.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-ink/60">{method.text}</p>
                  <Link to={method.action.to} className="link-arrow mt-5">
                    {method.action.label}
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                </article>
              </Reveal>
            ))}
          </div>

          <div className="mt-10">
            {hasDirectDetails ? (
              <div className="grid gap-5 md:grid-cols-2">
                {hasBankDetails && (
                  <div className="rounded-3xl border border-brand-green/15 bg-white p-6 shadow-soft sm:p-8">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-greenLight text-brand-green">
                      <Landmark size={22} aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 font-display text-xl font-semibold text-brand-navy">
                      Bank transfer
                    </h3>
                    <dl className="mt-4 space-y-3 text-sm">
                      {giving.bankName && (
                        <div>
                          <dt className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink/40">
                            Bank
                          </dt>
                          <dd className="mt-0.5 font-semibold text-brand-navy">{giving.bankName}</dd>
                        </div>
                      )}
                      {giving.accountName && (
                        <div>
                          <dt className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink/40">
                            Account name
                          </dt>
                          <dd className="mt-0.5 font-semibold text-brand-navy">{giving.accountName}</dd>
                        </div>
                      )}
                      {giving.accountNumber && (
                        <div>
                          <dt className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink/40">
                            Account number
                          </dt>
                          <dd className="mt-0.5 font-semibold tabular-nums text-brand-navy">
                            {giving.accountNumber}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>
                )}

                {hasMobileMoney && (
                  <div className="rounded-3xl border border-brand-green/15 bg-white p-6 shadow-soft sm:p-8">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-greenLight text-brand-green">
                      <Smartphone size={22} aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 font-display text-xl font-semibold text-brand-navy">
                      Mobile money
                    </h3>
                    <p className="mt-4 text-sm leading-6 text-ink/60">{giving.mobileMoney}</p>
                    <p className="mt-4 text-xs leading-5 text-ink/45">
                      Please confirm details with the branch before sending a gift.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-brand-navy/15 bg-brand-sand/50 px-6 py-10 text-center">
                <Landmark size={26} className="mx-auto text-brand-green" aria-hidden="true" />
                <h3 className="mt-4 font-display text-xl font-semibold text-brand-navy">
                  Giving details are being confirmed
                </h3>
                <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-ink/60">
                  The branch has not yet published bank or mobile money details on this website. To
                  give or ask a question, please contact the branch team directly.
                </p>
                <Link to="/contact" className="btn-primary mt-6">
                  Contact the branch
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <SectionHeading
            eyebrow="Where your gift goes"
            title="Meeting needs across the whole community."
            lead="Gifts support the branch's current ministry priorities. Contact the team if you would like to give toward a specific program."
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {USES.map((use, index) => (
              <Reveal key={use.title} delay={index * 70}>
                <article className="flex h-full items-start gap-4 rounded-2xl bg-white p-6 shadow-soft">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-greenLight text-brand-green">
                    <use.icon size={20} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-brand-navy">{use.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-ink/60">{use.text}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-20 sm:pb-24">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-[2rem] bg-brand-green px-6 py-12 sm:px-10 lg:px-14">
            <div className="surface-pattern absolute inset-0 opacity-30" aria-hidden="true" />
            <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_auto]">
              <div>
                <h2 className="max-w-2xl text-balance font-display text-3xl font-semibold text-white sm:text-4xl">
                  Have a question before you give?
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-7 text-white/75">
                  The branch team will gladly explain current programs, giving options, and how gifts
                  are used. Reach out any time.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link to="/contact" className="btn bg-white text-brand-green hover:bg-brand-cream">
                  Contact the branch
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <Link to="/child-sponsorship" className="btn-outline">
                  Sponsor a child
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
