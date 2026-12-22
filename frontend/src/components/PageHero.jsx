import Reveal from './Reveal';

export default function PageHero({
  image,
  eyebrow,
  title,
  description,
  children,
  height = 'md',
}) {
  const heights = {
    sm: 'min-h-[320px]',
    md: 'min-h-[420px] sm:min-h-[480px]',
    lg: 'min-h-[520px]',
  };

  return (
    <section className={`relative isolate flex ${heights[height] || heights.md} items-end overflow-hidden bg-brand-navy`}>
      {image ? (
        <img
          src={image}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
          fetchpriority="high"
        />
      ) : (
        <div className="absolute inset-0 surface-pattern bg-brand-navy" />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-brand-navy via-brand-navy/80 to-brand-navy/25" />
      <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/80 via-transparent to-brand-navy/20" />

      <div className="container-x relative z-10 pb-14 pt-28 sm:pb-20 sm:pt-32">
        <Reveal>
          {eyebrow && <span className="eyebrow eyebrow-light">{eyebrow}</span>}
          <h1 className="mt-4 max-w-4xl text-balance font-display text-4xl font-semibold leading-[1.03] text-white sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          {description && (
            <p className="mt-5 max-w-2xl text-pretty text-[15px] leading-7 text-white/75 sm:text-base">
              {description}
            </p>
          )}
          {children && <div className="mt-7">{children}</div>}
        </Reveal>
      </div>
    </section>
  );
}
