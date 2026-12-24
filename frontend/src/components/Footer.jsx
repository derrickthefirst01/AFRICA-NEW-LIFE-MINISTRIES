import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Heart,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import Logo from './Logo';
import SocialLinks from './SocialLinks';
import NewsletterForm from './NewsletterForm';
import { useSiteSettings } from '../context/SiteSettingsContext';

const EXPLORE_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Programs', to: '/programs' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'News & Events', to: '/news' },
  { label: 'Developer Team', to: '/developers' },
  { label: 'Contact', to: '/contact' },
];

const MINISTRY_LINKS = [
  { label: 'Our Ministry', to: '/our-ministry' },
  { label: 'Child Sponsorship', to: '/child-sponsorship' },
  { label: 'Ways to Get Involved', to: '/give' },
  { label: 'Give Now', to: '/give' },
];

export default function Footer() {
  const { settings } = useSiteSettings();
  const footer = settings.footer || {};
  const year = new Date().getFullYear();
  const copyright =
    footer.copyright ||
    `© ${year} Africa New Life Ministries — Bugesera Branch. All rights reserved.`;

  return (
    <footer className="relative overflow-hidden bg-brand-navy text-white">
      <div className="surface-pattern absolute inset-0 opacity-30" aria-hidden="true" />
      <div
        className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand-green/20 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative">
        <div className="border-b border-white/10">
          <div className="container-x grid items-center gap-8 py-12 lg:grid-cols-[1.3fr_auto] lg:py-14">
            <div>
              <span className="eyebrow eyebrow-light">Partner with us</span>
              <h2 className="mt-4 max-w-2xl text-balance font-display text-3xl font-semibold leading-tight text-white sm:text-4xl">
                Together, we can carry hope further across Bugesera.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-white/55">
                Your prayer, time, and generosity help children learn, families grow stronger, and
                communities flourish.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/give" className="btn-red">
                <Heart size={15} aria-hidden="true" />
                Give Now
              </Link>
              <Link to="/child-sponsorship" className="btn-outline">
                Sponsor a Child
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        <div className="container-x grid gap-12 py-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <Logo light onDark />
            <p className="mt-6 max-w-sm text-sm leading-7 text-white/55">
              {footer.description ||
                "An Africa New Life Ministries branch in Bugesera District, Rwanda — sharing God's love through education, church ministry, health, and community development."}
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/60">
              <MapPin size={12} className="text-brand-gold" aria-hidden="true" />
              Bugesera District · Rwanda
            </p>
            <SocialLinks variant="light" className="mt-6" />
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-brand-gold">
              Explore
            </h3>
            <ul className="mt-5 space-y-3">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-sm text-white/60 transition hover:translate-x-0.5 hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-brand-gold">
              Our Ministry
            </h3>
            <ul className="mt-5 space-y-3">
              {MINISTRY_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-sm text-white/60 transition hover:translate-x-0.5 hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-8 space-y-3 border-t border-white/10 pt-6">
              <p className="flex items-start gap-2.5 text-sm leading-6 text-white/60">
                <MapPin size={15} className="mt-0.5 shrink-0 text-brand-gold" aria-hidden="true" />
                {settings.address || 'Bugesera District, Eastern Province, Rwanda'}
              </p>
              {settings.phone && (
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-2.5 text-sm text-white/60 transition hover:text-white"
                >
                  <Phone size={15} className="shrink-0 text-brand-gold" aria-hidden="true" />
                  {settings.phone}
                </a>
              )}
              {settings.email && (
                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-center gap-2.5 break-all text-sm text-white/60 transition hover:text-white"
                >
                  <Mail size={15} className="shrink-0 text-brand-gold" aria-hidden="true" />
                  {settings.email}
                </a>
              )}
              {!settings.phone && !settings.email && (
                <Link
                  to="/contact"
                  className="flex items-start gap-2.5 text-sm leading-6 text-white/60 transition hover:text-white"
                >
                  <Mail size={15} className="mt-0.5 shrink-0 text-brand-gold" aria-hidden="true" />
                  Send a message to the branch team
                </Link>
              )}
            </div>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-brand-gold">
              Stay Connected
            </h3>
            <p className="mt-5 text-sm leading-6 text-white/55">
              {footer.newsletterText ||
                'Stories of hope, ministry news, and ways to get involved — delivered with care.'}
            </p>
            <div className="mt-5">
              <NewsletterForm variant="dark" />
            </div>
            <p className="mt-3 text-[11px] leading-5 text-white/35">
              We respect your inbox. Your address is only used for branch updates.
            </p>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="container-x flex flex-col gap-4 py-6 text-[11px] text-white/40 sm:flex-row sm:items-center sm:justify-between">
            <p>{copyright}</p>
            <div className="flex flex-wrap items-center gap-5">
              <Link to="/contact" className="transition hover:text-white">
                Contact the branch
              </Link>
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-1.5 transition hover:text-white"
              >
                <LockKeyhole size={12} aria-hidden="true" />
                Staff Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
