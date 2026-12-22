import { Facebook, Instagram, Linkedin, Youtube } from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';

const socialDefinitions = [
  { key: 'facebook', label: 'Facebook', Icon: Facebook },
  { key: 'instagram', label: 'Instagram', Icon: Instagram },
  { key: 'youtube', label: 'YouTube', Icon: Youtube },
  { key: 'linkedin', label: 'LinkedIn', Icon: Linkedin },
];

export default function SocialLinks({ variant = 'dark', className = '', size = 17 }) {
  const { settings } = useSiteSettings();
  const social = settings?.social || {};

  const links = socialDefinitions.filter(({ key }) => social[key]);

  if (links.length === 0) return null;

  const base =
    variant === 'light'
      ? 'border-white/20 bg-white/10 text-white hover:border-white hover:bg-white hover:text-brand-navy'
      : 'border-brand-navy/10 bg-white text-brand-navy hover:border-brand-green hover:bg-brand-green hover:text-white';

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {links.map(({ key, label, Icon }) => (
        <a
          key={key}
          href={social[key]}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${label} (opens in a new tab)`}
          className={`flex h-9 w-9 items-center justify-center rounded-full border transition duration-300 ${base}`}
        >
          <Icon size={size} aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}
