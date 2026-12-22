import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
} from 'lucide-react';
import PageHero from '../components/PageHero';
import Reveal from '../components/Reveal';
import SocialLinks from '../components/SocialLinks';
import api, { apiError } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { usePageMeta } from '../hooks/usePageMeta';

export default function Contact() {
  usePageMeta(
    'Contact',
    'Contact Africa New Life Ministries — Bugesera Branch. Send a message to the branch team in Bugesera District, Rwanda.',
  );

  const { settings } = useSiteSettings();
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
      subject: '',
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
        subject: values.subject.trim(),
        message: values.message.trim(),
        website: values.website,
      });
      setSubmitted(true);
      reset();
      toast.success('Thank you. Your message has been sent to the branch team.');
    } catch (error) {
      toast.error(apiError(error, 'Your message could not be sent. Please try again.'));
    }
  }

  return (
    <>
      <PageHero
        image="/images/bugesera-landscape.jpg"
        eyebrow="Contact"
        title="We would love to hear from you."
        description="Reach the branch team with questions about the ministry, sponsorship, giving, volunteering, or prayer."
        height="lg"
      >
        <div className="flex flex-wrap gap-3">
          {settings.email && (
            <a href={`mailto:${settings.email}`} className="btn-primary">
              <Mail size={15} aria-hidden="true" />
              Email the branch
            </a>
          )}
          <a href="#contact-form" className="btn-outline">
            Send a message
            <ArrowRight size={15} aria-hidden="true" />
          </a>
        </div>
      </PageHero>

      <section id="contact-form" className="section scroll-mt-24">
        <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <span className="eyebrow">Get in touch</span>
            <h2 className="mt-4 section-title">Talk with the branch team.</h2>
            <p className="section-lead">
              Use the form to send a private message. The branch will respond as soon as possible.
            </p>

            <div className="mt-8 space-y-4">
              <div className="rounded-2xl bg-white p-5 shadow-soft">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-greenLight text-brand-green">
                    <MapPin size={19} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink/40">
                      Location
                    </p>
                    <p className="mt-1 text-sm font-semibold leading-6 text-brand-navy">
                      {settings.address || 'Bugesera District, Eastern Province, Rwanda'}
                    </p>
                  </div>
                </div>
              </div>

              {settings.email && (
                <div className="rounded-2xl bg-white p-5 shadow-soft">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-greenLight text-brand-green">
                      <Mail size={19} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink/40">
                        Email
                      </p>
                      <a
                        href={`mailto:${settings.email}`}
                        className="mt-1 block break-all text-sm font-semibold text-brand-navy transition hover:text-brand-green"
                      >
                        {settings.email}
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {settings.phone && (
                <div className="rounded-2xl bg-white p-5 shadow-soft">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-greenLight text-brand-green">
                      <Phone size={19} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink/40">
                        Phone
                      </p>
                      <a
                        href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                        className="mt-1 block text-sm font-semibold text-brand-navy transition hover:text-brand-green"
                      >
                        {settings.phone}
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {!settings.email && !settings.phone && (
                <div className="rounded-2xl border border-brand-gold/30 bg-brand-gold/[0.08] p-5">
                  <p className="text-sm font-bold text-brand-navy">Contact details are being confirmed</p>
                  <p className="mt-1 text-xs leading-6 text-ink/60">
                    The branch has not yet published direct phone or email details on this website.
                    Please use the form below, and the team will respond through the contact
                    information you provide.
                  </p>
                </div>
              )}

              <div className="rounded-2xl bg-white p-5 shadow-soft">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink/40">
                  Follow the branch
                </p>
                <SocialLinks className="mt-3" />
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-brand-navy/5 bg-brand-sand/60 p-5">
                <Clock size={18} className="mt-0.5 shrink-0 text-brand-red" aria-hidden="true" />
                <p className="text-xs leading-6 text-ink/60">
                  Response times vary. Messages are received by the branch team and handled in the
                  order they arrive.
                </p>
              </div>
            </div>
          </div>

          <Reveal delay={80}>
            <div id="message-form" className="rounded-3xl bg-white p-6 shadow-card sm:p-8">
              {submitted ? (
                <div className="flex min-h-[460px] flex-col items-center justify-center text-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-greenLight text-brand-green">
                    <CheckCircle2 size={32} aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-display text-2xl font-semibold text-brand-navy">
                    Message received.
                  </h3>
                  <p className="mt-3 max-w-sm text-sm leading-6 text-ink/60">
                    Thank you for reaching out. The branch team will respond using the contact details
                    you provided.
                  </p>
                  <div className="mt-7 flex flex-wrap justify-center gap-3">
                    <button type="button" onClick={() => setSubmitted(false)} className="btn-soft">
                      Send another message
                    </button>
                    <Link to="/child-sponsorship" className="btn-ghost">
                      Child sponsorship
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-greenLight text-brand-green">
                      <MessageSquare size={21} aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-display text-xl font-semibold text-brand-navy">Send a message</h3>
                      <p className="text-xs text-ink/50">Fields marked * are required.</p>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)} className="mt-6" noValidate>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label className="field-label" htmlFor="contact-name">
                          Full name <span className="text-brand-red">*</span>
                        </label>
                        <input
                          id="contact-name"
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
                        <label className="field-label" htmlFor="contact-email">
                          Email address <span className="text-brand-red">*</span>
                        </label>
                        <input
                          id="contact-email"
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
                        <label className="field-label" htmlFor="contact-phone">
                          Phone <span className="font-normal text-ink/40">(optional)</span>
                        </label>
                        <input
                          id="contact-phone"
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
                        <label className="field-label" htmlFor="contact-subject">
                          Subject <span className="text-brand-red">*</span>
                        </label>
                        <input
                          id="contact-subject"
                          type="text"
                          className="field-input"
                          placeholder="How can we help?"
                          aria-invalid={Boolean(errors.subject)}
                          {...register('subject', {
                            required: 'Please add a subject.',
                            maxLength: { value: 200, message: 'Please keep the subject under 200 characters.' },
                          })}
                        />
                        {errors.subject && <p className="field-error">{errors.subject.message}</p>}
                      </div>

                      <div className="sm:col-span-2">
                        <label className="field-label" htmlFor="contact-message">
                          Message <span className="text-brand-red">*</span>
                        </label>
                        <textarea
                          id="contact-message"
                          rows={6}
                          className="field-textarea"
                          placeholder="Write your message to the branch team."
                          aria-invalid={Boolean(errors.message)}
                          {...register('message', {
                            required: 'Please write a message.',
                            minLength: { value: 10, message: 'Please write at least a sentence.' },
                            maxLength: {
                              value: 5000,
                              message: 'Please keep your message under 5,000 characters.',
                            },
                          })}
                        />
                        {errors.message && <p className="field-error">{errors.message.message}</p>}
                      </div>
                    </div>

                    <div className="sr-only" aria-hidden="true">
                      <label htmlFor="contact-website">Leave this field empty</label>
                      <input
                        id="contact-website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        {...register('website')}
                      />
                    </div>

                    <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs leading-5 text-ink/45">
                        Your message is sent privately to the branch team. Please do not include
                        passwords or bank details.
                      </p>
                      <button type="submit" disabled={isSubmitting} className="btn-primary shrink-0">
                        {isSubmitting ? (
                          <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                        ) : (
                          <Send size={15} aria-hidden="true" />
                        )}
                        {isSubmitting ? 'Sending…' : 'Send message'}
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="pb-20 sm:pb-24">
        <div className="container-x">
          <div className="overflow-hidden rounded-[2rem] border border-brand-navy/5 bg-white shadow-card">
            <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div>
                <span className="eyebrow">Find the community</span>
                <h2 className="mt-4 section-title text-3xl">Bugesera District, Rwanda.</h2>
                <p className="mt-3 text-sm leading-6 text-ink/60">
                  Bugesera is located in Eastern Province, about one hour south of Kigali. The map
                  shows the district, not a precise office pin — please contact the branch before
                  visiting.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link to="/about" className="btn-soft btn-sm">
                    About the branch
                  </Link>
                  <Link to="/programs" className="btn-ghost btn-sm">
                    Explore programs
                  </Link>
                </div>
              </div>
              <div className="overflow-hidden rounded-2xl bg-brand-sand">
                <iframe
                  title="Map of Bugesera District, Rwanda"
                  src="https://www.google.com/maps?q=Bugesera%20District%2C%20Eastern%20Province%2C%20Rwanda&output=embed"
                  width="100%"
                  height="320"
                  style={{ border: 0 }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
