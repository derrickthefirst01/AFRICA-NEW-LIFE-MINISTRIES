import { useEffect } from 'react';

const SITE_NAME = 'Africa New Life Ministries — Bugesera Branch';

function upsertMeta(selector, attribute, key, value) {
  let tag = document.head.querySelector(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', value);
}

export function usePageMeta(title, description) {
  useEffect(() => {
    const pageTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    document.title = pageTitle;
    upsertMeta('meta[name="description"]', 'name', 'description', description || SITE_NAME);
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', pageTitle);
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', description || SITE_NAME);
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);
  }, [title, description]);
}
