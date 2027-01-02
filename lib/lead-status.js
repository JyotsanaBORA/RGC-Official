/**
 * Plain-language meaning of every lead status, shared by the admin panel and the Excel/CSV exports.
 */

// Lead stages rendered across Admin CRM and Excel/CSV exports
export const CALLBACK_STAGES = [
  'ad_callback_submitted',
  'homepage_callback_submitted',
  'service_callback_submitted',
  'contact_callback_submitted',
];

export const PAYMENT_STATUS = {
  paid: {
    label: 'Paid',
    icon: '✓',
    meaning: 'Historical paid consultation record from prior payment flow.',
    action: 'Call if still pending follow-up.',
  },
  failed: {
    label: 'Payment Failed',
    icon: '✕',
    meaning: 'Historical failed payment attempt from prior payment flow.',
    action: 'Follow up via callback if still open.',
  },
  created: {
    label: 'Incomplete Checkout',
    icon: '⏳',
    meaning: 'Historical checkout started under the prior payment flow without completion.',
    action: 'Follow up via callback if still open.',
  },
  abandoned: {
    label: 'Left in Form',
    icon: '📝',
    meaning: 'Typed their phone or email in the enquiry form without submitting.',
    action: 'Warm lead. Call or WhatsApp to complete the enquiry.',
  },
  refunded: {
    label: 'Refunded',
    icon: '↩',
    meaning: 'Historical refunded payment record.',
    action: 'No action needed.',
  },
  // Stored under status='abandoned' with a submitted callback lead_stage; separated by leadStatusKey()
  callback: {
    label: 'Callback Requested',
    icon: '📞',
    meaning: 'Submitted a free callback / query form on the website. No payment involved.',
    action: 'Call back as soon as possible.',
  },
};

// Leads from the Meta/Google ad landing pages (callback forms, not paid bookings)
export const isLandingPageLead = (order) =>
  Boolean(order) &&
  (order.notes?.lead_source === 'landing_page' ||
    Boolean(order.notes?.ad_platform) ||
    String(order.packageId || '').startsWith('ad-'));

export const isHomepageCallback = (order) =>
  Boolean(order) &&
  (order.notes?.lead_stage === 'homepage_callback_submitted' ||
    order.notes?.lead_source === 'rgc_homepage');

export const isServiceCallback = (order) =>
  Boolean(order) &&
  (order.notes?.lead_stage === 'service_callback_submitted' ||
    order.notes?.lead_source === 'rgc_service_page');

export const isContactCallback = (order) =>
  Boolean(order) &&
  (order.notes?.lead_stage === 'contact_callback_submitted' ||
    order.notes?.lead_source === 'rgc_contact_page');

export const isCallbackRequest = (order) =>
  CALLBACK_STAGES.includes(order?.notes?.lead_stage);

// Leads awaiting first call action: submitted callback requests or historical paid bookings
export const needsCallAction = (order) =>
  Boolean(order) &&
  (order.status === 'paid' || isCallbackRequest(order)) &&
  (order.callStatus || 'pending') === 'pending';

// True partial form drafts (excludes submitted callback requests stored with status='abandoned')
export const isAbandonedDraft = (order) =>
  Boolean(order) && order.status === 'abandoned' && !isCallbackRequest(order);

// Status key for labels: callback requests are stored as 'abandoned' but must not read as "Left in Form"
export const leadStatusKey = (order) => (isCallbackRequest(order) ? 'callback' : order?.status || 'created');

// Follow-up call stage, set from the admin panel (Order.callStatus); keys must match the Order model enum
export const CALL_STATUS = {
  pending: {
    label: 'Needs Call',
    icon: '📞',
    meaning: 'Not called yet. Every new lead starts here.',
    bg: '#FEF3C7',
    color: '#92400E',
  },
  called: {
    label: 'Called / Briefed',
    icon: '✅',
    meaning: 'Consultation call done.',
    bg: '#ECFDF5',
    color: '#047857',
  },
  follow_up: {
    label: 'Follow-Up Needed',
    icon: '🔁',
    meaning: 'Spoke to them; another call is needed (deciding, sending details).',
    bg: '#EFF6FF',
    color: '#1D4ED8',
  },
  no_answer: {
    label: 'No Answer / Retry',
    icon: '📵',
    meaning: 'Called but they did not pick up, or phone switched off. Try again.',
    bg: '#FEF2F2',
    color: '#B91C1C',
  },
  wrong_number: {
    label: 'Wrong / Invalid Number',
    icon: '🚫',
    meaning: 'Number is wrong, not in service or belongs to someone else. Try the email or WhatsApp instead.',
    bg: '#FDF2F8',
    color: '#BE185D',
  },
  not_interested: {
    label: 'Not Interested',
    icon: '👎',
    meaning: 'Reached them, but they do not want the service. Note the reason in Call Notes.',
    bg: '#F5F3FF',
    color: '#6D28D9',
  },
  closed: {
    label: 'Completed / Closed',
    icon: '🔒',
    meaning: 'Finished: became a client or the matter is closed. Note the outcome in Call Notes.',
    bg: '#F1F5F9',
    color: '#475569',
  },
};

export const paymentStatusInfo = (status) =>
  PAYMENT_STATUS[status] || { label: status || 'Unknown', icon: '•', meaning: '', action: '' };

export const callStatusInfo = (status) => CALL_STATUS[status] || CALL_STATUS.pending;
