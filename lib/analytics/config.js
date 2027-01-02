const parseConversionId = (raw) => {
  if (!raw) return null;
  const num = Number(String(raw).trim());
  return Number.isFinite(num) && num > 0 ? num : null;
};

/**
 * Analytics Configuration
 * Set your Google Tag Manager (GTM), GA4, Meta Pixel, or LinkedIn IDs here or in your .env.local file.
 */
export const ANALYTICS_CONFIG = {
  // Primary GTM ID (e.g., 'GTM-XXXXXXX') - recommended for running Ads
  gtmId: process.env.NEXT_PUBLIC_GTM_ID || 'GTM-WB37ZL9N',

  // Optional standalone Google Analytics 4 ID (e.g., 'G-XXXXXXXXXX')
  gaId: process.env.NEXT_PUBLIC_GA_ID || 'G-JF4S70XZMV',

  // Meta (Facebook) Pixel ID
  metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || '29128835793484861',

  // LinkedIn Insight Tag Partner ID
  linkedinPartnerId: process.env.NEXT_PUBLIC_LINKEDIN_PARTNER_ID || '10651348',

  // LinkedIn Event-Specific Conversion IDs (set via NEXT_PUBLIC_LINKEDIN_CONV_* env vars)
  linkedinConversions: {
    // 1. Main Website — Consultation, Services & Contact
    mainLead: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_MAIN_LEAD),
    mainSchedule: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_MAIN_SCHEDULE),
    mainViewContent: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_MAIN_VIEW_CONTENT),
    mainContact: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_MAIN_CONTACT),

    // 2. Vendor & Client Vetting
    vettingLead: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_VETTING_LEAD),
    vettingSchedule: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_VETTING_SCHEDULE),

    // 3. Careers (/careers) & Hiring Landing (/hiring)
    hiringViewContent: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_HIRING_VIEW_CONTENT),
    hiringLead: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_HIRING_LEAD),
    hiringSubmitApplication: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_HIRING_SUBMIT_APPLICATION),
    hiringCompleteRegistration: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_HIRING_COMPLETE_REGISTRATION),
    hiringRoleSelected: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_HIRING_ROLE_SELECTED),
    hiringApplicationStarted: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_HIRING_APPLICATION_STARTED),
    hiringCvAttached: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_HIRING_CV_ATTACHED),
    hiringCtaClick: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_HIRING_CTA_CLICK),
    hiringScrollDepth: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_HIRING_SCROLL_DEPTH),

    // 4. Ads Landing Pages — Bookkeeping & Accountancy (v1 & v2)
    adsBookkeepingViewContent: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_ADS_BOOKKEEPING_VIEW_CONTENT),
    adsBookkeepingLead: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_ADS_BOOKKEEPING_LEAD),
    adsBookkeepingSchedule: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_ADS_BOOKKEEPING_SCHEDULE),
    adsBookkeepingDraftLead: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_ADS_BOOKKEEPING_DRAFT_LEAD),
    adsBookkeepingFormStarted: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_ADS_BOOKKEEPING_FORM_STARTED),
    adsBookkeepingServiceSelected: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_ADS_BOOKKEEPING_SERVICE_SELECTED),
    adsBookkeepingCtaClick: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_ADS_BOOKKEEPING_CTA_CLICK),
    adsBookkeepingScrollDepth: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_ADS_BOOKKEEPING_SCROLL_DEPTH),

    // 5. Ads Landing Pages — Software Development (v1 & v2)
    adsSoftwareViewContent: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_ADS_SOFTWARE_VIEW_CONTENT),
    adsSoftwareLead: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_ADS_SOFTWARE_LEAD),
    adsSoftwareSchedule: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_ADS_SOFTWARE_SCHEDULE),
    adsSoftwareDraftLead: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_ADS_SOFTWARE_DRAFT_LEAD),
    adsSoftwareFormStarted: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_ADS_SOFTWARE_FORM_STARTED),
    adsSoftwareServiceSelected: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_ADS_SOFTWARE_SERVICE_SELECTED),
    adsSoftwareCtaClick: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_ADS_SOFTWARE_CTA_CLICK),
    adsSoftwareScrollDepth: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_ADS_SOFTWARE_SCROLL_DEPTH),

    // 6. Sitewide UI & Engagement Custom Events
    faqQuestionViewed: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_FAQ_QUESTION_VIEWED),
    posterBannerClick: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_POSTER_BANNER_CLICK),
    mobileStickyCtaClick: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_MOBILE_STICKY_CTA_CLICK),
    payrollPosterDirectContact: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_PAYROLL_POSTER_DIRECT_CONTACT),
    webDevPosterDirectContact: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_WEBDEV_POSTER_DIRECT_CONTACT),
    chatbotOpened: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_CHATBOT_OPENED),
    chatbotCtaClick: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_CHATBOT_CTA_CLICK),
    chatbotWhatsAppClick: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_CHATBOT_WHATSAPP_CLICK),
    chatbotQuickPrompt: parseConversionId(process.env.NEXT_PUBLIC_LINKEDIN_CONV_CHATBOT_QUICK_PROMPT),
  },
};
