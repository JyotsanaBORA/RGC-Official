import fs from 'fs';
import crypto from 'crypto';

/**
 * Read-only Google Analytics 4 and Search Console data for the performance report,
 * via a service account key (no extra npm packages).
 *
 * Env:
 *   GOOGLE_SERVICE_ACCOUNT_KEY_FILE  path to the service account JSON key (keep it outside the repo)
 *   GA4_PROPERTY_ID                  numeric GA4 property ID (Admin → Property details), not the G- measurement ID
 *   GSC_SITE_URL                     Search Console property, e.g. sc-domain:reddingtonglobal.com
 */

const SCOPES = [
  'https://www.googleapis.com/auth/analytics.readonly',
  'https://www.googleapis.com/auth/webmasters.readonly',
].join(' ');

// Website events worth reporting, with the label shown in the email
export const KEY_EVENTS = {
  lead_form_submitted: 'Consultation forms submitted',
  begin_checkout: '₹99 payments started',
  purchase: '₹99 payments completed',
  contact_click: 'Call / WhatsApp / email taps',
  plan_interest_selected: 'Plan selected on a service page',
  chatbot_open: 'Chatbot opened',
  chatbot_whatsapp_click: 'WhatsApp from chatbot',
};

const base64url = (input) => Buffer.from(input).toString('base64url');

function loadServiceAccount() {
  const file = process.env.GOOGLE_SERVICE_ACCOUNT_KEY_FILE;
  if (!file) return null;
  if (!fs.existsSync(file)) throw new Error(`Service account key file not found: ${file}`);
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

let cachedToken = null;

async function getAccessToken() {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken.token;

  const key = loadServiceAccount();
  if (!key) return null;

  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = base64url(
    JSON.stringify({ iss: key.client_email, scope: SCOPES, aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })
  );
  const signature = crypto.createSign('RSA-SHA256').update(`${header}.${claims}`).sign(key.private_key, 'base64url');

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${header}.${claims}.${signature}`,
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Google sign-in failed: ${data.error_description || data.error || res.status}`);

  cachedToken = { token: data.access_token, expiresAt: Date.now() + data.expires_in * 1000 };
  return cachedToken.token;
}

async function googlePost(url, body) {
  const token = await getAccessToken();
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || `HTTP ${res.status}`);
  return data;
}

const num = (v) => Number(v || 0);

/**
 * GA4 traffic for the current period, with totals and key events for the previous period to compare.
 * Ranges are { start: 'YYYY-MM-DD', end: 'YYYY-MM-DD' }.
 * Returns null when GA4 is not configured.
 */
export async function fetchGa4Traffic(current, previous) {
  const propertyId = process.env.GA4_PROPERTY_ID;
  if (!propertyId || !process.env.GOOGLE_SERVICE_ACCOUNT_KEY_FILE) return null;

  const bothRanges = [
    { startDate: current.start, endDate: current.end, name: 'current' },
    { startDate: previous.start, endDate: previous.end, name: 'previous' },
  ];
  const currentRange = [{ startDate: current.start, endDate: current.end }];
  const top = (dimension, metric, limit) => ({
    dateRanges: currentRange,
    dimensions: [{ name: dimension }],
    metrics: [{ name: metric }],
    orderBys: [{ metric: { metricName: metric }, desc: true }],
    limit,
  });

  const { reports } = await googlePost(
    `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:batchRunReports`,
    {
      requests: [
        {
          dateRanges: bothRanges,
          metrics: ['activeUsers', 'newUsers', 'sessions', 'screenPageViews', 'engagementRate'].map((name) => ({ name })),
        },
        {
          dateRanges: bothRanges,
          dimensions: [{ name: 'eventName' }],
          metrics: [{ name: 'eventCount' }],
          dimensionFilter: { filter: { fieldName: 'eventName', inListFilter: { values: Object.keys(KEY_EVENTS) } } },
        },
        top('sessionSourceMedium', 'sessions', 8),
        top('pagePath', 'screenPageViews', 8),
        top('city', 'activeUsers', 6),
      ],
    }
  );
  const [totalsReport, eventsReport, sourcesReport, pagesReport, citiesReport] = reports;

  // With two date ranges GA4 adds a dateRange dimension holding the range name
  const totals = { current: {}, previous: {} };
  for (const row of totalsReport.rows || []) {
    const period = row.dimensionValues[0].value;
    totalsReport.metricHeaders.forEach((h, i) => {
      totals[period][h.name] = num(row.metricValues[i].value);
    });
  }

  const events = Object.fromEntries(Object.keys(KEY_EVENTS).map((name) => [name, { current: 0, previous: 0 }]));
  for (const row of eventsReport.rows || []) {
    const [eventName, period] = row.dimensionValues.map((d) => d.value);
    if (events[eventName]) events[eventName][period] = num(row.metricValues[0].value);
  }

  const toList = (report) => (report.rows || []).map((row) => ({ name: row.dimensionValues[0].value, value: num(row.metricValues[0].value) }));

  return {
    totals,
    events,
    sources: toList(sourcesReport),
    pages: toList(pagesReport),
    cities: toList(citiesReport).filter((c) => c.name && c.name !== '(not set)'),
  };
}

/**
 * Google Search clicks, impressions and top searches from Search Console.
 * Returns null when Search Console is not configured.
 */
export async function fetchSearchConsole(current, previous) {
  const site = process.env.GSC_SITE_URL;
  if (!site || !process.env.GOOGLE_SERVICE_ACCOUNT_KEY_FILE) return null;

  const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`;
  const totalsFor = async (range) => {
    const { rows = [] } = await googlePost(url, { startDate: range.start, endDate: range.end });
    const r = rows[0] || {};
    return { clicks: num(r.clicks), impressions: num(r.impressions), position: num(r.position) };
  };

  const [cur, prev, queries] = await Promise.all([
    totalsFor(current),
    totalsFor(previous),
    googlePost(url, { startDate: current.start, endDate: current.end, dimensions: ['query'], rowLimit: 8 }),
  ]);

  return {
    totals: { current: cur, previous: prev },
    queries: (queries.rows || []).map((r) => ({ query: r.keys[0], clicks: num(r.clicks), impressions: num(r.impressions), position: num(r.position) })),
  };
}
