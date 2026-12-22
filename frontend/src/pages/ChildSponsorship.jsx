import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  GraduationCap,
  HeartHandshake,
  Loader2,
  Lock,
  Send,
  ShieldCheck,
  Users,
} from 'lucide-react';
import PageHero from '../components/PageHero';
import SectionHeading from '../components/SectionHeading';
import Reveal from '../components/Reveal';
import api, { apiError } from '../services/api';
import { useToast } from '../context/ToastContext';
import { usePageMeta } from '../hooks/usePageMeta';

const STEPS = [
  {
    number: '01',
    title: 'Send an inquiry',
    text: 'Tell the branch team a little about your interest. No payment details are collected through this website.',
  },
  {
    number: '02',
    title: 'Meet the team',
    text: 'The branch follows up to answer your questions and explain the current sponsorship process and commitments.',
  },
  {
    number: '03',
    title: 'Walk together',
    text: 'Once arrangements are confirmed privately, you begin a relationship of encouragement, prayer, and support.',
  },
];

const SUPPORTS = [
  'School fees and scholastic materials',
  'Uniforms and school supplies',
  'Center days, camps, tutoring, and mentoring',
  'Encouragement and prayer for the child and family',
];

export default function ChildSponsorship() {
  usePageMeta(
    'Child Sponsorship',
    'Learn about child sponsorship through Africa New Life Ministries in Bugesera and send a private inquiry to the branch team.',
  );

  const toast = useToast();
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      interest: 'Child sponsorship',
      message: '',
      website: '',
    },
  });

  async function onSubmit(values) {
    try {
      await api.post('/messages', {
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        subject: `Child Sponsorship Inquiry — ${values.interest}`,
        message: values.message.trim(),
        website: values.website,
      });
      setSubmitted(true);
      reset();
      toast.success('Your inquiry has been sent. The branch team will follow up with you.');
    } catch (error) {
      toast.error(apiError(error, 'Your inquiry could not be sent. Please try again.'));
    }
  }

  return (
    <>
      <PageHero
        image="/images/hero-girl.jpg"
        eyebrow="Child sponsorship"
        title="Give a child the chance to learn and thrive."
        description="Sponsorship helps children in Bugesera stay in school, receive care, and grow in confidence — one child, one family, one community at a time."
        height="lg"
      >
        <div className="flex flex-wrap gap-3">
          <a href="#inquire" className="btn-primary">
            Start an inquiry
            <ArrowRight size={15} aria-hidden="true" />
          </a>
          <Link to="/give" className="btn-outline">
            Explore giving
          </Link>
        </div>
      </PageHero>

      <section className="section">
        <div className="container-x grid items-start gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
          <div>
            <SectionHeading
              eyebrow="Why sponsorship"
              title="Education changes the story."
              lead="For many children in Bugesera, staying in school is a daily challenge. Sponsorship brings practical support and lasting encouragement to children and their families."
            />

            <ul className="mt-7 space-y-3">
              {SUPPORTS.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm leading-6 text-ink/70">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-greenLight text-brand-green">
                    <Check size={12} strokeWidth={3} aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex items-start gap-3 rounded-2xl border border-brand-red/10 bg-brand-red/[0.04] p-5">
              <ShieldCheck size={22} className="mt-0.5 shrink-0 text-brand-red" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-brand-navy">Safeguarding and privacy</p>
                <p className="mt-1 text-xs leading-6 text-ink/60">
                  This website does not publish children&apos;s private information or identifying
                  details. Any information about a sponsored child is shared privately with verified
                  sponsors by the branch, in line with the ministry&apos;s safeguarding practices.
                </p>
              </div>
            </div>
          </div>

          <Reveal delay={100}>
            <div className="relative">
              <div className="image-frame aspect-[4/5] shadow-card">
                <img
                  src="/images/hero-boy.jpg"
                  alt="A student smiling with classmates in a Bugesera classroom"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-4 max-w-[15rem] rounded-2xl bg-white p-5 shadow-card sm:-left-8">
                <HeartHandshake size={22} className="text-brand-green" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold leading-6 text-brand-navy">
                  A relationship of encouragement, not just a transaction.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-x">
          <SectionHeading
            align="center"
            eyebrow="How it works"
            title="A simple, careful next step."
            lead="The branch handles sponsorship conversations personally and privately. Here is what to expect."
          />

          <div className="mt-12 grid gap-5 sm:grid-cols-3">
            {STEPS.map((step, index) => (
              <Reveal key={step.number} delay={index * 80}>
                <article className="relative h-full rounded-3xl border border-brand-navy/5 bg-brand-cream/50 p-7">
                  <span className="font-display text-4xl font-semibold text-brand-green/25">
                    {step.number}
                  </span>
                  <h3 className="mt-4 font-display text-xl font-semibold text-brand-navy">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-ink/60">{step.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="inquire" className="section scroll-mt-24 bg-brand-sand/60">
        <div className="container-x grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="Inquiry form"
              title="Tell us how you would like to help."
              lead="Send a private message to the branch team. We will respond as soon as possible with accurate, current information."
            />

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-3 rounded-2xl bg-white p-5 shadow-soft">
                <Lock size={20} className="mt-0.5 shrink-0 text-brand-green" aria-hidden="true" />
                <p className="text-xs leading-6 text-ink/60">
                  Please do not include sensitive personal or financial information in this form.
                  The branch will share secure giving instructions directly.
                </p>
              </div>
              <div className="flex items-start gap-3 rounded-2xl bg-white p-5 shadow-soft">
                <Users size={20} className="mt-0.5 shrink-0 text-brand-green" aria-hidden="true" />
                <p className="text-xs leading-6 text-ink/60">
                  Prefer to speak with someone? Visit the{' '}
                  <Link to="/contact" className="font-bold text-brand-green underline underline-offset-2">
                    contact page
                  </Link>{' '}
                  for the branch&apos;s verified contact details.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-card sm:p-8">
            {submitted ? (
              <div className="flex min-h-[420px] flex-col items-center justify-center text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-greenLight text-brand-green">
                  <CheckCircle2 size={32} aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-display text-2xl font-semibold text-brand-navy">
                  Thank you for reaching out.
                </h3>
                <p className="mt-3 max-w-sm text-sm leading-6 text-ink/60">
                  Your inquiry has been received by the branch team. Someone will follow up with you
                  about the next steps.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="btn-soft mt-7"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="field-label" htmlFor="sponsor-name">
                      Full name <span className="text-brand-red">*</span>
                    </label>
                    <input
                      id="sponsor-name"
                      type="text"
                      autoComplete="name"
                      className="field-input"
                      aria-invalid={Boolean(errors.fullName)}
                      {...register('fullName', {
                        required: 'Please enter your full name.',
                        minLength: { value: 2, message: 'Please enter your full name.' },
                      })}
                    />
                    {errors.fullName && <p className="field-error">{errors.fullName.message}</p>}
                  </div>

                  <div>
                    <label className="field-label" htmlFor="sponsor-email">
                      Email address <span className="text-brand-red">*</span>
                    </label>
                    <input
                      id="sponsor-email"
                      type="email"
                      autoComplete="email"
                      className="field-input"
                      aria-invalid={Boolean(errors.email)}
                      {...register('email', {
                        required: 'Please enter your email address.',
                        pattern: {
                          value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                          message: 'Please enter a valid email address.',
                        },
                      })}
                    />
                    {errors.email && <p className="field-error">{errors.email.message}</p>}
                  </div>

                  <div>
                    <label className="field-label" htmlFor="sponsor-phone">
                      Phone <span className="font-normal text-ink/40">(optional)</span>
                    </label>
                    <input
                      id="sponsor-phone"
                      type="tel"
                      autoComplete="tel"
                      className="field-input"
                      {...register('phone', {
                        maxLength: { value: 40, message: 'Please keep this under 40 characters.' },
                      })}
                    />
                    {errors.phone && <p className="field-error">{errors.phone.message}</p>}
                  </div>

                  <div>
                    <label className="field-label" htmlFor="sponsor-interest">
                      I am interested in
                    </label>
                    <select id="sponsor-interest" className="field-input" {...register('interest')}>
                      <option>Child sponsorship</option>
                      <option>General giving</option>
                      <option>Volunteering</option>
                      <option>Prayer and encouragement</option>
                      <option>Other</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="field-label" htmlFor="sponsor-message">
                      Your message <span className="text-brand-red">*</span>
                    </label>
                    <textarea
                      id="sponsor-message"
                      rows={5}
                      className="field-textarea"
                      placeholder="Tell us a little about your interest and any questions you have."
                      aria-invalid={Boolean(errors.message)}
                      {...register('message', {
                        required: 'Please share a short message.',
                        minLength: { value: 10, message: 'Please share at least a sentence.' },
                        maxLength: { value: 5000, message: 'Please keep your message under 5,000 characters.' },
                      })}
                    />
                    {errors.message && <p className="field-error">{errors.message.message}</p>}
                  </div>
                </div>

                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="sponsor-website">Leave this field empty</label>
                  <input id="sponsor-website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
                </div>

                <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="flex items-start gap-2 text-xs leading-5 text-ink/50">
                    <Lock size={14} className="mt-0.5 shrink-0 text-brand-green" aria-hidden="true" />
                    Your message is sent privately to the branch team.
                  </p>
                  <button type="submit" disabled={isSubmitting} className="btn-primary shrink-0">
                    {isSubmitting ? (
                      <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                    ) : (
                      <Send size={15} aria-hidden="true" />
                    )}
                    {isSubmitting ? 'Sending…' : 'Send inquiry'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      <section className="pb-20 sm:pb-24">
        <div className="container-x">
          <div className="flex flex-col items-center gap-6 rounded-[2rem] bg-brand-green px-6 py-10 text-center sm:px-10">
            <GraduationCap size={30} className="text-brand-gold" aria-hidden="true" />
            <div>
              <h2 className="text-balance font-display text-2xl font-semibold text-white sm:text-3xl">
                Prefer to support the work more broadly?
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-white/75">
                Gifts to the branch help sustain education, care, church ministry, and community
                programs for children and families.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/give" className="btn bg-white text-brand-green hover:bg-brand-cream">
                Explore giving
              </Link>
              <Link to="/contact" className="btn-outline">
                Contact the branch
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
