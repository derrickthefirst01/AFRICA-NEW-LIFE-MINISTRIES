import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api, { apiError } from '../services/api';

export const DEFAULT_PUBLIC_SETTINGS = {
  organizationName: 'Africa New Life Ministries',
  branchName: 'Bugesera Branch',
  logo: '/logo/anlm-logo.svg',
  email: '',
  phone: '',
  address: 'Bugesera District, Eastern Province, Rwanda',
  social: {
    facebook: 'https://www.facebook.com/africanewlife',
    instagram: 'https://instagram.com/africanewlife',
    youtube: 'https://www.youtube.com/channel/UCLfB9JKKiOn1F6Lw1xAKI6g',
    linkedin: 'https://www.linkedin.com/company/africa-new-life/',
  },
  homepage: {
    headline: 'TRANSFORMING LIVES IN BUGESERA',
    subheadline:
      "Sharing God's love, empowering children, strengthening families, and transforming communities through faith, education, and compassionate care.",
    heroImages: ['/images/hero-boy.jpg', '/images/hero-girl.jpg', '/images/hero-students.jpg'],
    ctaPrimaryLabel: 'Discover Our Ministry',
    ctaPrimaryLink: '/our-ministry',
    ctaSecondaryLabel: 'Get Involved',
    ctaSecondaryLink: '/give',
  },
  footer: {
    description:
      "An Africa New Life Ministries branch in Bugesera District, Rwanda — sharing God's love through education, church ministry, health, and community development.",
    newsletterText: 'Stories of hope, ministry news, and ways to get involved — delivered with care.',
    copyright: '',
  },
  about: {
    whoWeAre: '',
    history: '',
    vision: '',
    mission: '',
    community: '',
    story: '',
    values: [],
    leadership: [],
  },
  giving: {
    intro: '',
    bankName: '',
    accountName: '',
    accountNumber: '',
    mobileMoney: '',
    note: '',
  },
};

const SiteSettingsContext = createContext({
  settings: DEFAULT_PUBLIC_SETTINGS,
  loading: false,
  error: '',
  refresh: () => {},
});

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_PUBLIC_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/settings');
      setSettings({ ...DEFAULT_PUBLIC_SETTINGS, ...response.data.settings });
    } catch (err) {
      setError(apiError(err, 'Website settings could not be loaded.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const value = useMemo(() => ({ settings, loading, error, refresh: load }), [settings, loading, error, load]);

  return <SiteSettingsContext.Provider value={value}>{children}</SiteSettingsContext.Provider>;
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
