import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import api from '../services/api';
import Navbar from './Navbar';
import Footer from './Footer';
import InstallAppSection from './InstallAppSection';
import InstallAppFab from './InstallAppFab';

function getTrafficSource() {
  const params = new URLSearchParams(window.location.search);
  const taggedSource = params.get('utm_source');
  const campaign = params.get('utm_campaign') || '';
  if (taggedSource) return { source: taggedSource, campaign };
  if (!document.referrer) return { source: 'Direct', campaign: '' };
  try {
    const host = new URL(document.referrer).hostname.replace(/^www\./, '');
    return { source: host || 'Referral', campaign: '' };
  } catch {
    return { source: 'Referral', campaign: '' };
  }
}

export default function PublicLayout() {
  const location = useLocation();
  useEffect(() => {
    let visitorId;
    try {
      visitorId = window.localStorage.getItem('anlm_visitor_id');
      if (!visitorId) {
        visitorId = window.crypto?.randomUUID?.() || `${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}`;
        window.localStorage.setItem('anlm_visitor_id', visitorId);
      }
    } catch {
      visitorId = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}`;
    }
    const traffic = getTrafficSource();
    api.post('/website-analytics/track', {
      visitorId,
      page: location.pathname || '/',
      source: traffic.source,
      campaign: traffic.campaign,
    }).catch(() => {});
  }, [location.pathname]);
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only z-[60] rounded-br-xl bg-brand-green px-5 py-3 text-sm font-bold text-white focus:not-sr-only focus:fixed focus:left-0 focus:top-0"
      >
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <InstallAppSection />
      <Footer />
      <InstallAppFab />
    </div>
  );
}
