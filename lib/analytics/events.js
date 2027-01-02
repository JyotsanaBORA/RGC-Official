'use client';

import { ANALYTICS_CONFIG } from './config.js';

/**
 * Safe dataLayer pusher for Google Ads & GA4 conversions.
 * Zero external libraries needed.
 */
export function trackEvent(eventName, params = {}) {
  if (typeof window === 'undefined') return;

  // 1. Google Tag Manager (dataLayer push)
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: eventName,
    timestamp: new Date().toISOString(),
    ...params,
  });

  // 2. Google Analytics 4 direct (gtag)
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }
}

function dispatchMeta(method, eventName, params = {}, attempt = 0) {
  if (typeof window === 'undefined') return;
  if (typeof window.fbq === 'function') {
    window.fbq(method, eventName, params);
    return;
  }
  // MetaPixel loads via next/script afterInteractive; retry briefly on initial hard page load
  if (attempt < 20) {
    setTimeout(() => dispatchMeta(method, eventName, params, attempt + 1), 150);
  }
}

/**
 * Safe Meta Pixel event tracker
 */
export function trackMetaEvent(eventName, params = {}) {
  dispatchMeta('track', eventName, params);
}

/**
 * Safe Meta Pixel custom event tracker
 */
export function trackMetaCustom(eventName, params = {}) {
  dispatchMeta('trackCustom', eventName, params);
}

function dispatchLinkedIn(payload, attempt = 0) {
  if (typeof window === 'undefined') return;
  if (typeof window.lintrk === 'function') {
    if (payload !== undefined) {
      window.lintrk('track', payload);
    } else {
      window.lintrk('track');
    }
    return;
  }
  // LinkedInInsightTag loads via next/script afterInteractive; retry briefly on initial hard page load
  if (attempt < 20) {
    setTimeout(() => dispatchLinkedIn(payload, attempt + 1), 150);
  }
}

/**
 * Fires a LinkedIn Insight Tag virtual page view on client-side route transitions.
 */
export function trackLinkedInPageView() {
  if (!ANALYTICS_CONFIG.linkedinPartnerId) return;
  dispatchLinkedIn();
}

/**
 * Safe LinkedIn event-specific conversion tracker.
 * Resolves numeric conversion_id from ANALYTICS_CONFIG.linkedinConversions[conversionKey].
 */
export function trackLinkedInConversion(conversionKey) {
  if (!conversionKey) return;
  const conversionId =
    typeof conversionKey === 'number'
      ? conversionKey
      : ANALYTICS_CONFIG.linkedinConversions?.[conversionKey];
  if (!Number.isFinite(conversionId) || conversionId <= 0) return;
  dispatchLinkedIn({ conversion_id: conversionId });
}

const AD_LANDING_LINKEDIN_MAPS = {
  bookkeeping: {
    ViewContent: 'adsBookkeepingViewContent',
    Lead: 'adsBookkeepingLead',
    Schedule: 'adsBookkeepingSchedule',
    DraftLeadCaptured: 'adsBookkeepingDraftLead',
    FormStarted: 'adsBookkeepingFormStarted',
    ServiceInterestSelected: 'adsBookkeepingServiceSelected',
    LandingCTAClick: 'adsBookkeepingCtaClick',
    LandingScrollDepth: 'adsBookkeepingScrollDepth',
  },
  software: {
    ViewContent: 'adsSoftwareViewContent',
    Lead: 'adsSoftwareLead',
    Schedule: 'adsSoftwareSchedule',
    DraftLeadCaptured: 'adsSoftwareDraftLead',
    FormStarted: 'adsSoftwareFormStarted',
    ServiceInterestSelected: 'adsSoftwareServiceSelected',
    LandingCTAClick: 'adsSoftwareCtaClick',
    LandingScrollDepth: 'adsSoftwareScrollDepth',
  },
};

/**
 * Fires the split LinkedIn conversion event for ad landing pages.
 */
export function trackAdLandingLinkedInEvent(vertical, eventName) {
  const key = AD_LANDING_LINKEDIN_MAPS[vertical]?.[eventName];
  if (key) {
    trackLinkedInConversion(key);
  }
}

/**
 * Fires when a user submits the consultation inquiry form.
 */
export function trackLeadSubmission(formData = {}) {
  trackEvent('lead_form_submitted', {
    form_name: formData.form_name || 'consultation_inquiry',
    service_interest: formData.service || formData.service_requested || 'general',
    company: formData.company || '',
  });
  trackMetaEvent('Lead', {
    content_name: formData.service || formData.service_requested || 'general',
  });
  if (formData.linkedinConversionKey !== false) {
    trackLinkedInConversion(formData.linkedinConversionKey || 'mainLead');
  }
}

/**
 * Fires when a candidate submits a career application.
 */
export function trackCareerSubmission(jobTitle = '') {
  trackEvent('career_application_submitted', {
    job_title: jobTitle,
  });
  trackMetaEvent('SubmitApplication', {
    content_name: jobTitle,
    content_category: 'Recruitment',
    job_title: jobTitle,
  });
  trackLinkedInConversion('hiringSubmitApplication');
}

/**
 * Fires ViewContent (Meta) and view_item_list (GA4/GTM) on the /hiring Meta Ads landing page.
 */
export function trackHiringPageView({ jobCount = 0, preselectedRole = '' } = {}) {
  trackEvent('view_item_list', {
    item_list_id: 'hiring_open_positions',
    item_list_name: 'Careers Hiring Landing Page',
    job_count: Number(jobCount),
    preselected_role: preselectedRole || '',
  });
  trackMetaEvent('ViewContent', {
    content_name: preselectedRole ? `Hiring: ${preselectedRole}` : 'Careers Hiring Landing Page',
    content_category: 'Recruitment',
    content_type: 'job_listing',
    num_items: Number(jobCount),
  });
  trackLinkedInConversion('hiringViewContent');
}

/**
 * Fires when a visitor clicks a specific job card / role on /hiring.
 */
export function trackHiringRoleSelected({ position = '', department = '', slug = '' } = {}) {
  trackEvent('hiring_role_selected', {
    item_name: position,
    item_category: department,
    position_slug: slug,
  });
  trackMetaCustom('RoleSelected', {
    position,
    department,
    position_slug: slug,
  });
  trackLinkedInConversion('hiringRoleSelected');
}

/**
 * Fires once when a visitor begins interacting with the hiring application form.
 */
export function trackHiringFormStart({ position = 'General Application', slug = 'general-pool' } = {}) {
  trackEvent('hiring_form_start', {
    position,
    position_slug: slug,
  });
  trackMetaCustom('ApplicationStarted', {
    position,
    position_slug: slug,
  });
  trackLinkedInConversion('hiringApplicationStarted');
}

/**
 * Fires Meta `Lead` + GA4 `generate_lead` when a candidate's contact details are captured
 * (via auto-draft lead capture or quick-apply trigger).
 */
export function trackHiringLeadCaptured({ position = 'General Application', slug = 'general-pool', triggerSource = 'form_draft' } = {}) {
  trackEvent('generate_lead', {
    form_name: 'hiring_application',
    position,
    position_slug: slug,
    trigger_source: triggerSource,
  });
  trackMetaEvent('Lead', {
    content_name: position,
    content_category: 'Hiring',
    position_slug: slug,
    trigger_source: triggerSource,
  });
  trackLinkedInConversion('hiringLead');
}

/**
 * Fires full conversion triggers on /hiring when application + CV are submitted to DB.
 */
export function trackHiringApplicationSubmitted({
  position = '',
  folder = '',
  experience = '',
  location = '',
  applicationId = '',
} = {}) {
  trackEvent('career_application_submitted', {
    job_title: position,
    cv_folder: folder,
    experience,
    location,
    application_id: applicationId,
  });
  trackMetaEvent('SubmitApplication', {
    content_name: position,
    content_category: 'Recruitment',
    cv_folder: folder,
    application_id: applicationId,
  });
  trackMetaEvent('CompleteRegistration', {
    content_name: position,
    status: 'submitted',
    application_id: applicationId,
  });
  trackLinkedInConversion('hiringSubmitApplication');
  trackLinkedInConversion('hiringCompleteRegistration');
}

/**
 * Fires scroll-depth milestone triggers on /hiring for Meta & GA4 retargeting audiences.
 */
export function trackHiringScrollDepth(percent = 50) {
  trackEvent('hiring_scroll_depth', {
    percent_scrolled: percent,
  });
  trackMetaCustom('HiringScrollDepth', {
    percent_scrolled: percent,
  });
  trackLinkedInConversion('hiringScrollDepth');
}

/**
 * Fires when a candidate selects/drops a CV file into the upload zone.
 */
export function trackHiringCvAttached({ position = '', slug = '', fileExt = '', fileSizeKb = 0 } = {}) {
  trackEvent('hiring_cv_attached', {
    position,
    position_slug: slug,
    file_type: fileExt,
    file_size_kb: Number(fileSizeKb),
  });
  trackMetaCustom('CVAttached', {
    position,
    position_slug: slug,
    file_type: fileExt,
  });
  trackLinkedInConversion('hiringCvAttached');
}

/**
 * Fires when a visitor clicks a primary Apply CTA button on /hiring.
 */
export function trackHiringCtaClick(ctaLocation = 'hero') {
  trackEvent('hiring_cta_click', {
    cta_location: ctaLocation,
  });
  trackMetaCustom('HiringCTAClick', {
    cta_location: ctaLocation,
  });
  trackLinkedInConversion('hiringCtaClick');
}

/**
 * Fires when a user clicks a phone, email, or direct WhatsApp link.
 */
export function trackContactClick(type, value) {
  trackEvent('contact_click', {
    contact_type: type, // 'phone' | 'email' | 'whatsapp'
    contact_value: value,
  });
  trackMetaEvent('Contact', {
    contact_type: type,
  });
  trackLinkedInConversion('mainContact');
}

/**
 * Fires ViewContent (Meta) and view_item (GA4 dataLayer) on service practice pages.
 */
export function trackServiceView({ slug, title, category }) {
  trackEvent('view_item', {
    item_id: slug,
    item_name: title,
    item_category: category,
  });
  trackMetaEvent('ViewContent', {
    content_name: title,
    content_category: category,
    content_ids: [slug],
    content_type: 'product',
  });
  trackLinkedInConversion('mainViewContent');
}

