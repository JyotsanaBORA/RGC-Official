'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { initAttribution } from '../lib/analytics/attribution';
import { ANALYTICS_CONFIG } from '../lib/analytics/config';
import { trackLinkedInPageView, trackMetaEvent } from '../lib/analytics/events';

/**
 * MetaPixelTracker
 * Listens to client-side Next.js route transitions and fires PageView events to Meta Pixel & LinkedIn Insight Tag.
 * Also initializes campaign attribution (UTMs, fbclid, gclid, li_fat_id, referrers) across all pages.
 */
export default function MetaPixelTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isFirstMount = useRef(true);

  useEffect(() => {
    // 1. Initialize or update attribution parameters from URL / referrer
    initAttribution();

    // 2. Handle Meta Pixel & LinkedIn Insight Tag PageView
    // The initial hard page load already fires PageView inside MetaPixel.jsx / LinkedInInsightTag.jsx
    // Here we track all subsequent client-side Next.js route transitions.
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }

    trackMetaEvent('PageView');
    trackLinkedInPageView();

    // 3. Notify GTM dataLayer for GA4 / Google Ads unified multi-page tracking
    if (typeof window !== 'undefined' && Array.isArray(window.dataLayer)) {
      window.dataLayer.push({
        event: 'page_view',
        page_path: pathname,
        page_search: searchParams?.toString() || '',
      });
    }

    // 4. Notify GA4 direct tracking of client-side SPA route changes
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('config', ANALYTICS_CONFIG.gaId, {
        page_path: pathname,
        page_location: window.location.href,
        page_title: document.title,
      });
      window.gtag('event', 'page_view', {
        page_path: pathname,
        page_location: window.location.href,
      });
    }
  }, [pathname, searchParams]);

  return null;
}
