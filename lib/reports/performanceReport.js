import fs from 'fs';
import path from 'path';
import { connectDB } from '../mongodb.js';
import Order from '../../models/Order.js';
import { leadStatusKey } from '../lead-status.js';
import { getTransporter, getReportRecipients, buildLeadRows, toLeadsXlsx } from './dailyLeadsReport.js';
import { fetchGa4Traffic, fetchSearchConsole, KEY_EVENTS } from './googleData.js';

/**
 * Twice-weekly performance report: sales & leads (MongoDB), website traffic (GA4)
 * and Google Search (Search Console), each compared with the period before.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const IST_OFFSET_MS = 330 * 60 * 1000;

const istDate = (ms) => new Date(ms + IST_OFFSET_MS).toISOString().slice(0, 10);

const istLabel = (ms) =>
  new Date(ms).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', timeZone: 'Asia/Kolkata' });

/**
 * The last `days` full IST days ending yesterday, and the same number of days before that.
 */
export function reportPeriods(days, now = new Date()) {
  const todayStart = Date.parse(`${istDate(now.getTime())}T00:00:00.000Z`) - IST_OFFSET_MS;
  const make = (start, end) => ({
    startMs: start,
    endMs: end,
    start: istDate(start),
    end: istDate(end - 1),
    label: days === 1 ? istLabel(start) : `${istLabel(start)} – ${istLabel(end - 1)}`,
  });
  const current = make(todayStart - days * DAY_MS, todayStart);
  const previous = make(current.startMs - days * DAY_MS, current.startMs);
  return { current, previous };
}

const esc = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const fmt = (n) => Number(n || 0).toLocaleString('en-IN');
const pct = (n) => `${(Number(n || 0) * 100).toFixed(1)}%`;

/** "▲ +3 (+50%)" style change against the previous period. lowerIsBetter flips the colours (search position). */
function change(cur, prev, { lowerIsBetter = false, decimals = 0 } = {}) {
  const diff = Number(cur || 0) - Number(prev || 0);
  if (!diff) return '<span style="color:#94a3b8;">same as before</span>';
  const good = lowerIsBetter ? diff < 0 : diff > 0;
  const color = good ? '#047857' : '#b91c1c';
  const arrow = diff > 0 ? '▲' : '▼';
  const share = prev ? ` (${diff > 0 ? '+' : ''}${Math.round((diff / prev) * 100)}%)` : '';
  return `<span style="color:${color};font-weight:700;">${arrow} ${diff > 0 ? '+' : ''}${diff.toFixed(decimals)}${share}</span>`;
}

const sectionTitle = (text) =>
  `<div style="font-family:Arial,sans-serif;font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#0f172a;margin:26px 0 10px;padding-bottom:6px;border-bottom:2px solid #d4af37;">${text}</div>`;

const note = (html) =>
  `<p style="font-family:Arial,sans-serif;font-size:12px;color:#64748b;margin:8px 0 0;line-height:1.5;">${html}</p>`;

/** Row of KPI cards: [{ label, value, sub }] */
function cards(items) {
  const width = Math.floor(100 / items.length) - 2;
  const cells = items
    .map(
      (c) => `
      <td class="kpi-cell" width="${width}%" bgcolor="#f8fafc" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px 8px;text-align:center;vertical-align:top;">
        <div style="font-family:Arial,sans-serif;font-size:10px;text-transform:uppercase;color:#64748b;font-weight:700;letter-spacing:0.04em;">${c.label}</div>
        <div style="font-family:Arial,sans-serif;font-size:22px;font-weight:800;color:#0f172a;margin-top:4px;">${c.value}</div>
        <div style="font-family:Arial,sans-serif;font-size:10.5px;margin-top:3px;">${c.sub || ''}</div>
      </td>`
    )
    .join('<td width="2%">&nbsp;</td>');
  return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:10px;"><tr>${cells}</tr></table>`;
}

/** Simple table: headers, rows of cells (first column left-aligned, the rest right-aligned). */
function table(headers, rows, emptyText = 'Nothing recorded in this period.') {
  if (!rows.length) return note(`<em>${emptyText}</em>`);
  const th = headers
    .map(
      (h, i) =>
        `<th style="padding:8px 10px;font-family:Arial,sans-serif;font-size:10.5px;text-transform:uppercase;color:#64748b;text-align:${i ? 'right' : 'left'};border-bottom:1px solid #e2e8f0;">${h}</th>`
    )
    .join('');
  const tr = rows
    .map(
      (row, r) =>
        `<tr bgcolor="${r % 2 ? '#f8fafc' : '#ffffff'}">${row
          .map(
            (cell, i) =>
              `<td style="padding:8px 10px;font-family:Arial,sans-serif;font-size:12.5px;color:#334155;text-align:${i ? 'right' : 'left'};border-bottom:1px solid #f1f5f9;${i ? 'white-space:nowrap;' : ''}">${cell}</td>`
          )
          .join('')}</tr>`
    )
    .join('');
  return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #e2e8f0;border-collapse:collapse;"><thead><tr bgcolor="#f8fafc">${th}</tr></thead><tbody>${tr}</tbody></table>`;
}

const amountOf = (o) => o.amountInRupees || Math.round((o.amount || 0) / 100);
const inRange = (date, p) => date && new Date(date).getTime() >= p.startMs && new Date(date).getTime() < p.endMs;

function salesFor(orders, period) {
  const leads = orders.filter((o) => inRange(o.createdAt, period));
  const paid = orders.filter((o) => o.status === 'paid' && inRange(o.paidAt || o.createdAt, period));
  return {
    leads,
    paid,
    revenue: paid.reduce((sum, o) => sum + amountOf(o), 0),
    abandoned: leads.filter((o) => leadStatusKey(o) === 'abandoned').length,
    failed: leads.filter((o) => o.status === 'failed').length,
    conversion: leads.length ? paid.length / leads.length : 0,
  };
}

/** Count leads and paid bookings per key, most leads first. */
function breakdown(leads, keyOf) {
  const map = new Map();
  for (const o of leads) {
    const key = keyOf(o) || 'Unknown';
    const entry = map.get(key) || { leads: 0, paid: 0 };
    entry.leads += 1;
    if (o.status === 'paid') entry.paid += 1;
    map.set(key, entry);
  }
  return [...map.entries()].sort((a, b) => b[1].leads - a[1].leads);
}

function salesSection(cur, prev, periodDays) {
  const vs = `vs previous ${periodDays} day${periodDays > 1 ? 's' : ''}`;
  const pendingCalls = cur.leads.filter((o) => (o.callStatus || 'pending') === 'pending').length;

  return `
    ${sectionTitle('💰 Sales &amp; Leads')}
    ${cards([
      { label: 'New Leads', value: fmt(cur.leads.length), sub: change(cur.leads.length, prev.leads.length) },
      { label: 'Paid Bookings', value: fmt(cur.paid.length), sub: change(cur.paid.length, prev.paid.length) },
      { label: 'Revenue', value: `₹${fmt(cur.revenue)}`, sub: change(cur.revenue, prev.revenue) },
      { label: 'Lead → Paid', value: pct(cur.conversion), sub: `<span style="color:#64748b;">was ${pct(prev.conversion)}</span>` },
    ])}
    ${cards([
      { label: 'Left in Form', value: fmt(cur.abandoned), sub: '<span style="color:#b45309;">Warm leads to call</span>' },
      { label: 'Payment Failed', value: fmt(cur.failed), sub: '<span style="color:#b91c1c;">Help them pay again</span>' },
      { label: 'Still Need a Call', value: fmt(pendingCalls), sub: '<span style="color:#92400e;">From this period</span>' },
    ])}
    ${note(`Changes are ${vs}. "Leads" are everyone who filled the booking form, paid or not. Revenue is ₹99 consultation payments only.`)}

    <div style="font-family:Arial,sans-serif;font-size:12px;font-weight:700;color:#334155;margin:18px 0 6px;">Leads by service</div>
    ${table(['Service', 'Leads', 'Paid'], breakdown(cur.leads, (o) => o.service).map(([k, v]) => [esc(k), v.leads, v.paid]))}

    <div style="font-family:Arial,sans-serif;font-size:12px;font-weight:700;color:#334155;margin:18px 0 6px;">Where leads came from</div>
    ${table(
      ['Source / Campaign', 'Leads', 'Paid'],
      breakdown(cur.leads, (o) => {
        const source = o.attribution?.source || o.notes?.utm_source || 'direct';
        const campaign = o.attribution?.campaign || o.notes?.utm_campaign;
        return campaign && campaign !== 'none' ? `${source} · ${campaign}` : source;
      }).map(([k, v]) => [esc(k), v.leads, v.paid])
    )}
    ${(() => {
      const plans = breakdown(cur.leads.filter((o) => o.interestedPlan), (o) => o.interestedPlan);
      return plans.length
        ? `<div style="font-family:Arial,sans-serif;font-size:12px;font-weight:700;color:#334155;margin:18px 0 6px;">Plans customers were interested in</div>
           ${table(['Plan', 'Leads', 'Paid'], plans.map(([k, v]) => [esc(k), v.leads, v.paid]))}`
        : '';
    })()}`;
}

function trafficSection(ga) {
  if (!ga) {
    return `${sectionTitle('🌐 Website Traffic')}${note(
      'Google Analytics is not connected to this report yet, so visitor numbers are missing. Set <code>GOOGLE_SERVICE_ACCOUNT_KEY_FILE</code> and <code>GA4_PROPERTY_ID</code> on the server to turn it on.'
    )}`;
  }
  if (ga.error) return `${sectionTitle('🌐 Website Traffic')}${note(`Could not load Google Analytics data: ${esc(ga.error)}`)}`;

  const { current: c, previous: p } = ga.totals;
  return `
    ${sectionTitle('🌐 Website Traffic')}
    ${cards([
      { label: 'Visitors', value: fmt(c.activeUsers), sub: change(c.activeUsers, p.activeUsers) },
      { label: 'New Visitors', value: fmt(c.newUsers), sub: change(c.newUsers, p.newUsers) },
      { label: 'Visits', value: fmt(c.sessions), sub: change(c.sessions, p.sessions) },
      { label: 'Page Views', value: fmt(c.screenPageViews), sub: change(c.screenPageViews, p.screenPageViews) },
    ])}
    ${note(`Engaged visits: <strong>${pct(c.engagementRate)}</strong> (was ${pct(p.engagementRate)}). An engaged visit lasts 10+ seconds, views 2+ pages or takes an action.`)}

    <div style="font-family:Arial,sans-serif;font-size:12px;font-weight:700;color:#334155;margin:18px 0 6px;">What visitors did</div>
    ${table(
      ['Action', 'This period', 'Before', 'Change'],
      Object.entries(KEY_EVENTS).map(([name, label]) => {
        const e = ga.events[name];
        return [label, fmt(e.current), fmt(e.previous), change(e.current, e.previous)];
      })
    )}

    <div style="font-family:Arial,sans-serif;font-size:12px;font-weight:700;color:#334155;margin:18px 0 6px;">Top traffic sources</div>
    ${table(['Source / Medium', 'Visits'], ga.sources.map((s) => [esc(s.name), fmt(s.value)]))}

    <div style="font-family:Arial,sans-serif;font-size:12px;font-weight:700;color:#334155;margin:18px 0 6px;">Most viewed pages</div>
    ${table(['Page', 'Views'], ga.pages.map((s) => [esc(s.name), fmt(s.value)]))}

    <div style="font-family:Arial,sans-serif;font-size:12px;font-weight:700;color:#334155;margin:18px 0 6px;">Top cities</div>
    ${table(['City', 'Visitors'], ga.cities.map((s) => [esc(s.name), fmt(s.value)]))}`;
}

function searchSection(gsc) {
  if (!gsc) {
    return `${sectionTitle('🔍 Google Search')}${note(
      'Search Console is not connected to this report yet. Set <code>GSC_SITE_URL</code> on the server (and add the service account as a user in Search Console) to turn it on.'
    )}`;
  }
  if (gsc.error) return `${sectionTitle('🔍 Google Search')}${note(`Could not load Search Console data: ${esc(gsc.error)}`)}`;

  const { current: c, previous: p } = gsc.totals;
  return `
    ${sectionTitle('🔍 Google Search')}
    ${cards([
      { label: 'Clicks from Google', value: fmt(c.clicks), sub: change(c.clicks, p.clicks) },
      { label: 'Times Shown', value: fmt(c.impressions), sub: change(c.impressions, p.impressions) },
      { label: 'Avg. Position', value: c.position ? c.position.toFixed(1) : '—', sub: c.position && p.position ? change(c.position, p.position, { lowerIsBetter: true, decimals: 1 }) : '' },
    ])}
    <div style="font-family:Arial,sans-serif;font-size:12px;font-weight:700;color:#334155;margin:18px 0 6px;">Top Google searches</div>
    ${table(
      ['Search', 'Clicks', 'Shown', 'Position'],
      gsc.queries.map((q) => [esc(q.query), fmt(q.clicks), fmt(q.impressions), q.position.toFixed(1)])
    )}
    ${note('Google Search data arrives about 2 days late, so the most recent days may look low. Lower position is better (1 = top of Google).')}`;
}

/**
 * Build the report for the last `days` full days and optionally email it.
 */
export async function generatePerformanceReport({ days = 3, sendEmail = true, customRecipients = null, now = new Date() } = {}) {
  const { current, previous } = reportPeriods(days, now);

  await connectDB();
  const since = new Date(previous.startMs);
  const orders = await Order.find({ $or: [{ createdAt: { $gte: since } }, { paidAt: { $gte: since } }] })
    .sort({ createdAt: -1 })
    .lean();

  const cur = salesFor(orders, current);
  const prev = salesFor(orders, previous);

  // A Google outage or misconfiguration should not stop the sales part of the email
  const safely = (promise) => promise.catch((err) => ({ error: err.message }));
  const [ga, gsc] = await Promise.all([safely(fetchGa4Traffic(current, previous)), safely(fetchSearchConsole(current, previous))]);

  const logoLocalPath = path.join(process.cwd(), 'public', 'assets', 'img', 'trial-logo-opt.png');
  const hasLocalLogo = fs.existsSync(logoLocalPath);
  const logoSrc = hasLocalLogo ? 'cid:rgclogo' : 'https://www.reddingtonglobal.com/assets/img/trial-logo-opt.png';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Reddington Global Performance Report</title>
  <style type="text/css">
    body { margin: 0; padding: 0; background-color: #f1f5f9; }
    table { border-spacing: 0; border-collapse: collapse; }
    @media only screen and (max-width: 620px) {
      .kpi-cell { display: block !important; width: 100% !important; margin-bottom: 8px !important; }
      .container-table { width: 100% !important; }
    }
  </style>
</head>
<body style="margin:0;padding:24px 12px;background-color:#f1f5f9;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f1f5f9;">
    <tr><td align="center">
      <table class="container-table" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:680px;width:100%;background-color:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;">
        <tr>
          <td bgcolor="#0a101d" style="background-color:#0a101d;padding:26px 32px;border-bottom:3px solid #d4af37;">
            <img src="${logoSrc}" alt="Reddington Global" width="170" border="0" style="display:block;width:170px;height:auto;" />
            <div style="font-family:Arial,sans-serif;font-size:19px;font-weight:800;color:#ffffff;letter-spacing:0.05em;text-transform:uppercase;margin-top:14px;">Performance Report</div>
            <div style="font-family:Arial,sans-serif;font-size:12px;font-weight:700;color:#d4af37;letter-spacing:0.08em;text-transform:uppercase;margin-top:5px;">${esc(current.label)} &middot; Sales, Leads &amp; Traffic</div>
          </td>
        </tr>
        <tr>
          <td style="padding:26px 32px;">
            <p style="margin:0;font-family:Arial,sans-serif;font-size:14px;color:#334155;line-height:1.6;">
              Here is how the website did from <strong>${esc(current.label)}</strong> (${days} day${days > 1 ? 's' : ''}),
              compared with the ${days} day${days > 1 ? 's' : ''} before (${esc(previous.label)}).
            </p>
            ${salesSection(cur, prev, days)}
            ${trafficSection(ga)}
            ${searchSection(gsc)}
            <table width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f8fafc" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;margin-top:26px;">
              <tr><td style="padding:14px 18px;font-family:Arial,sans-serif;font-size:12.5px;color:#475569;line-height:1.5;">
                📎 This period's leads are attached as an Excel file. Update call statuses in the
                <a href="https://www.reddingtonglobal.com/admin" style="color:#0f766e;font-weight:700;">Admin Panel</a>.
                For visitor recordings and heatmaps, open Microsoft Clarity.
              </td></tr>
            </table>
          </td>
        </tr>
        <tr>
          <td bgcolor="#f8fafc" style="background-color:#f8fafc;padding:20px 32px;text-align:center;font-family:Arial,sans-serif;font-size:11px;color:#94a3b8;border-top:1px solid #e2e8f0;line-height:1.55;">
            Reddington Global Consultancy Pvt Ltd &middot; Suncity Success Tower, Sector 65, Gurgaon, Haryana 122101<br/>
            Automated report, sent every Monday and Thursday
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const xlsxFilename = `Reddington_Leads_${current.start}_to_${current.end}.xlsx`;
  const xlsxBuffer = toLeadsXlsx(buildLeadRows(cur.leads), 'Leads This Period');
  const subject = `📈 Performance Report ${current.label}: ${cur.leads.length} leads, ${cur.paid.length} paid (₹${fmt(cur.revenue)}) — Reddington Global`;

  const envRecipients = process.env.PERFORMANCE_REPORT_RECIPIENTS?.split(',').map((s) => s.trim()).filter(Boolean);
  const recipients = getReportRecipients(customRecipients || envRecipients);
  let emailResult = null;

  if (sendEmail) {
    const transporter = getTransporter();
    if (!transporter) {
      emailResult = { sent: false, simulated: true, reason: 'SMTP credentials not configured', recipients };
    } else {
      try {
        const attachments = [
          { filename: xlsxFilename, content: xlsxBuffer, contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
        ];
        if (hasLocalLogo) attachments.push({ filename: 'trial-logo-opt.png', path: logoLocalPath, cid: 'rgclogo' });

        const info = await transporter.sendMail({
          from: process.env.SMTP_FROM || '"Reddington Global Consultancy Pvt Ltd" <sales@reddingtonglobal.com>',
          to: recipients.join(', '),
          subject,
          html,
          attachments,
        });
        emailResult = { sent: true, messageId: info.messageId, recipients };
      } catch (err) {
        console.error('[Performance Report] Error sending email:', err);
        emailResult = { sent: false, error: err.message, recipients };
      }
    }
  }

  return {
    period: current,
    previousPeriod: previous,
    sales: {
      leads: cur.leads.length,
      paid: cur.paid.length,
      revenue: cur.revenue,
      abandoned: cur.abandoned,
      failed: cur.failed,
    },
    traffic: ga ? (ga.error ? { error: ga.error } : ga.totals.current) : 'not configured',
    search: gsc ? (gsc.error ? { error: gsc.error } : gsc.totals.current) : 'not configured',
    subject,
    html,
    recipients,
    emailResult,
  };
}
