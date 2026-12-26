/**
 * Plain-language meaning of every lead status, shared by the admin panel and the Excel/CSV exports.
 */

// Payment stage of the ₹99 consultation (Order.status)
export const PAYMENT_STATUS = {
  paid: {
    label: 'Paid',
    icon: '✓',
    meaning: '₹99 payment succeeded. Confirmed booking; GST invoice emailed automatically.',
    action: 'Call within 24 hours. Top priority.',
  },
  failed: {
    label: 'Payment Failed',
    icon: '✕',
    meaning: 'Tried to pay but it did not go through (declined, cancelled or not verified). Reason shown below the badge.',
    action: 'Call and help them pay again. Any debited amount is auto-refunded by Razorpay.',
  },
  created: {
    label: 'Payment Started',
    icon: '⏳',
    meaning: 'Clicked "Pay ₹99" and opened the payment window, but no result came back.',
    action: 'Usually closed the payment window. Follow up if it stays like this.',
  },
  abandoned: {
    label: 'Left in Form',
    icon: '📝',
    meaning: 'Typed their phone or email in the booking form but never clicked Pay.',
    action: 'Warm lead. Call or WhatsApp to complete the booking.',
  },
  refunded: {
    label: 'Refunded',
    icon: '↩',
    meaning: 'Payment was refunded. Only set manually; Razorpay refunds are not synced.',
    action: 'No action needed.',
  },
  // Not an Order.status value: shown for ad landing-page leads who submitted the callback form (see leadStatusKey)
  callback: {
    label: 'Callback Requested',
    icon: '📞',
    meaning: 'Submitted the free callback form on an ad landing page. No payment involved.',
    action: 'Call back as soon as possible.',
  },
};

// Leads from the Meta/Google ad landing pages (callback forms, not the ₹99 booking)
export const isLandingPageLead = (order) =>
  Boolean(order) &&
  (order.notes?.lead_source === 'landing_page' ||
    Boolean(order.notes?.ad_platform) ||
    String(order.packageId || '').startsWith('ad-'));

export const isHomepageCallback = (order) =>
  Boolean(order) &&
  (order.notes?.lead_stage === 'homepage_callback_submitted' ||
    order.notes?.lead_source === 'rgc_homepage');

export const isCallbackRequest = (order) =>
  order?.notes?.lead_stage === 'ad_callback_submitted' ||
  order?.notes?.lead_stage === 'homepage_callback_submitted';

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
