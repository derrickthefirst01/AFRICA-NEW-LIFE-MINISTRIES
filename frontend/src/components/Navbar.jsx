import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Heart,
  Mail,
  MapPin,
  Menu,
  Phone,
  X,
} from 'lucide-react';
import Logo from './Logo';
import SocialLinks from './SocialLinks';
import { useSiteSettings } from '../context/SiteSettingsContext';
import api from '../services/api';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  {
    label: 'About',
    to: '/about',
    children: [
      { label: 'About the Branch', to: '/about', description: 'Who we are and the community we serve' },
      { label: 'Our Ministry', to: '/our-ministry', description: 'The pillars that shape our work' },
      { label: 'Child Sponsorship', to: '/child-sponsorship', description: 'Walk with a child through education' },
    ],
  },
  { label: 'Programs', to: '/programs' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'News & Events', to: '/news' },
  { label: 'Contact', to: '/contact' },
  { label: 'Developer Team', to: '/developers' },
];

function isItemActive(item, pathname) {
  if (item.to === '/') return pathname === '/';
  if (pathname === item.to || pathname.startsWith(`${item.to}/`)) return true;
  return Boolean(
    item.children?.some(
      (child) => pathname === child.to || pathname.startsWith(`${child.to}/`),
    ),
  );
}

export default function Navbar() {
  const { settings } = useSiteSettings();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [developerPageVisible, setDeveloperPageVisible] = useState(false);
  const navRef = useRef(null);

  const isHome = pathname === '/';
  const transparent = isHome && !scrolled && !mobileOpen;

  useEffect(() => {
    api.get('/developers').then(() => setDeveloperPageVisible(true)).catch(() => setDeveloperPageVisible(false));
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!openMenu) return undefined;
    const onPointerDown = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) setOpenMenu(null);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [openMenu]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const linkTone = transparent
    ? 'text-white/80 hover:text-white'
    : 'text-brand-navy/70 hover:text-brand-green';
  const activeTone = transparent ? 'text-white' : 'text-brand-green';
  const underlineTone = transparent ? 'bg-brand-gold' : 'bg-brand-red';

  return (
    <header className="fixed inset-x-0 top-0 z-50" ref={navRef}>
      <div
        className={`hidden overflow-hidden bg-brand-navy text-white/65 transition-all duration-500 lg:block ${
          scrolled ? 'max-h-0 opacity-0' : 'max-h-12 opacity-100'
        }`}
      >
        <div className="container-x flex h-10 items-center justify-between gap-6 text-[11px] font-semibold tracking-wide">
          <div className="flex items-center gap-6">
            <span className="inline-flex items-center gap-2">
              <MapPin size={13} className="text-brand-gold" aria-hidden="true" />
              {settings.address || 'Bugesera District, Eastern Province, Rwanda'}
            </span>
            {settings.email && (
              <a
                href={`mailto:${settings.email}`}
                className="inline-flex items-center gap-2 transition hover:text-white"
              >
                <Mail size={13} className="text-brand-gold" aria-hidden="true" />
                {settings.email}
              </a>
            )}
            {settings.phone && (
              <a
                href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-2 transition hover:text-white"
              >
                <Phone size={13} className="text-brand-gold" aria-hidden="true" />
                {settings.phone}
              </a>
            )}
            {!settings.email && !settings.phone && (
              <Link to="/contact" className="inline-flex items-center gap-2 transition hover:text-white">
                <Mail size={13} className="text-brand-gold" aria-hidden="true" />
                Reach the branch team
              </Link>
            )}
          </div>
          <div className="flex items-center gap-4">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">
              Follow our journey
            </span>
            <SocialLinks variant="light" size={13} className="gap-1.5" />
          </div>
        </div>
      </div>

      <div
        className={`transition-all duration-300 ${
          transparent
            ? 'bg-gradient-to-b from-brand-navy/85 via-brand-navy/45 to-transparent'
            : 'nav-scrolled border-b border-brand-navy/5 bg-white/95 backdrop-blur-md'
        }`}
      >
        <div className="container-x flex h-[72px] items-center justify-between gap-6 lg:h-20">
          <Logo light={transparent} onDark={transparent} />

          <nav aria-label="Main navigation" className="hidden items-center gap-5 lg:flex xl:gap-7">
            {NAV_ITEMS.filter((item) => item.to !== '/developers' || developerPageVisible).map((item) =>
              item.children ? (
                <div
                  key={item.label}
                  className="relative flex h-20 items-center"
                  onMouseEnter={() => setOpenMenu(item.label)}
                  onMouseLeave={() => setOpenMenu(null)}
                >
                  <button
                    type="button"
                    aria-haspopup="true"
                    aria-expanded={openMenu === item.label}
                    onClick={() => setOpenMenu(item.label)}
                    className={`relative inline-flex h-full items-center gap-1.5 text-[12px] font-extrabold uppercase tracking-[0.13em] transition-colors ${
                      isItemActive(item, pathname) ? activeTone : linkTone
                    }`}
                  >
                    {item.label}
                    <ChevronDown
                      size={13}
                      aria-hidden="true"
                      className={`transition-transform duration-300 ${
                        openMenu === item.label ? 'rotate-180' : ''
                      }`}
                    />
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-5 left-1/2 h-0.5 w-5 -translate-x-1/2 rounded-full transition-transform duration-300 ${underlineTone} ${
                        isItemActive(item, pathname) ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </button>

                  {openMenu === item.label && (
                    <div className="absolute left-1/2 top-full z-50 w-[23rem] -translate-x-1/2 pt-2">
                      <div className="overflow-hidden rounded-2xl border border-brand-navy/5 bg-white p-2 shadow-2xl">
                        {item.children.map((child) => (
                          <Link
                            key={child.to}
                            to={child.to}
                            className="group flex items-start justify-between gap-3 rounded-xl px-4 py-3 transition hover:bg-brand-greenLight"
                          >
                            <span>
                              <span className="block text-[13px] font-extrabold text-brand-navy group-hover:text-brand-greenDark">
                                {child.label}
                              </span>
                              <span className="mt-0.5 block text-xs leading-5 text-ink/55">
                                {child.description}
                              </span>
                            </span>
                            <ChevronRight
                              size={15}
                              aria-hidden="true"
                              className="mt-1 shrink-0 text-brand-navy/25 transition group-hover:translate-x-0.5 group-hover:text-brand-green"
                            />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `relative inline-flex h-20 items-center text-[12px] font-extrabold uppercase tracking-[0.13em] transition-colors ${
                      isActive ? activeTone : linkTone
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {item.label}
                      <span
                        aria-hidden="true"
                        className={`absolute bottom-5 left-1/2 h-0.5 w-5 -translate-x-1/2 rounded-full transition-transform duration-300 ${underlineTone} ${
                          isActive ? 'scale-x-100' : 'scale-x-0'
                        }`}
                      />
                    </>
                  )}
                </NavLink>
              ),
            )}

            <Link
              to="/give"
              className="btn btn-red btn-sm ml-1 px-5 py-2.5 shadow-md shadow-brand-red/20"
            >
              <Heart size={13} aria-hidden="true" />
              Give Now
            </Link>
          </nav>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition lg:hidden ${
              transparent
                ? 'border-white/30 bg-white/10 text-white hover:bg-white hover:text-brand-navy'
                : 'border-brand-navy/10 bg-white text-brand-navy hover:border-brand-green hover:text-brand-green'
            }`}
          >
            {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-brand-navy/5 bg-brand-cream shadow-2xl lg:hidden"
        >
          <div className="container-x py-6">
            <nav aria-label="Mobile navigation" className="space-y-1">
              {NAV_ITEMS.map((item) => (
                <div key={item.label} className="border-b border-brand-navy/5 pb-1 last:border-none">
                  <NavLink
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-lg px-2 py-3 text-sm font-extrabold uppercase tracking-[0.1em] ${
                        isActive ? 'text-brand-green' : 'text-brand-navy'
                      }`
                    }
                  >
                    {item.label}
                    <ArrowUpRight size={15} aria-hidden="true" className="text-brand-navy/25" />
                  </NavLink>
                  {item.children && (
                    <div className="mb-2 ml-2 border-l border-brand-navy/10 pl-3">
                      {item.children.map((child) => (
                        <NavLink
                          key={child.to}
                          to={child.to}
                          onClick={() => setMobileOpen(false)}
                          className={({ isActive }) =>
                            `block rounded-lg px-2 py-2 text-[13px] font-semibold ${
                              isActive ? 'text-brand-green' : 'text-ink/70'
                            }`
                          }
                        >
                          {child.label}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link to="/give" onClick={() => setMobileOpen(false)} className="btn btn-red flex-1">
                <Heart size={15} aria-hidden="true" />
                Give Now
              </Link>
              <Link
                to="/child-sponsorship"
                onClick={() => setMobileOpen(false)}
                className="btn btn-ghost flex-1"
              >
                Sponsor a Child
              </Link>
            </div>

            <div className="mt-6 rounded-2xl bg-white p-4 shadow-sm">
              <p className="flex items-start gap-2.5 text-sm text-ink/70">
                <MapPin size={16} className="mt-0.5 shrink-0 text-brand-green" aria-hidden="true" />
                {settings.address || 'Bugesera District, Eastern Province, Rwanda'}
              </p>
              {settings.phone && (
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  className="mt-2 flex items-center gap-2.5 text-sm font-semibold text-brand-navy"
                >
                  <Phone size={16} className="shrink-0 text-brand-green" aria-hidden="true" />
                  {settings.phone}
                </a>
              )}
              {settings.email && (
                <a
                  href={`mailto:${settings.email}`}
                  className="mt-2 flex items-center gap-2.5 break-all text-sm font-semibold text-brand-navy"
                >
                  <Mail size={16} className="shrink-0 text-brand-green" aria-hidden="true" />
                  {settings.email}
                </a>
              )}
              <SocialLinks className="mt-4" />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
