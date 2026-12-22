import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, MapPin } from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { mediaUrl } from '../services/api';

const FALLBACK_IMAGES = ['/images/hero-boy.jpg', '/images/hero-girl.jpg', '/images/hero-students.jpg'];

export default function Hero() {
  const { settings } = useSiteSettings();
  const home = settings.homepage || {};

  const images = useMemo(() => {
    const list = Array.isArray(home.heroImages) && home.heroImages.length > 0 ? home.heroImages : FALLBACK_IMAGES;
    return list.slice(0, 6);
  }, [home.heroImages]);

  const [active, setActive] = useState(0);

  useEffect(() => {
    if (active > images.length - 1) setActive(0);
  }, [active, images.length]);

  useEffect(() => {
    if (images.length < 2) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % images.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [images.length]);

  const headline = home.headline || 'TRANSFORMING LIVES IN BUGESERA';
  const headlineWords = headline.trim().split(/\s+/);
  const headlineLast = headlineWords.length > 1 ? headlineWords.pop() : '';
  const headlineLead = headlineWords.join(' ');

  const primaryLabel = home.ctaPrimaryLabel || 'Discover Our Ministry';
  const primaryLink = home.ctaPrimaryLink || '/our-ministry';
  const secondaryLabel = home.ctaSecondaryLabel || 'Get Involved';
  const secondaryLink = home.ctaSecondaryLink || '/give';

  return (
    <section
      className="relative isolate flex min-h-[92svh] items-center overflow-hidden bg-brand-navy lg:min-h-[100svh]"
      aria-roledescription="Hero"
    >
      <div className="absolute inset-0" aria-hidden="true">
        {images.map((image, index) => (
          <img
            key={`${image}-${index}`}
            src={mediaUrl(image)}
            alt=""
            className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[2400ms] ease-out ${
              index === active ? 'scale-105 opacity-100' : 'scale-100 opacity-0'
            }`}
            loading={index === 0 ? 'eager' : 'lazy'}
            fetchpriority={index === 0 ? 'high' : 'auto'}
          />
        ))}
        <div className="absolute inset-0 hero-overlay" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-brand-navy/70 to-transparent" />
      </div>

      <div className="container-x relative z-10 pb-24 pt-36 sm:pb-28 lg:pb-32 lg:pt-40">
        <div className="max-w-4xl">
          <p className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.22em] text-white/80 backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-gold" aria-hidden="true" />
            Africa New Life Ministries · Bugesera Branch
          </p>

          <h1 className="mt-7 text-balance font-display text-[2.6rem] font-semibold leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-[4.4rem]">
            {headlineLead}{' '}
            {headlineLast && <span className="text-brand-gold">{headlineLast}</span>}
          </h1>

          <p className="mt-6 max-w-2xl text-pretty text-[15px] leading-7 text-white/75 sm:text-lg sm:leading-8">
            {home.subheadline ||
              "Sharing God's love, empowering children, strengthening families, and transforming communities through faith, education, and compassionate care."}
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link to={primaryLink} className="btn-primary">
              {primaryLabel}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to={secondaryLink} className="btn-outline">
              {secondaryLabel}
            </Link>
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-white/15 pt-6">
            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white/60">
              <MapPin size={14} className="text-brand-gold" aria-hidden="true" />
              Bugesera District · Eastern Province · Rwanda
            </span>
            <a
              href="#welcome"
              className="group inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white/60 transition hover:text-white"
            >
              Explore the branch
              <ChevronDown
                size={14}
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-y-0.5"
              />
            </a>
          </div>
        </div>
      </div>

      {images.length > 1 && (
        <div className="absolute bottom-8 right-5 z-10 flex items-center gap-2 sm:right-8 lg:right-10">
          {images.map((image, index) => (
            <button
              key={`dot-${image}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Show hero image ${index + 1} of ${images.length}`}
              aria-current={index === active}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                index === active ? 'w-10 bg-brand-gold' : 'w-4 bg-white/35 hover:bg-white/60'
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
