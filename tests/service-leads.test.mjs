import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  isLandingPageLead,
  isHomepageCallback,
  isServiceCallback,
  isContactCallback,
  isCallbackRequest,
  isAbandonedDraft,
  needsCallAction,
  leadStatusKey,
  paymentStatusInfo,
} from '../lib/lead-status.js';
import { buildLeadDraftUpdate } from '../lib/lead-draft.js';
import { submitLeadDraft } from '../lib/draft-client.js';
import { getCallbackSkipReason } from '../lib/lead-followup.js';
import { SERVICES, SERVICE_CATEGORIES, getServiceBySlug } from '../lib/services-data.js';
import { getServicePlans } from '../lib/packages-data.js';
import {
  buildSpeechTimeline,
  getActiveWordIndex,
  findWordIndexByChar,
} from '../lib/speech-highlight.js';
import {
  trackLeadSubmission,
  trackServiceView,
  trackCareerSubmission,
  trackHiringApplicationSubmitted,
  trackContactClick,
  trackLinkedInPageView,
  trackLinkedInConversion,
  trackAdLandingLinkedInEvent,
} from '../lib/analytics/events.js';
import { ANALYTICS_CONFIG } from '../lib/analytics/config.js';
import {
  extractCampaignParams,
  initAttribution,
  getAttributionData,
} from '../lib/analytics/attribution.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readText = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

describe('Lead status classification for payment-free callbacks', () => {
  it('classifies submitted /services/[slug] queries as Callback Requested', () => {
    const order = {
      status: 'abandoned',
      packageId: 'service-web-development-callback',
      notes: {
        lead_source: 'rgc_service_page',
        lead_stage: 'service_callback_submitted',
        message: 'Business Type: Tech / Startup\nQuery: Need 5-page site',
      },
    };

    assert.equal(isServiceCallback(order), true);
    assert.equal(isCallbackRequest(order), true);
    assert.equal(leadStatusKey(order), 'callback');
    assert.equal(paymentStatusInfo(leadStatusKey(order)).label, 'Callback Requested');
    assert.equal(isHomepageCallback(order), false);
    assert.equal(isContactCallback(order), false);
    assert.equal(isLandingPageLead(order), false);
  });

  it('classifies submitted /contact queries as Callback Requested', () => {
    const order = {
      status: 'abandoned',
      packageId: 'contact-callback',
      notes: {
        lead_source: 'rgc_contact_page',
        lead_stage: 'contact_callback_submitted',
        message: 'Looking for bookkeeping support',
      },
    };

    assert.equal(isContactCallback(order), true);
    assert.equal(isCallbackRequest(order), true);
    assert.equal(leadStatusKey(order), 'callback');
  });

  it('keeps unsubmitted form drafts as Left in Form (abandoned)', () => {
    const draft = {
      status: 'abandoned',
      notes: {
        lead_source: 'rgc_service_page',
        lead_stage: 'abandoned_in_form',
      },
    };

    assert.equal(isCallbackRequest(draft), false);
    assert.equal(isAbandonedDraft(draft), true);
    assert.equal(needsCallAction(draft), false);
    assert.equal(leadStatusKey(draft), 'abandoned');
    assert.equal(paymentStatusInfo(leadStatusKey(draft)).label, 'Left in Form');
  });

  it('routes pending callbacks into Needs Call and excludes submitted callbacks from Left in Form', () => {
    const submittedService = {
      status: 'abandoned',
      callStatus: 'pending',
      notes: { lead_stage: 'service_callback_submitted' },
    };
    const submittedCalled = {
      status: 'abandoned',
      callStatus: 'called',
      notes: { lead_stage: 'contact_callback_submitted' },
    };

    assert.equal(needsCallAction(submittedService), true);
    assert.equal(isAbandonedDraft(submittedService), false);
    assert.equal(needsCallAction(submittedCalled), false);
    assert.equal(isAbandonedDraft(submittedCalled), false);
  });

  it('builds lead-draft payloads without pricing or costing defaults', () => {
    const built = buildLeadDraftUpdate({
      name: 'Aditi Rao',
      email: 'Aditi@Example.com',
      phone: '+91 9876543210',
      service: 'Web Development',
      notes: { lead_stage: 'service_callback_submitted', requirement: '5-page clinic website' },
    });

    assert.equal(built.hasValidEmail, true);
    assert.equal(built.hasValidPhone, true);
    assert.equal('packagePrice' in built.updatePayload, false);
    assert.equal('amount' in built.updatePayload, false);
    assert.equal('amountInRupees' in built.updatePayload, false);
    assert.equal(built.updatePayload.failureReason, 'Left in enquiry form before submitting');
    assert.equal(built.updatePayload.notes.lead_stage, 'service_callback_submitted');
  });
});

describe('Follow-up reminder suppression', () => {
  it('skips all submitted callback leads across service, contact, homepage, and ad pages', () => {
    assert.equal(
      getCallbackSkipReason({ notes: { lead_stage: 'service_callback_submitted' } }),
      'service callback'
    );
    assert.equal(
      getCallbackSkipReason({ notes: { lead_stage: 'contact_callback_submitted' } }),
      'contact callback'
    );
    assert.equal(
      getCallbackSkipReason({ notes: { lead_stage: 'homepage_callback_submitted' } }),
      'homepage callback'
    );
    assert.equal(
      getCallbackSkipReason({ notes: { lead_source: 'landing_page', lead_stage: 'ad_callback_submitted' } }),
      'ad landing page'
    );
  });

  it('does not skip genuinely unsubmitted form drafts', () => {
    assert.equal(
      getCallbackSkipReason({ status: 'abandoned', notes: { lead_stage: 'abandoned_in_form' } }),
      null
    );
  });
});

describe('Payment gateway removal & service theme regressions', () => {
  it('removed deprecated payment routes, Razorpay components/helpers, and dependency', () => {
    const removedPaths = [
      'app/test-payment',
      'app/invoice',
      'app/api/create-order',
      'app/api/verify-payment',
      'app/api/payment-failed',
      'app/api/razorpay-webhook',
      'app/api/webhook',
      'components/RazorpayCheckout.jsx',
      'components/SiteFooter.jsx',
      'components/SiteNav.jsx',
      'lib/payment.js',
    ];
    for (const rel of removedPaths) {
      assert.equal(fs.existsSync(path.join(ROOT, rel)), false, `Expected ${rel} to be removed`);
    }

    const pkg = JSON.parse(readText('package.json'));
    assert.equal('razorpay' in (pkg.dependencies || {}), false, 'razorpay dependency should be removed');
  });

  it('removed ₹99 / GSTIN / payment checkout code from service & contact forms and service data', () => {
    const serviceLeadForm = readText('components/ServiceLeadForm.jsx');
    assert.doesNotMatch(serviceLeadForm, /startConsultationPayment|lib\/payment|gstNumber|₹99/);
    assert.doesNotMatch(serviceLeadForm, /Customer Service &amp; CX|General Enterprise Advisory/);
    assert.match(serviceLeadForm, /getServiceBySlug/);
    assert.match(serviceLeadForm, /service_callback_submitted/);
    assert.match(serviceLeadForm, /submitLeadDraft/);
    assert.match(readText('lib/draft-client.js'), /\/api\/lead-draft/);

    const motionContact = readText('components/MotionContact.jsx');
    assert.doesNotMatch(motionContact, /startConsultationPayment|lib\/payment|\/invoice\/|₹99/);
    assert.match(motionContact, /contact_callback_submitted/);

    const packagesData = readText('lib/packages-data.js');
    assert.doesNotMatch(packagesData, /CONSULTATION|getPackageCharge|getPackageById/);

    for (const svc of SERVICES) {
      assert.doesNotMatch(svc.tagline, /₹99/);
      assert.doesNotMatch(svc.overview, /₹99/);
      for (const st of svc.stats || []) {
        assert.doesNotMatch(st.metric, /₹99/);
      }
      for (const faq of svc.faqs || []) {
        assert.doesNotMatch(faq.q, /₹99|adjusted against my project fee/i);
        assert.doesNotMatch(faq.a, /₹99/);
      }
    }

    // Consultation-first model removes stale starting prices from services-data
    const webDev = SERVICES.find((s) => s.slug === 'web-development');
    assert.doesNotMatch(webDev.tagline, /₹4,999/);
  });

  it('applies homepage .rg-v2-scope theme to /services/[slug] and protects callback stages in /api/lead-draft', () => {
    const servicePage = readText('app/services/[slug]/page.jsx');
    assert.match(servicePage, /rg-v2-scope/);
    assert.match(servicePage, /GridBackdrop/);
    assert.match(servicePage, /Header/);
    assert.match(servicePage, /Footer/);
    assert.doesNotMatch(servicePage, /SiteNav|SiteFooter|₹99/);

    const leadStatusSrc = readText('lib/lead-status.js');
    const leadDraftRoute = readText('app/api/lead-draft/route.js');
    const orderModelSrc = readText('models/Order.js');
    const adminRouteSrc = readText('app/api/admin/route.js');
    assert.match(leadStatusSrc, /service_callback_submitted/);
    assert.match(leadStatusSrc, /contact_callback_submitted/);
    assert.match(leadDraftRoute, /CALLBACK_STAGES/);
    assert.doesNotMatch(leadDraftRoute, /packagePrice.*:\s*99|Left in form before initiating payment/);
    assert.doesNotMatch(orderModelSrc, /default:\s*99|required:\s*true.*paise/i);
    assert.match(adminRouteSrc, /CALLBACK_STAGES/);

    const servicePlansSrc = readText('components/ServicePlans.jsx');
    assert.match(servicePlansSrc, /e\.animationName !== 'rgV2FormPulse'/);
    assert.doesNotMatch(readText('app/globals.css'), /@keyframes rgFormPulse/);
    assert.doesNotMatch(readText('app/home.css'), /\.rg-v2-hamburger\s*\{/);

    const goldRe = /#(?:D9A93F|D49F2D|F6D97E|FBE5A2|A87B1F|F5DD27|F8E663|F59E0B)\b/i;
    for (const rel of [
      'app/globals.css',
      'app/services/[slug]/services.css',
      'app/services/[slug]/page.jsx',
      'components/ServiceVisualizer.jsx',
      'app/layout.jsx',
      'app/vendor-client-vetting/page.jsx',
      'app/admin/page.jsx',
      'app/admin/AdminHiringTab.jsx',
      'app/admin/AdminLandingLeadsTab.jsx',
      'app/hiring/HiringLandingClient.jsx',
      'lib/email.js',
      'lib/reports/performanceReport.js',
      'lib/reports/dailyLeadsReport.js',
    ]) {
      assert.doesNotMatch(readText(rel), goldRe, `Expected no gold hex colors in ${rel}`);
    }

    // Issue 1: Homepage FAQ must reflect free consultation, not Razorpay / GST tax invoices
    const faqSrc = readText('components/Faq.jsx');
    assert.doesNotMatch(faqSrc, /Razorpay|GST tax invoice/i);

    // Issue 4 & 5: Reports, cron logs, reminder emails, and admin CRM reflect payment-free funnel without emojis
    const googleDataSrc = readText('lib/reports/googleData.js');
    assert.doesNotMatch(googleDataSrc, /₹99/);
    const perfReportSrc = readText('lib/reports/performanceReport.js');
    assert.doesNotMatch(perfReportSrc, /₹99|Paid Bookings|Lead → Paid/);
    const dailyReportSrc = readText('lib/reports/dailyLeadsReport.js');
    assert.doesNotMatch(
      dailyReportSrc,
      /Failed Payments|All-Time Payment &amp; Booking|Left in form before initiating payment|Package Price \(INR\)|Amount Paid \(INR\)/
    );
    for (const cliRel of ['scripts/cron-scheduler.js', 'scripts/send-daily-leads.js', 'scripts/send-performance-report.js']) {
      const cliSrc = readText(cliRel);
      assert.doesNotMatch(cliSrc, /Paid Bookings|Failed Payments/);
      assert.doesNotMatch(
        cliSrc,
        /[\u{1F000}-\u{1FAFF}\uFE0F⚡⚠✉⏳⏱⚖⚒🛠✔✅❌]/u,
        `Expected no emojis in ${cliRel}`
      );
    }
    const adminPageSrc = readText('app/admin/page.jsx');
    assert.doesNotMatch(adminPageSrc, /CRM &amp; Payments|Paid Only|Failed Payments/);
    assert.match(adminPageSrc, /metrics\.totalCallbacks/);
    assert.match(adminPageSrc, /const needsCall = needsCallAction\(order\)/);
    assert.match(readText('app/api/admin/route.js'), /totalCallbacks/);

    // Issue 7: Orphaned invoice HTML deleted & dead legacy nav/footer/₹99 pill CSS pruned
    assert.equal(fs.existsSync(path.join(ROOT, 'dummy-invoice-preview.html')), false);
    const globalsCss = readText('app/globals.css');
    assert.doesNotMatch(globalsCss, /Consultation @ ₹99/);
    const deadCssLines = globalsCss
      .split(/\r?\n/)
      .filter((l) => /^\s*\.(nav|footer)(__|\s|,|\{|:|\.)/.test(l));
    assert.equal(deadCssLines.length, 0, `Expected no orphaned .nav*/.footer* CSS rules: ${deadCssLines.join('; ')}`);

    // Verify no inline low-contrast green overrides remain in service JSX
    for (const rel of [
      'app/services/[slug]/page.jsx',
      'components/WebDevBuildStory.jsx',
      'components/WebDevIntegrations.jsx',
    ]) {
      assert.doesNotMatch(readText(rel), /style=\{\{\s*color:\s*['"]#10B981['"]\s*\}\}/i);
    }

    // Verify WCAG AA (>= 4.5:1) contrast for light-mode & dark-mode service page tokens
    const servicesCss = readText('app/services/[slug]/services.css');
    assert.match(servicesCss, /--v2-accent-text:\s*#ae3d0b/i);
    assert.match(servicesCss, /--v2-accent-secondary-deep:\s*#26533d/i);
    assert.match(servicesCss, /--svc-btn-bg:\s*#c44d18/i);
    assert.match(servicesCss, /\.rg-v2-scope \.svc-canvas__flow-title[\s\S]*color:\s*var\(--v2-ink-primary\)/);
    assert.match(servicesCss, /\.rg-v2-scope \.rgc-poster__cta-lead[\s\S]*color:\s*var\(--v2-ink-primary\)/);

    const toLinear = (c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    const hexRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const lum = (rgb) => 0.2126 * toLinear(rgb[0]) + 0.7152 * toLinear(rgb[1]) + 0.0722 * toLinear(rgb[2]);
    const contrast = (fg, bg) => {
      const l1 = lum(fg);
      const l2 = lum(bg);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    };
    const blend = (bg, fg, alpha) => bg.map((c, i) => Math.round(c * (1 - alpha) + fg[i] * alpha));

    const canvas = hexRgb('#F1F5EF');
    const leaf = hexRgb('#5D9678');
    const greenWash = blend(canvas, leaf, 0.14);
    const white = hexRgb('#FFFFFF');
    const indigo = hexRgb('#17145C');
    const darkGreenSelected = blend(indigo, leaf, 0.24);

    assert.ok(contrast(hexRgb('#494873'), white) >= 4.5);
    assert.ok(contrast(hexRgb('#494873'), greenWash) >= 4.5);
    assert.ok(contrast(hexRgb('#AE3D0B'), canvas) >= 4.5);
    assert.ok(contrast(hexRgb('#AE3D0B'), greenWash) >= 4.5);
    assert.ok(contrast(hexRgb('#26533D'), white) >= 4.5);
    assert.ok(contrast(hexRgb('#26533D'), greenWash) >= 4.5);
    assert.ok(contrast(white, hexRgb('#C44D18')) >= 4.5);
    assert.ok(contrast(hexRgb('#F1F5EF'), darkGreenSelected) >= 4.5);
    assert.ok(contrast(hexRgb('#A8D5BD'), darkGreenSelected) >= 4.5);
    assert.ok(contrast(hexRgb('#E6ECF0'), darkGreenSelected) >= 4.5);

    // Verify Book a Call links in Header & Footer point to homepage contact form and SiteFooter is unused
    const headerSrc = readText('components/Header.jsx');
    const footerSrc = readText('components/Footer.jsx');
    assert.match(headerSrc, /href="\/#contact"/);
    assert.doesNotMatch(headerSrc, /href="#contact"/);
    assert.match(footerSrc, /href="\/#contact"/);
    assert.doesNotMatch(footerSrc, /href="#contact"/);

    // Verify zero pictographic emojis remain across app/ and components/
    assert.ok(fs.existsSync(path.join(ROOT, 'components/SvgIcon.jsx')), 'SvgIcon helper should exist');
    const emojiRe = /[\u{1F000}-\u{1FAFF}\uFE0F⚡⚠✉⏳⏱⚖⚒🛠]/u;
    const scanDirs = (dir) => {
      for (const entry of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
        const rel = path.join(dir, entry.name);
        if (entry.isDirectory()) scanDirs(rel);
        else if (/\.(js|jsx|ts|tsx|css)$/.test(entry.name)) {
          const txt = readText(rel);
          assert.doesNotMatch(txt, emojiRe, `Expected no emojis in ${rel}`);
          assert.doesNotMatch(txt, /\bSiteFooter\b|\bSiteNav\b/, `Expected no SiteFooter/SiteNav in ${rel}`);
        }
      }
    };
    scanDirs('app');
    scanDirs('components');
    scanDirs('lib/reports');
    assert.doesNotMatch(readText('lib/email.js'), emojiRe, 'Expected no emojis in lib/email.js');
  });
});

describe('SSR & route handler tests against production build', () => {
  it('serves themed pages cleanly and enforces auth & validation across API routes', async (t) => {
    if (!fs.existsSync(path.join(ROOT, '.next', 'BUILD_ID'))) {
      t.skip('No .next build found; run npm run build first');
      return;
    }

    const port = 3105;
    const baseUrl = `http://127.0.0.1:${port}`;
    const child = spawn(
      process.execPath,
      [path.join(ROOT, 'node_modules/next/dist/bin/next'), 'start', '-p', String(port)],
      { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] }
    );

    try {
      // Wait up to 15s for Next.js server readiness
      let ready = false;
      for (let i = 0; i < 75; i++) {
        try {
          const r = await fetch(`${baseUrl}/`);
          if (r.ok) {
            ready = true;
            break;
          }
        } catch {}
        await new Promise((r) => setTimeout(r, 200));
      }
      assert.equal(ready, true, 'Next.js server failed to become ready');

      const homeRes = await fetch(`${baseUrl}/`);
      assert.equal(homeRes.status, 200);
      const homeHtml = await homeRes.text();
      assert.doesNotMatch(homeHtml, /as soon as your booking is confirmed via Razorpay|GST tax invoice/i);
      assert.match(homeHtml, /facebook-domain-verification/);
      assert.match(homeHtml, /https:\/\/www\.facebook\.com\/tr\?id=/);

      for (const slug of ['web-development', 'payroll-compensation', 'bpo-vendor-due-diligence', 'saas-digital-solutions']) {
        const res = await fetch(`${baseUrl}/services/${slug}`);
        assert.equal(res.status, 200, `/services/${slug} should return 200`);
        const html = await res.text();
        assert.match(html, /rg-v2-scope/);
        assert.match(html, /id="consultation-form"/);
        assert.match(html, /Request a Free Callback/);
        assert.match(html, /rg-v2-footer/);
        assert.match(html, /href="\/#contact"/);
        assert.doesNotMatch(html, /₹99|Book Consultation @|Pay ₹99/i);
        assert.match(html, /https:\/\/www\.facebook\.com\/tr\?id=/);
        if (slug === 'saas-digital-solutions') {
          assert.match(html, /Enterprise AI &amp; Custom LLM Solutions/);
          assert.doesNotMatch(html, /Back Office Operations &amp; KYC|Payroll &amp; Compensation<\/option>/);
        }
        if (slug === 'bpo-vendor-due-diligence') {
          assert.match(html, /Corporate Registry &amp; Ownership Verification/);
          assert.doesNotMatch(html, /Enterprise AI &amp; Custom LLM Solutions|Digital Marketing &amp; Growth<\/option>/);
        }
      }

      for (const secondaryRoute of [
        '/about',
        '/team',
        '/faq',
        '/process',
        '/projects',
        '/testimonials',
        '/privacy-policy',
        '/terms-and-conditions',
        '/contact',
        '/careers',
        '/vendor-client-vetting',
      ]) {
        const res = await fetch(`${baseUrl}${secondaryRoute}`);
        assert.equal(res.status, 200, `${secondaryRoute} should return 200`);
        const html = await res.text();
        assert.match(html, /rg-v2-scope/, `${secondaryRoute} should wrap in .rg-v2-scope`);
        assert.match(html, /rg-v2-grid-backdrop/, `${secondaryRoute} should include GridBackdrop`);
        assert.match(html, /rg-v2-header/, `${secondaryRoute} should render new Header`);
        assert.match(html, /rg-v2-footer/, `${secondaryRoute} should render new Footer`);
        assert.match(html, /href="\/#contact"/);
      }

      const llmsRes = await fetch(`${baseUrl}/llms.txt`);
      assert.equal(llmsRes.status, 200);
      const llmsText = await llmsRes.text();
      assert.doesNotMatch(llmsText, /₹4,999|₹9,999|₹19,999|Razorpay/i);

      const chatRes = await fetch(`${baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPage: '/services/web-development',
          messages: [{ role: 'user', content: 'website pricing' }],
        }),
      });
      assert.equal(chatRes.status, 200);
      const chatJson = await chatRes.json();
      assert.doesNotMatch(chatJson.message || '', /₹4,999|₹9,999|₹19,999|Razorpay/i);

      const contactRes = await fetch(`${baseUrl}/contact`);
      assert.equal(contactRes.status, 200);
      const contactHtml = await contactRes.text();
      assert.doesNotMatch(contactHtml, /₹99/);
      assert.match(contactHtml, /https:\/\/www\.facebook\.com\/tr\?id=/);

      const hiringRes = await fetch(`${baseUrl}/hiring`);
      assert.equal(hiringRes.status, 200);
      const hiringHtml = await hiringRes.text();
      assert.doesNotMatch(hiringHtml, /#D49F2D|#F6D97E|#B8861E/i);
      assert.match(hiringHtml, /https:\/\/www\.facebook\.com\/tr\?id=/);

      for (const hrCase of [
        { slug: 'hr-consulting-advisory', marker: 'HR Policy Development' },
        { slug: 'human-resource-outsourcing', marker: 'Virtual HR Department Services' },
        { slug: 'learning-development-management', marker: 'Succession Planning' },
        { slug: 'recruitment-process-outsourcing', marker: 'Dedicated Recruitment Team Deployment' },
        { slug: 'staffing-workforce-management', marker: 'Bulk Manpower Deployment' },
        { slug: 'payroll-management-outsourcing', marker: 'Full &amp; Final Settlement Management' },
        { slug: 'statutory-compliance-labour-law', marker: 'EPF &amp; Provident Fund Management' },
        { slug: 'hr-technology-digital-transformation', marker: 'HRMS Implementation' },
      ]) {
        const hrRes = await fetch(`${baseUrl}/services/${hrCase.slug}`);
        assert.equal(hrRes.status, 200, `/services/${hrCase.slug} should return 200`);
        const hrHtml = await hrRes.text();
        assert.match(hrHtml, /Service Enquiry/);
        assert.match(hrHtml, /Request a Consultation/);
        assert.match(hrHtml, /The Enterprise Bottleneck/);
        assert.match(hrHtml, /How We Execute/);
        assert.match(hrHtml, /https:\/\/www\.facebook\.com\/tr\?id=/);
        assert.match(hrHtml, /GTM-WB37ZL9N/);
        assert.match(hrHtml, /facebook-domain-verification/);
        assert.match(hrHtml, new RegExp(hrCase.marker));
        assert.doesNotMatch(hrHtml, /(Placeholder service page|Content Coming Soon|\(Placeholder\))/i);
      }

      // Legacy HR placeholder slugs resolve as aliases to full pages
      for (const aliasSlug of [
        'hr-consultancy-management',
        'hrtech-solutions',
        'talent-acquisition-staffing',
      ]) {
        const r = await fetch(`${baseUrl}/services/${aliasSlug}`);
        assert.equal(r.status, 200, `/services/${aliasSlug} alias should return 200`);
      }

      for (const adRoute of [
        '/careers',
        '/vendor-client-vetting',
        '/ads-landing-pages/meta/bookkeeping-and-accountancy/v1',
        '/ads-landing-pages/meta/software-development/v2',
      ]) {
        const r = await fetch(`${baseUrl}${adRoute}`);
        assert.equal(r.status, 200, `${adRoute} should return 200`);
        const adHtml = await r.text();
        assert.match(adHtml, /facebook-domain-verification/);
        assert.match(adHtml, /https:\/\/www\.facebook\.com\/tr\?id=/);
        if (adRoute === '/vendor-client-vetting') {
          assert.match(adHtml, /vetting-card/);
          assert.match(adHtml, /ct-form-header__sub/);
          assert.doesNotMatch(adHtml, /rgba\(255,255,255,0\.75\)/);
        }
      }

      const adminPageRes = await fetch(`${baseUrl}/admin`);
      assert.equal(adminPageRes.status, 200);

      // Lead draft & careers draft validation
      const draftBadRes = await fetch(`${baseUrl}/api/lead-draft`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'No Contact Info' }),
      });
      assert.equal(draftBadRes.status, 400);

      const careerDraftBadRes = await fetch(`${baseUrl}/api/careers/draft`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ firstName: 'Asha' }),
      });
      assert.equal(careerDraftBadRes.status, 400);

      // Careers apply multipart validation & honeypot
      const missingFieldsForm = new FormData();
      missingFieldsForm.append('firstName', 'Asha');
      const applyMissingRes = await fetch(`${baseUrl}/api/careers/apply`, {
        method: 'POST',
        body: missingFieldsForm,
      });
      assert.equal(applyMissingRes.status, 400);

      const badExtForm = new FormData();
      badExtForm.append('firstName', 'Asha');
      badExtForm.append('email', 'asha@example.com');
      badExtForm.append('phone', '9876543210');
      badExtForm.append('resume', new Blob(['binary'], { type: 'application/octet-stream' }), 'malware.exe');
      const applyBadExtRes = await fetch(`${baseUrl}/api/careers/apply`, {
        method: 'POST',
        body: badExtForm,
      });
      assert.equal(applyBadExtRes.status, 400);

      const hpForm = new FormData();
      hpForm.append('_hp', 'bot-filled');
      const applyHpRes = await fetch(`${baseUrl}/api/careers/apply`, {
        method: 'POST',
        body: hpForm,
      });
      assert.equal(applyHpRes.status, 200);
      assert.equal((await applyHpRes.json()).success, true);

      // Admin, Admin Careers, and Cron auth enforcement
      const adminUnauthGet = await fetch(`${baseUrl}/api/admin`);
      assert.equal(adminUnauthGet.status, 401);
      assert.equal((await adminUnauthGet.json()).authenticated, false);

      const adminBadLogin = await fetch(`${baseUrl}/api/admin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', username: 'admin', password: 'wrong-password' }),
      });
      assert.equal(adminBadLogin.status, 401);

      const adminCareersUnauth = await fetch(`${baseUrl}/api/admin/careers`);
      assert.equal(adminCareersUnauth.status, 401);

      const cronUnauth = await fetch(`${baseUrl}/api/cron/daily-leads`);
      assert.equal(cronUnauth.status, 401);

      // Chat validation & out-of-scope deflection
      const chatEmptyRes = await fetch(`${baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [] }),
      });
      assert.equal(chatEmptyRes.status, 400);

      const chatOosRes = await fetch(`${baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'user', content: 'How to bake a cake recipe?' }] }),
      });
      assert.equal(chatOosRes.status, 200);
      assert.match((await chatOosRes.json()).message, /Reddington Global/i);

      // Deprecated routes stay 404
      for (const gone of ['/test-payment', '/invoice/demo_123']) {
        const r = await fetch(`${baseUrl}${gone}`);
        assert.equal(r.status, 404, `${gone} should return 404`);
      }

      const createOrderRes = await fetch(`${baseUrl}/api/create-order`, { method: 'POST' });
      assert.equal(createOrderRes.status, 404);
    } finally {
      child.kill('SIGTERM');
    }
  });
});

describe('Meta Pixel events & attribution persistence', () => {
  it('fires Lead, ViewContent, and SubmitApplication without money/checkout/purchase fields or events', () => {
    const prevWindow = global.window;
    const fbCalls = [];
    const dataLayer = [];
    global.window = {
      dataLayer,
      fbq: (...args) => fbCalls.push(args),
    };

    try {
      trackLeadSubmission({ service: 'Web Development' });
      assert.deepEqual(fbCalls[0], [
        'track',
        'Lead',
        { content_name: 'Web Development' },
      ]);

      trackServiceView({ slug: 'web-development', title: 'Web Development', category: 'IT' });
      assert.deepEqual(fbCalls[1], [
        'track',
        'ViewContent',
        {
          content_name: 'Web Development',
          content_category: 'IT',
          content_ids: ['web-development'],
          content_type: 'product',
        },
      ]);
      assert.equal('price' in dataLayer[1], false);
      assert.equal('currency' in dataLayer[1], false);

      trackCareerSubmission('Process Associate');
      assert.deepEqual(fbCalls[2], [
        'track',
        'SubmitApplication',
        {
          content_name: 'Process Associate',
          content_category: 'Recruitment',
          job_title: 'Process Associate',
        },
      ]);
    } finally {
      global.window = prevWindow;
    }

    const eventsSrc = readText('lib/analytics/events.js');
    assert.doesNotMatch(
      eventsSrc,
      /trackEcommerceBeginCheckout|trackEcommercePurchase|InitiateCheckout|\bPurchase\b|begin_checkout|\bpurchase\b|\bcurrency\b/
    );
    const googleDataSrc = readText('lib/reports/googleData.js');
    assert.doesNotMatch(googleDataSrc, /begin_checkout|\bpurchase\b/);
  });

  it('persists Meta fbclid across direct return visits and includes attribution in Careers & Vetting forms', () => {
    const prevWindow = global.window;
    const prevSessionDesc = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
    const prevLocalDesc = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    const prevDocument = global.document;

    const makeStorage = () => {
      const store = new Map();
      return {
        getItem: (k) => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => store.set(k, String(v)),
        clear: () => store.clear(),
      };
    };

    const sessionStore = makeStorage();
    const localStore = makeStorage();
    Object.defineProperty(globalThis, 'sessionStorage', { value: sessionStore, configurable: true });
    Object.defineProperty(globalThis, 'localStorage', { value: localStore, configurable: true });
    global.document = { referrer: '' };
    global.window = {
      location: { pathname: '/services/web-development', search: '?fbclid=IwAR_meta_123' },
    };

    try {
      const first = initAttribution();
      assert.equal(first.source, 'meta');
      assert.equal(first.medium, 'paid_social');
      assert.equal(first.fbclid, 'IwAR_meta_123');

      // Simulate later direct visit in a fresh tab (empty sessionStorage, direct URL)
      sessionStore.clear();
      global.window.location = { pathname: '/contact', search: '' };
      const returned = initAttribution();
      assert.equal(returned.fbclid, 'IwAR_meta_123');
      assert.equal(getAttributionData().fbclid, 'IwAR_meta_123');

      const parsedUtm = extractCampaignParams('?utm_source=instagram&utm_campaign=bpo&fbclid=IwAR_ig');
      assert.equal(parsedUtm.source, 'instagram');
      assert.equal(parsedUtm.campaign, 'bpo');
      assert.equal(parsedUtm.fbclid, 'IwAR_ig');
    } finally {
      global.window = prevWindow;
      if (prevSessionDesc) Object.defineProperty(globalThis, 'sessionStorage', prevSessionDesc);
      else delete globalThis.sessionStorage;
      if (prevLocalDesc) Object.defineProperty(globalThis, 'localStorage', prevLocalDesc);
      else delete globalThis.localStorage;
      global.document = prevDocument;
    }

    const careerFormSrc = readText('app/careers/CareerForm.jsx');
    assert.match(careerFormSrc, /getAttributionData/);
    assert.match(careerFormSrc, /formData\.set\(['"]attribution['"]/);

    const vettingFormSrc = readText('app/vendor-client-vetting/VettingForm.jsx');
    assert.match(vettingFormSrc, /getAttributionData/);
    assert.match(vettingFormSrc, /clearSessionId/);
    assert.match(vettingFormSrc, /\/api\/lead-draft/);
    assert.match(vettingFormSrc, /trackMetaEvent\(['"]Schedule['"]/);

    const vettingBuilt = buildLeadDraftUpdate({
      name: 'Ria Sen',
      email: 'ria@example.com',
      phone: '+91 9876543210',
      company: 'Acme Corp',
      service: 'Vendor & Client Vetting',
      packageId: 'vetting-callback',
      attribution: { source: 'meta', medium: 'paid_social', fbclid: 'IwAR_meta_123' },
      notes: { lead_source: 'rgc_vetting_page', lead_stage: 'contact_callback_submitted' },
    });
    assert.equal(needsCallAction(vettingBuilt.updatePayload), true);
    assert.equal(vettingBuilt.updatePayload.attribution.fbclid, 'IwAR_meta_123');

    const trackerSrc = readText('components/MetaPixelTracker.jsx');
    assert.match(trackerSrc, /trackMetaEvent\(['"]PageView['"]\)/);
  });
});

describe('LinkedIn Insight Tag events & li_fat_id attribution', () => {
  it('fires window.lintrk conversions when configured and safely no-ops when conversion_id is unset', () => {
    const prevWindow = global.window;
    const prevConversions = { ...ANALYTICS_CONFIG.linkedinConversions };
    const lintrkCalls = [];
    const fbCalls = [];
    const dataLayer = [];

    global.window = {
      dataLayer,
      fbq: (...args) => fbCalls.push(args),
      lintrk: (...args) => lintrkCalls.push(args),
    };

    try {
      // Unset conversion keys should not dispatch lintrk
      ANALYTICS_CONFIG.linkedinConversions.mainLead = null;
      trackLeadSubmission({ service: 'Bookkeeping' });
      assert.equal(lintrkCalls.length, 0);

      // Configured split conversion IDs should dispatch exact conversion_id payloads
      ANALYTICS_CONFIG.linkedinConversions.mainLead = 1001;
      ANALYTICS_CONFIG.linkedinConversions.vettingLead = 1002;
      ANALYTICS_CONFIG.linkedinConversions.mainViewContent = 1003;
      ANALYTICS_CONFIG.linkedinConversions.hiringSubmitApplication = 1004;
      ANALYTICS_CONFIG.linkedinConversions.hiringCompleteRegistration = 1005;
      ANALYTICS_CONFIG.linkedinConversions.mainContact = 1006;
      ANALYTICS_CONFIG.linkedinConversions.adsBookkeepingLead = 2001;
      ANALYTICS_CONFIG.linkedinConversions.adsSoftwareLead = 3001;

      trackLinkedInPageView();
      trackLeadSubmission({ service: 'Bookkeeping' });
      trackLeadSubmission({ service: 'Vendor & Client Vetting', linkedinConversionKey: 'vettingLead' });
      trackServiceView({ slug: 'bookkeeping', title: 'Bookkeeping', category: 'Finance' });
      trackHiringApplicationSubmitted({ position: 'Analyst', applicationId: 'app-1' });
      trackContactClick('whatsapp', '+919818224995');
      trackAdLandingLinkedInEvent('bookkeeping', 'Lead');
      trackAdLandingLinkedInEvent('software', 'Lead');
      trackLinkedInConversion('nonExistentKey');

      assert.deepEqual(lintrkCalls, [
        ['track'],
        ['track', { conversion_id: 1001 }],
        ['track', { conversion_id: 1002 }],
        ['track', { conversion_id: 1003 }],
        ['track', { conversion_id: 1004 }],
        ['track', { conversion_id: 1005 }],
        ['track', { conversion_id: 1006 }],
        ['track', { conversion_id: 2001 }],
        ['track', { conversion_id: 3001 }],
      ]);
    } finally {
      Object.assign(ANALYTICS_CONFIG.linkedinConversions, prevConversions);
      global.window = prevWindow;
    }
  });

  it('persists LinkedIn li_fat_id across visits and wires Insight Tag across layout and event components', () => {
    const prevWindow = global.window;
    const prevSessionDesc = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
    const prevLocalDesc = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    const prevDocument = global.document;

    const makeStorage = () => {
      const store = new Map();
      return {
        getItem: (k) => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => store.set(k, String(v)),
        clear: () => store.clear(),
      };
    };

    const sessionStore = makeStorage();
    const localStore = makeStorage();
    Object.defineProperty(globalThis, 'sessionStorage', { value: sessionStore, configurable: true });
    Object.defineProperty(globalThis, 'localStorage', { value: localStore, configurable: true });
    global.document = { referrer: '' };
    global.window = {
      location: { pathname: '/ads-landing-pages/meta/bookkeeping-and-accountancy', search: '?li_fat_id=li_click_789' },
    };

    try {
      const first = initAttribution();
      assert.equal(first.source, 'linkedin');
      assert.equal(first.medium, 'paid_social');
      assert.equal(first.li_fat_id, 'li_click_789');

      sessionStore.clear();
      global.window.location = { pathname: '/contact', search: '' };
      const returned = initAttribution();
      assert.equal(returned.li_fat_id, 'li_click_789');
      assert.equal(getAttributionData().li_fat_id, 'li_click_789');
    } finally {
      global.window = prevWindow;
      if (prevSessionDesc) Object.defineProperty(globalThis, 'sessionStorage', prevSessionDesc);
      else delete globalThis.sessionStorage;
      if (prevLocalDesc) Object.defineProperty(globalThis, 'localStorage', prevLocalDesc);
      else delete globalThis.localStorage;
      global.document = prevDocument;
    }

    assert.match(readText('components/LinkedInInsightTag.jsx'), /snap\.licdn\.com\/li\.lms-analytics\/insight\.min\.js/);
    assert.match(readText('app/layout.jsx'), /<LinkedInInsightTag\s*\/>/);
    assert.match(readText('components/MetaPixelTracker.jsx'), /trackLinkedInPageView\(\)/);
    assert.match(readText('components/ContactSection.jsx'), /trackLinkedInConversion\(['"]mainSchedule['"]\)/);
    assert.match(readText('components/MotionContact.jsx'), /trackLinkedInConversion\(['"]mainSchedule['"]\)/);
    assert.match(readText('components/ServiceLeadForm.jsx'), /trackLinkedInConversion\(['"]mainSchedule['"]\)/);
    assert.match(readText('app/vendor-client-vetting/VettingForm.jsx'), /trackLinkedInConversion\(['"]vettingSchedule['"]\)/);
    assert.match(readText('app/ads-landing-pages/meta/bookkeeping-and-accountancy/v1/BookkeepingMetaClient.jsx'), /trackAdLandingLinkedInEvent\(['"]bookkeeping['"]/);
    assert.match(readText('app/ads-landing-pages/meta/bookkeeping-and-accountancy/v2/BookkeepingMetaClientV2.jsx'), /trackAdLandingLinkedInEvent\(['"]bookkeeping['"]/);
    assert.match(readText('app/ads-landing-pages/meta/software-development/v1/SoftwareDevMetaClient.jsx'), /trackAdLandingLinkedInEvent\(['"]software['"]/);
    assert.match(readText('app/ads-landing-pages/meta/software-development/v2/SoftwareDevMetaClientV2.jsx'), /trackAdLandingLinkedInEvent\(['"]software['"]/);
    assert.match(readText('app/privacy-policy/page.jsx'), /LinkedIn Insight Tag/);
  });
});

describe('Homepage dropdown tokens, 4-vertical HR pages & dark-mode WCAG contrast', () => {
  it('uses --v2-* tokens for homepage CustomServiceSelect and structures 8 HR suites into 4 verticals', () => {
    const globalsCss = readText('app/globals.css');
    assert.doesNotMatch(globalsCss, /\.svc-custom-trigger\s*\{[^}]*!important/);
    assert.doesNotMatch(globalsCss, /html\.dark-theme \.custom-select-menu\b/);

    const homeCss = readText('app/home.css');
    assert.match(homeCss, /\.rg-v2-scope \.svc-custom-trigger\s*\{[\s\S]*?var\(--v2-bg-canvas\)/);
    assert.match(homeCss, /\[data-theme="dark"\] \.rg-v2-scope \.custom-select-menu[\s\S]*?background:\s*#17145C/);

    assert.equal(SERVICE_CATEGORIES.length, 4);
    assert.equal(getServiceBySlug('recruitment-process-outsourcing')?.category, 'hr-advisory-operations');
    assert.equal(getServiceBySlug('staffing-workforce-management')?.category, 'hr-advisory-operations');

    const expectedCounts = {
      'hr-consulting-advisory': 12,
      'human-resource-outsourcing': 12,
      'learning-development-management': 12,
      'recruitment-process-outsourcing': 14,
      'staffing-workforce-management': 13,
      'payroll-management-outsourcing': 14,
      'statutory-compliance-labour-law': 17,
      'hr-technology-digital-transformation': 12,
    };

    for (const [slug, count] of Object.entries(expectedCounts)) {
      const svc = getServiceBySlug(slug);
      assert.ok(svc, `Expected service ${slug} to exist`);
      assert.equal(svc.offerings.length, count, `${slug} should have ${count} offerings`);
      assert.ok(svc.challengeVsSolution?.challenge, `${slug} should define challengeVsSolution`);
      const plans = getServicePlans(slug);
      assert.equal(plans?.plans?.length, 3, `${slug} should have 3 custom-quote plans`);
    }

    assert.equal(getServicePlans('payroll-compensation')?.plans?.[0]?.startingAt, null);
    assert.equal(getServicePlans('payroll-management-outsourcing')?.plans?.[0]?.id, 'pay-core');

    const hrLead = buildLeadDraftUpdate({
      name: 'Neha Verma',
      email: 'neha@example.com',
      phone: '+91 9818224995',
      service: 'Statutory Compliance & Labour Law Management',
      packageId: 'service-statutory-compliance-labour-law-callback',
      notes: {
        lead_source: 'rgc_service_page',
        lead_stage: 'service_callback_submitted',
        service_slug: 'statutory-compliance-labour-law',
        business_type: 'EPF & Provident Fund Management',
      },
    });
    assert.equal(isServiceCallback(hrLead.updatePayload), true);
    assert.equal(needsCallAction(hrLead.updatePayload), true);

    const customSelectSrc = readText('components/CustomServiceSelect.jsx');
    assert.match(customSelectSrc, /HR Consulting & Advisory Services/);
    assert.match(customSelectSrc, /Human Resource Outsourcing \(HRO\)/);
    assert.match(customSelectSrc, /Recruitment Process Outsourcing \(RPO\)/);
    assert.match(customSelectSrc, /Statutory Compliance & Labour Law/);

    const headerSrc = readText('components/Header.jsx');
    assert.match(headerSrc, /\/services\/hr-consulting-advisory/);
    assert.match(headerSrc, /\/services\/human-resource-outsourcing/);
    assert.match(headerSrc, /\/services\/recruitment-process-outsourcing/);
    assert.match(headerSrc, /\/services\/payroll-management-outsourcing/);
    assert.match(headerSrc, /\/services\/statutory-compliance-labour-law/);
    assert.match(headerSrc, /\/services\/staffing-workforce-management/);
    assert.match(headerSrc, /\/services\/learning-development-management/);
    assert.match(headerSrc, /\/services\/hr-technology-digital-transformation/);
  });

  it('replaces broken .ff__label/obsidian dark subpage rules with WCAG-compliant indigo tokens', () => {
    const globalsCss = readText('app/globals.css');
    assert.doesNotMatch(globalsCss, /\.ff__label\b|\.ff__control\b/);
    assert.match(globalsCss, /html\.dark-theme \.ff input[\s\S]*?color:\s*#F1F5EF\s*!important/);
    assert.match(globalsCss, /html\.dark-theme \.vetting-card[\s\S]*?background:\s*#17145C\s*!important/);
    assert.match(globalsCss, /html\.dark-theme \.btn--ghost[\s\S]*?color:\s*#F1F5EF\s*!important/);
    assert.match(globalsCss, /html\.dark-theme \.tcard[\s\S]*?background:\s*#17145C\s*!important/);

    const vettingPage = readText('app/vendor-client-vetting/page.jsx');
    assert.doesNotMatch(vettingPage, /background:\s*['"]#(FDFBF7|F7F3EC|FFFFFF)['"]/i);

    const vettingForm = readText('app/vendor-client-vetting/VettingForm.jsx');
    assert.doesNotMatch(vettingForm, /rgba\(255,255,255,0\.75\)|rgba\(255,255,255,0\.8\)/);

    const toLinear = (c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    const hexRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const lum = (rgb) => 0.2126 * toLinear(rgb[0]) + 0.7152 * toLinear(rgb[1]) + 0.0722 * toLinear(rgb[2]);
    const contrast = (fg, bg) => {
      const l1 = lum(fg);
      const l2 = lum(bg);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    };

    const canvasDark = hexRgb('#0E0C3A');
    const cardDark = hexRgb('#17145C');
    assert.ok(contrast(hexRgb('#F1F5EF'), canvasDark) >= 4.5);
    assert.ok(contrast(hexRgb('#F1F5EF'), cardDark) >= 4.5);
    assert.ok(contrast(hexRgb('#D6DDD3'), cardDark) >= 4.5);
    assert.ok(contrast(hexRgb('#F5A178'), cardDark) >= 4.5);
    assert.ok(contrast(hexRgb('#F28A5B'), cardDark) >= 4.5);
    assert.ok(contrast(hexRgb('#CBD5E1'), cardDark) >= 4.5);
    assert.ok(contrast(hexRgb('#6EE7B7'), canvasDark) >= 4.5);
  });

  it('uses a compact 2-column footer services grid and maps new showcase portraits', () => {
    const footerCss = readText('components/Footer.css');
    assert.match(footerCss, /\.rg-v2-footer__list--services[\s\S]*grid-template-columns:\s*repeat\(2,/);

    const footerJsx = readText('components/Footer.jsx');
    assert.match(footerJsx, /rg-v2-footer__list--services/);

    const showcaseSrc = readText('components/ServiceShowcase.jsx');
    assert.match(
      showcaseSrc,
      /name:\s*'Vishal Bora'[\s\S]*name:\s*'Jyotsana Bora'[\s\S]*name:\s*'Aditya'[\s\S]*role:\s*'Software Development Engineer'[\s\S]*name:\s*'Sharda'[\s\S]*role:\s*'HR Consultant and HRO Lead'[\s\S]*title:\s*'Bookkeeping, Accountancy and Tax'[\s\S]*name:\s*'Bindia'[\s\S]*role:\s*'Bookkeeping and Accountancy Lead'/
    );
    for (const imgFile of ['VISHAL SIR.webp', 'ADITYA.webp', 'BINDIA.webp', 'SHARDA.webp', 'JYOTSANA MAM.webp']) {
      assert.equal(
        fs.existsSync(path.join(ROOT, 'public/assets/img', imgFile)),
        true,
        `Expected portrait public/assets/img/${imgFile} to exist`
      );
      assert.match(showcaseSrc, new RegExp(imgFile.replace(/\./g, '\\.')));
    }

    for (const voiceFile of [
      'Vishal_Sir_BPO_Voice.mp3',
      'Aditya_Software_&_Saas_Voice.mp3',
      'Bindia_Accounts_and_Finance_Voice.mp3',
      'Sharda_HRO_Voice.mp3',
      'Jyotsana_maam_HRTech_voice.mp3',
    ]) {
      assert.equal(
        fs.existsSync(path.join(ROOT, 'public/assets/voice', voiceFile)),
        true,
        `Expected audio file public/assets/voice/${voiceFile} to exist`
      );
      assert.match(showcaseSrc, new RegExp(voiceFile.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    }
    assert.doesNotMatch(showcaseSrc, /Bindia_Finance_Voice\.mp3|audioSrc:\s*null/);
    assert.doesNotMatch(readText('app/page.jsx'), /\/assets\/img\/4\.jpg/);
    assert.match(readText('app/page.jsx'), /\/assets\/img\/VISHAL SIR\.webp/);

    const homeCss = readText('app/home.css');
    assert.doesNotMatch(homeCss, /\.rg-v2-avatar-img[\s\S]*?translateY\(10%\)/);
  });

  it('tracks word-level speech highlight cadence monotonically without layout shift', () => {
    const sample = 'Hi, I am Bindia. We strengthen accounting controls, reconciliations and audit readiness.';
    const timeline = buildSpeechTimeline(sample);
    assert.equal(timeline.length, 12);
    assert.equal(timeline[0].word, 'Hi,');
    assert.equal(timeline[timeline.length - 1].word, 'readiness.');

    // Punctuation pauses give trailing comma/period tokens larger slice than short words like "am"
    const amItem = timeline.find((t) => t.word === 'am');
    const bindiaPeriodItem = timeline.find((t) => t.word === 'Bindia.');
    assert.ok(
      bindiaPeriodItem.endRatio - bindiaPeriodItem.startRatio > amItem.endRatio - amItem.startRatio
    );

    assert.equal(getActiveWordIndex(timeline, 0), 0);
    assert.equal(getActiveWordIndex(timeline, 1), timeline.length - 1);

    let prev = -1;
    for (let r = 0; r <= 1.0001; r += 0.05) {
      const idx = getActiveWordIndex(timeline, r);
      assert.ok(idx >= prev, `Expected monotonic index progression (${idx} >= ${prev})`);
      prev = idx;
    }

    assert.equal(findWordIndexByChar(timeline, sample.indexOf('Bindia.')), 3);

    const jyotsanaSpeech =
      'Hi, I am Jyotsana Bora, Founder of Reddington Global. Just as FinTech transformed finance, we bring practical HRTech to people operations, managing HR with technology from candidate hiring and digital onboarding through attendance, structured exits, and accurate full and final settlements.';
    const jyotsanaTiming = {
      durationSec: 19.76,
      segments: [
        { endWord: 'Hi,', startSec: 0.04, endSec: 0.44 },
        { endWord: 'Bora,', startSec: 0.72, endSec: 2.12 },
        { endWord: 'Global.', startSec: 2.40, endSec: 4.12 },
        { endWord: 'finance,', startSec: 4.68, endSec: 6.92 },
        { endWord: 'operations,', startSec: 7.32, endSec: 10.40 },
        { endWord: 'attendance,', startSec: 10.84, endSec: 15.04 },
        { endWord: 'settlements.', startSec: 15.32, endSec: 19.68 },
      ],
    };
    const anchored = buildSpeechTimeline(jyotsanaSpeech, jyotsanaTiming);
    const opsIdx = anchored.findIndex((t) => t.word === 'operations,');
    const managingIdx = anchored.findIndex((t) => t.word === 'managing');
    assert.ok(opsIdx > 0 && managingIdx === opsIdx + 1);
    assert.equal(getActiveWordIndex(anchored, 10.6 / 19.76), opsIdx);
    assert.equal(getActiveWordIndex(anchored, 10.9 / 19.76), managingIdx);

    const showcaseSrc = readText('components/ServiceShowcase.jsx');
    assert.match(showcaseSrc, /rg-v2-speech-word/);
    assert.match(showcaseSrc, /requestAnimationFrame/);
    assert.match(showcaseSrc, /progressFillRefs/);

    const homeCss = readText('app/home.css');
    assert.doesNotMatch(homeCss, /\.rg-v2-audio-progress__fill\s*\{[^}]*transition:\s*width/);
    assert.match(homeCss, /\.rg-v2-audio-progress__fill\s*\{[^}]*transform:\s*scaleX\(0\)/);
  });

  it('wires new looping hero video with mute-only control and prevents dual audio with service cards', () => {
    const videoFile = 'FINAL RGC WEBSITE VIDEO 3D ANIMATION (1920X1080).mp4';
    assert.equal(
      fs.existsSync(path.join(ROOT, 'public/assets/video', videoFile)),
      true,
      `Expected hero video public/assets/video/${videoFile} to exist`
    );

    const heroSrc = readText('components/Hero.jsx');
    assert.match(heroSrc, /FINAL%20RGC%20WEBSITE%20VIDEO%203D%20ANIMATION%20\(1920X1080\)\.mp4/);
    assert.match(heroSrc, /\bloop\b/);
    assert.doesNotMatch(heroSrc, /togglePlay|Pause promotional video/);
    assert.match(heroSrc, /if\s*\(!nextMuted\)\s*\{\s*video\.currentTime\s*=\s*0;/);
    assert.match(heroSrc, /rg:mute-hero-video/);
    assert.match(heroSrc, /rg:stop-service-audio/);
    assert.match(heroSrc, /rg:unlock-service-audio/);
    assert.match(heroSrc, /rgc_hero_audio_coach_seen/);
    assert.match(heroSrc, /rg-v2-spotlight-overlay/);
    assert.match(heroSrc, /createPortal/);
    assert.match(heroSrc, /Experience with Audio On/);
    assert.match(heroSrc, /window\.scrollY\s*>\s*120/);
    assert.match(heroSrc, /r\.top\s*<\s*76/);
    assert.match(heroSrc, /setTimeout\([\s\S]*3000\)/);

    const showcaseSrc = readText('components/ServiceShowcase.jsx');
    assert.match(showcaseSrc, /rg:mute-hero-video/);
    assert.doesNotMatch(showcaseSrc, /if\s*\(visibleHeight\s*<=\s*0\)\s*\{[^}]*rg:mute-hero-video/);
    assert.match(showcaseSrc, /rg:stop-service-audio/);
    assert.match(showcaseSrc, /rg:unlock-service-audio/);

    const homeCss = readText('app/home.css');
    assert.match(homeCss, /\.rg-v2-hero__stage\s*\{[^}]*aspect-ratio:\s*16\s*\/\s*9/);
    assert.match(homeCss, /\.rg-v2-hero__video\s*\{[^}]*#000 7%/);
    assert.match(homeCss, /\.rg-v2-hero__controls\s*\{[^}]*left:\s*22px;[^}]*top:\s*16px/);
    assert.match(homeCss, /\.rg-v2-hero__video\s*\{[^}]*object-fit:\s*contain/);
    assert.match(homeCss, /\.rg-v2-spotlight-overlay\s*\{[^}]*z-index:\s*10050/);

    const globalsCss = readText('app/globals.css');
    const chatSectionStart = globalsCss.indexOf('FLOATING AI CHATBOT');
    const chatSectionSlice = globalsCss.slice(chatSectionStart, chatSectionStart + 11500);
    assert.ok(chatSectionStart > 0);
    assert.doesNotMatch(chatSectionSlice, /#0E0701|#1A0D02|#2A1605|#E6B037|#B88219/i);
    assert.match(chatSectionSlice, /\.floating-ai-btn[\s\S]*#17145C/);
    assert.match(chatSectionSlice, /\.floating-chat-window[\s\S]*#F1F5EF/);
  });

  it('removes stale ₹4,999/Razorpay copy, aligns menus/vetting, deduplicates draft helper, and cleans unused media', async () => {
    for (const rel of [
      'components/FloatingChatbot.jsx',
      'components/WebDevPoster.jsx',
      'components/PayrollPoster.jsx',
      'components/WebDevIntegrations.jsx',
      'components/WebDevBuildStory.jsx',
      'components/WebDevCodeHero.jsx',
      'components/ServiceVisualizer.jsx',
      'lib/packages-data.js',
      'app/llms.txt/route.js',
      'app/api/chat/route.js',
      'app/services/[slug]/page.jsx',
    ]) {
      assert.doesNotMatch(
        readText(rel),
        /4,999|9,999|19,999|razorpay/i,
        `Expected no stale package price or Razorpay copy in ${rel}`
      );
    }

    assert.doesNotMatch(readText('components/Header.jsx'), /group\.items\.slice\(0,\s*2\)/);
    assert.doesNotMatch(readText('components/CustomServiceSelect.jsx'), /Payroll Package \(Small Teams\)/);

    const vettingFormSrc = readText('app/vendor-client-vetting/VettingForm.jsx');
    assert.match(vettingFormSrc, /await\s+fetch\(['"]\/api\/lead-draft['"]/);
    assert.doesNotMatch(vettingFormSrc, /window\.location\.href\s*=/);

    assert.doesNotMatch(readText('components/ClientScripts.jsx'), /red_gold_4999_bundle/);
    assert.match(readText('components/ClientScripts.jsx'), /service_poster_cta/);

    for (const obsoleteRel of [
      'public/assets/video/enterprise-hero.gif',
      'public/assets/video/Hero-Services-RGC-new.mp4',
      'public/assets/video/Hero-Services-RGC.mp4',
      'public/assets/video/hero.mp4',
    ]) {
      assert.equal(fs.existsSync(path.join(ROOT, obsoleteRel)), false, `Expected ${obsoleteRel} to be deleted`);
    }

    // Exercise shared submitLeadDraft helper end to end
    const prevFetch = global.fetch;
    const prevWindow = global.window;
    const store = new Map();
    let fetchCalls = 0;
    try {
      global.window = {
        sessionStorage: {
          getItem: (k) => store.get(k) ?? null,
          setItem: (k, v) => store.set(k, String(v)),
          removeItem: (k) => store.delete(k),
        },
      };
      global.fetch = async () => {
        fetchCalls += 1;
        return {
          ok: true,
          json: async () => ({ leadId: 'lead_shared_123' }),
        };
      };

      const leadIdRef = { current: 'lead_init_1' };
      const lastSavedSnapshotRef = { current: '' };

      const r1 = await submitLeadDraft({
        storageKey: 'test_draft_key',
        leadIdRef,
        lastSavedSnapshotRef,
        snapshot: 'snap1',
        payload: { phone: '9876543210' },
      });
      assert.equal(r1.ok, true);
      assert.equal(r1.leadId, 'lead_shared_123');
      assert.equal(store.get('test_draft_key'), 'lead_shared_123');

      // Duplicate draft snapshot is skipped
      const r2 = await submitLeadDraft({
        storageKey: 'test_draft_key',
        leadIdRef,
        lastSavedSnapshotRef,
        snapshot: 'snap1',
        payload: { phone: '9876543210' },
      });
      assert.equal(r2.ok, true);
      assert.equal(fetchCalls, 1);

      // Failed save rolls back snapshot so user can retry
      global.fetch = async () => ({
        ok: false,
        json: async () => ({ error: 'Validation error' }),
      });
      const r3 = await submitLeadDraft({
        storageKey: 'test_draft_key',
        leadIdRef,
        lastSavedSnapshotRef,
        snapshot: 'snap2',
        payload: { phone: '9876543210' },
      });
      assert.equal(r3.ok, false);
      assert.equal(r3.error, 'Validation error');
      assert.equal(lastSavedSnapshotRef.current, '');
    } finally {
      global.fetch = prevFetch;
      global.window = prevWindow;
    }
  });
});
