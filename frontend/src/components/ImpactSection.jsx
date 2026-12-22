import { ArrowRight, BadgeCheck, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import SectionHeading from './SectionHeading';
import Reveal from './Reveal';

export default function ImpactSection({ metrics = [], loading = false }) {
  return (
    <section className="relative isolate overflow-hidden bg-brand-navy py-20 sm:py-24 lg:py-28">
      <img
        src="/images/bugesera-landscape.jpg"
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover opacity-25"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-brand-navy via-brand-navy/92 to-brand-navy/75" />
      <div className="absolute inset-0 surface-pattern opacity-40" />

      <div className="container-x relative z-10">
        <div className="grid items-end gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal>
            <SectionHeading
              light
              eyebrow="Our Impact"
              title="Impact, measured with integrity."
              lead="We only publish figures confirmed by the branch. Every number is entered, reviewed, and kept up to date by the ministry team."
            />
          </Reveal>
          <Reveal delay={120} className="lg:justify-self-end">
            <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <ShieldCheck className="mt-0.5 shrink-0 text-brand-gold" size={22} aria-hidden="true" />
              <p className="text-xs leading-6 text-white/65">
                Accountability matters. Figures are never purchased or estimated for presentation — they come from
                verified ministry records.
              </p>
            </div>
          </Reveal>
        </div>

        <div className="mt-12">
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((key) => (
                <div key={key} className="h-40 animate-pulse rounded-2xl border border-white/10 bg-white/5" />
              ))}
            </div>
          ) : metrics.length > 0 ? (
            <div
              className={`grid gap-4 ${
                metrics.length === 1 ? 'sm:grid-cols-1 lg:max-w-2xl' : 'sm:grid-cols-2 lg:grid-cols-4'
              }`}
            >
              {metrics.map((metric, index) => (
                <Reveal key={metric._id || metric.metricName} delay={index * 90}>
                  <article className="h-full rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-sm transition duration-500 hover:border-brand-gold/40 hover:bg-white/[0.09]">
                    <p className="font-display text-5xl font-semibold leading-none text-white sm:text-6xl">
                      {metric.value}
                    </p>
                    <h3 className="mt-3 text-sm font-extrabold uppercase tracking-[0.1em] text-brand-gold">
                      {metric.metricName}
                    </h3>
                    {metric.description && (
                      <p className="mt-3 text-xs leading-6 text-white/55">{metric.description}</p>
                    )}
                  </article>
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-white/20 bg-white/5 px-6 py-12 text-center backdrop-blur-sm">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gold/15 text-brand-gold">
                <BadgeCheck size={26} aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-display text-2xl font-semibold text-white">Verified figures coming soon</h3>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-white/55">
                The branch is preparing verified impact statistics for publication. We would rather share nothing than
                publish an unconfirmed number.
              </p>
            </div>
          )}
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
          <p className="max-w-xl text-xs leading-6 text-white/45">
            Figures shown are sourced from the branch's verified records. Contact the branch office for current
            program-level reporting.
          </p>
          <Link
            to="/our-ministry"
            className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand-gold transition hover:gap-3"
          >
            See how we serve
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
