'use client';

import { useEffect, useRef } from 'react';
import { trackServiceView } from '../lib/analytics/events';

/**
 * ServicePageViewTracker
 * Fires Meta Pixel 'ViewContent' and GA4 dataLayer 'view_item' events
 * with service-specific metadata and category.
 */
export default function ServicePageViewTracker({ service }) {
  const trackedRef = useRef(false);

  useEffect(() => {
    if (!service || trackedRef.current) return;
    trackedRef.current = true;

    trackServiceView({
      slug: service.slug,
      title: service.title,
      category: service.categoryName || 'Consultancy',
    });
  }, [service]);

  return null;
}
