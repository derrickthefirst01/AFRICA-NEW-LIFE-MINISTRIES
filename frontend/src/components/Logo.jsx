import { Link } from 'react-router-dom';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { mediaUrl } from '../services/api';

export default function Logo({ to = '/', light = false, onDark = false, compact = false, className = '' }) {
  const { settings } = useSiteSettings();
  const logo = settings?.logo || '/logo/anlm-logo.svg';
  const branch = settings?.branchName || 'Bugesera Branch';

  return (
    <Link to={to} className={`flex items-center gap-3 ${className}`} aria-label="Africa New Life Ministries — Bugesera Branch home">
      <span className={light ? 'rounded-xl bg-white px-2.5 py-2 shadow-sm' : ''}>
        <img
          src={mediaUrl(logo)}
          alt="Africa New Life Ministries"
          className="h-9 w-auto sm:h-10"
          width="176"
          height="40"
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
        />
      </span>
      {!compact && (
        <span
          className={`hidden border-l pl-3 leading-tight sm:block ${
            onDark ? 'border-white/25' : 'border-brand-navy/15'
          }`}
        >
          <span
            className={`block text-[10px] font-extrabold uppercase tracking-[0.22em] ${
              onDark ? 'text-brand-gold' : 'text-brand-green'
            }`}
          >
            Bugesera
          </span>
          <span
            className={`block text-[10px] font-semibold uppercase tracking-[0.18em] ${
              onDark ? 'text-white/60' : 'text-brand-navy/55'
            }`}
          >
            {branch.replace(/^Bugesera\s*/i, '') || 'Branch'}
          </span>
        </span>
      )}
    </Link>
  );
}
