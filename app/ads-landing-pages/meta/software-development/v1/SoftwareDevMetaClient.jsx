'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { initAttribution, getAttributionData } from '../../../../../lib/analytics/attribution';
import {
  trackContactClick,
  trackEvent,
  trackMetaEvent,
  trackMetaCustom,
} from '../../../../../lib/analytics/events';
import {
  hasDraftContact,
  getOrCreateSessionId,
  setSessionId,
  clearSessionId,
  sendDraftBeacon,
} from '../../../../../lib/draft-client';

const AD_SAAS_STORAGE_KEY = 'rg_ad_meta_saas_lead_id';

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919818224995';
const PHONE_DISPLAY = '+91 98182 24995';

/**
 * Toggle to easily enable/disable the high-opacity hero background image.
 */
const ENABLE_HERO_BG = true;

/**
 * Temporary designer-swappable media assets.
 */
const TEMP_MEDIA = {
  heroBg: '/assets/img/ads/software-hero-backdrop-temp.jpg',
  deskHero: '/assets/LandingPageContent/meta_landing_page_software_saas_hero.webp',
  holidayBg: '/assets/img/ads/holiday-offer-bg-temp.jpg',
};

/* ── Reusable Colored Vector Icons (Zero Emojis) ── */
function PhoneIcon({ size = 15, color = 'currentColor' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function WhatsAppIcon({ size = 16, color = 'currentColor' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill={color} aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function BoltSpeedIcon({ size = 15 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" aria-hidden="true">
      <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" fill="#4F46E5" stroke="#0891B2" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon({ size = 14, color = 'currentColor' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

function FestiveTreeIcon({ size = 15 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" aria-hidden="true">
      <path d="M12 2l5 6h-2.5l4 5h-3l4.5 6H4l4.5-6h-3l4-5H7l5-6z" fill="#34D399" />
      <rect x="10.5" y="19" width="3" height="3" rx="0.6" fill="#F87171" />
    </svg>
  );
}

function SnowflakeSvg({ size = 14 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
      <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07" />
    </svg>
  );
}

function SparkleSvg({ size = 12 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2z" />
    </svg>
  );
}

const AD_PLATFORMS = {
  meta: {
    id: 'meta',
    label: 'Meta Ads',
    defaultSource: 'meta',
    defaultMedium: 'paid_social',
    clickIdParam: 'fbclid',
  },
  tiktok: {
    id: 'tiktok',
    label: 'TikTok Ads',
    defaultSource: 'tiktok',
    defaultMedium: 'paid_social',
    clickIdParam: 'ttclid',
  },
  google: {
    id: 'google',
    label: 'Google Ads',
    defaultSource: 'google',
    defaultMedium: 'cpc',
    clickIdParam: 'gclid',
  },
  linkedin: {
    id: 'linkedin',
    label: 'LinkedIn Ads',
    defaultSource: 'linkedin',
    defaultMedium: 'paid_social',
    clickIdParam: 'li_fat_id',
  },
};

function trackAdPlatformEvent(platform, eventName, params = {}) {
  if (typeof window === 'undefined') return;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: `ad_${eventName.toLowerCase()}`,
    ad_platform: platform,
    ...params,
  });

  const standardMetaEvents = new Set(['ViewContent', 'Lead', 'InitiateCheckout', 'Purchase', 'Contact', 'Schedule']);
  if (standardMetaEvents.has(eventName)) {
    trackMetaEvent(eventName, { ...params, ad_platform: platform });
  } else {
    trackMetaCustom(eventName, { ...params, ad_platform: platform });
  }

  if (platform === 'tiktok' && typeof window.ttq?.track === 'function') {
    const tiktokMap = {
      ViewContent: 'ViewContent',
      Lead: 'SubmitForm',
      InitiateCheckout: 'InitiateCheckout',
      Purchase: 'CompletePayment',
      Contact: 'Contact',
    };
    const ttEvent = tiktokMap[eventName] || eventName;
    window.ttq.track(ttEvent, params);
  }
}

function useScrollReveal() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const nodes = Array.from(document.querySelectorAll('.ad-lp .ad-reveal'));
    if (!nodes.length) return;

    if (!('IntersectionObserver' in window)) {
      nodes.forEach((n) => n.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
    );

    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, []);
}

function useScrollProgress() {
  const [ratio, setRatio] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let raf = 0;

    const update = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const next = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setRatio(next);
      raf = 0;
    };

    const onScroll = () => {
      if (!raf) {
        raf = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return ratio;
}

/**
 * Shows the sticky mobile CTA bar after scrolling past `#callback-form`,
 * and hides it again whenever `#closing-cta` is >= 50% visible in the viewport.
 */
function useStickyCtaVisibility(formId = 'callback-form', closingCtaId = 'closing-cta') {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    const formEl = document.getElementById(formId);
    if (!formEl) return;

    const closingCtaEl = closingCtaId ? document.getElementById(closingCtaId) : null;

    let formOffScreen = false;
    let closingCtaHalfVisible = false;

    const syncVisibility = () => {
      setVisible(formOffScreen && !closingCtaHalfVisible);
    };

    const formObserver = new IntersectionObserver(
      ([entry]) => {
        const rect = entry.boundingClientRect;
        formOffScreen = !entry.isIntersecting && (rect.top < 0 || window.scrollY > 340);
        syncVisibility();
      },
      { threshold: 0.08 }
    );

    formObserver.observe(formEl);

    let closingObserver = null;
    if (closingCtaEl) {
      closingObserver = new IntersectionObserver(
        ([entry]) => {
          closingCtaHalfVisible = entry.isIntersecting && entry.intersectionRatio >= 0.5;
          syncVisibility();
        },
        { threshold: [0, 0.25, 0.5, 0.75, 1] }
      );
      closingObserver.observe(closingCtaEl);
    }

    return () => {
      formObserver.disconnect();
      if (closingObserver) closingObserver.disconnect();
    };
  }, [formId, closingCtaId]);

  return visible;
}

const AD_LANDING_STYLES = `
/* ═══════════════════════════════════════════════════════════════════════
   Software Development & AI Solutions — Fluid Blueprint Canvas UI
   Indigo / Deep Slate / Cyan-Teal palette, system architecture scribbles,
   aligned scroll rail, modern Meta form, & compact mobile service chips.
   ═══════════════════════════════════════════════════════════════════════ */

.ad-lp {
  --ad-paper: #f6f9fe;
  --ad-paper-line: rgba(15, 23, 42, 0.045);
  --ad-paper-grid: rgba(79, 70, 229, 0.045);
  --ad-surface: #ffffff;
  --ad-ice: #eef2ff;
  --ad-navy: #0b172a;
  --ad-navy-mid: #172a4a;
  --ad-indigo: #4f46e5;
  --ad-indigo-deep: #4338ca;
  --ad-indigo-soft: rgba(79, 70, 229, 0.11);
  --ad-cyan: #0891b2;
  --ad-cyan-soft: rgba(8, 145, 178, 0.12);
  --ad-ink: #0f172a;
  --ad-ink-secondary: #334155;
  --ad-ink-muted: #5b6b82;
  --ad-whatsapp: #0f766e;
  --ad-whatsapp-soft: #ecfdf5;
  --ad-danger: #dc2626;
  --ad-danger-soft: rgba(220, 38, 38, 0.08);

  --ad-font-display: "Manrope", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --ad-font-body: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --ad-ease: cubic-bezier(0.22, 1, 0.36, 1);
  --ad-spring: cubic-bezier(0.34, 1.56, 0.64, 1);

  position: relative;
  min-height: 100vh;
  color: var(--ad-ink);
  font-family: var(--ad-font-body);
  font-size: 15px;
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
  padding-bottom: 78px;

  /* Engineering Blueprint Graph Canvas + Soft Atmospheric Washes */
  background-color: var(--ad-paper);
  background-image:
    radial-gradient(ellipse 90% 45% at 85% 6%, rgba(79, 70, 229, 0.075), transparent 65%),
    radial-gradient(ellipse 80% 40% at 10% 38%, rgba(8, 145, 178, 0.075), transparent 65%),
    radial-gradient(ellipse 85% 42% at 85% 72%, rgba(20, 83, 45, 0.055), transparent 65%),
    radial-gradient(ellipse 80% 38% at 15% 94%, rgba(79, 70, 229, 0.06), transparent 65%),
    linear-gradient(to right, var(--ad-paper-grid) 1px, transparent 1px),
    linear-gradient(to bottom, var(--ad-paper-line) 1px, transparent 1px);
  background-size: 100% 100%, 100% 100%, 100% 100%, 100% 100%, 32px 32px, 32px 32px;
}

@media (min-width: 1024px) {
  .ad-lp {
    padding-bottom: 16px;
  }
}

.ad-lp *,
.ad-lp *::before,
.ad-lp *::after {
  box-sizing: border-box;
}

/* Generous Horizontal Padding */
.ad-container {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 1140px;
  margin: 0 auto;
  padding-left: 22px;
  padding-right: 22px;
}

@media (min-width: 640px) {
  .ad-container {
    padding-left: 34px;
    padding-right: 34px;
  }
}

@media (min-width: 1024px) {
  .ad-container {
    padding-left: 48px;
    padding-right: 48px;
  }
}

@media (min-width: 1220px) {
  .ad-container {
    padding-left: 48px;
    padding-right: 92px;
  }
}

/* ── Top Header (No Scroll Bar) ── */
.ad-topbar {
  position: sticky;
  top: 0;
  z-index: 45;
  height: 64px;
  background: rgba(246, 249, 254, 0.92);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px dashed rgba(11, 23, 42, 0.14);
}

.ad-topbar__inner {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.ad-brand {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  text-decoration: none;
  color: var(--ad-navy);
  min-width: 0;
}

.ad-brand__logo {
  height: 34px;
  width: auto;
  object-fit: contain;
  flex-shrink: 0;
}

.ad-brand__text {
  display: flex;
  flex-direction: column;
  line-height: 1.08;
}

.ad-brand__name {
  font-family: var(--ad-font-display);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.05em;
  color: var(--ad-navy);
}

.ad-brand__sub {
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--ad-indigo);
  text-transform: uppercase;
}

.ad-topbar__actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ad-topbar__chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 13px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  text-decoration: none;
  box-shadow: 0 3px 10px rgba(11, 23, 42, 0.08);
  transition: transform 200ms var(--ad-spring), box-shadow 200ms ease;
}

.ad-topbar__chip--call {
  background: #ffffff;
  border: 1.5px solid rgba(79, 70, 229, 0.35);
  color: var(--ad-indigo-deep);
}

.ad-topbar__chip--wa {
  background: var(--ad-whatsapp-soft);
  border: 1.5px solid rgba(15, 118, 110, 0.35);
  color: var(--ad-whatsapp);
}

.ad-topbar__chip:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 14px rgba(11, 23, 42, 0.14);
}

.ad-topbar__cta {
  display: none;
  align-items: center;
  padding: 8px 16px;
  border-radius: 999px;
  background: var(--ad-navy);
  color: #ffffff;
  font-family: var(--ad-font-display);
  font-size: 12px;
  font-weight: 800;
  text-decoration: none;
  box-shadow: 0 6px 16px -4px rgba(11, 23, 42, 0.3);
  transition: background-color 180ms ease, transform 200ms var(--ad-spring);
}

.ad-topbar__cta:hover {
  background: var(--ad-indigo-deep);
  transform: translateY(-2px);
}

@media (max-width: 540px) {
  .ad-topbar__chip span.ad-hide-xs {
    display: none;
  }
}

@media (min-width: 768px) {
  .ad-topbar__cta {
    display: inline-flex;
  }
}

/* ── Desktop Fixed Kinetic Scroll-Linked Engineering Rail (Aligned 0%..100%) ── */
.ad-scroll-rail {
  display: none;
}

@media (min-width: 1220px) {
  .ad-scroll-rail {
    position: fixed;
    right: 22px;
    top: 50%;
    transform: translateY(-50%);
    z-index: 35;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 14px 10px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.92);
    border: 1px solid rgba(11, 23, 42, 0.12);
    box-shadow: 0 12px 30px -12px rgba(11, 23, 42, 0.22);
    backdrop-filter: blur(10px);
    width: 56px;
  }
}

.ad-rail-track {
  position: relative;
  width: 4px;
  height: 210px;
  border-radius: 999px;
  background: rgba(11, 23, 42, 0.1);
  margin: 18px 0;
}

.ad-rail-fill {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  border-radius: 999px;
  background: linear-gradient(180deg, var(--ad-indigo), var(--ad-cyan));
  transition: height 90ms linear;
}

.ad-rail-runner {
  position: absolute;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--ad-navy);
  color: #ffffff;
  border: 2px solid #ffffff;
  box-shadow: 0 6px 14px rgba(11, 23, 42, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: top 90ms linear;
  z-index: 4;
}

.ad-rail-node {
  position: absolute;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #ffffff;
  border: 1.5px solid rgba(11, 23, 42, 0.2);
  color: var(--ad-ink-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  z-index: 2;
  transition: transform 240ms var(--ad-spring), border-color 200ms ease, background-color 200ms ease;
}

.ad-rail-node.is-reached {
  border-color: var(--ad-indigo);
  background: var(--ad-ice);
}

.ad-rail-pct {
  font-family: var(--ad-font-display);
  font-size: 10.5px;
  font-weight: 800;
  color: var(--ad-navy);
  font-variant-numeric: tabular-nums;
}

/* ── Hero Section with Responsive Engineering Backdrop ── */
.ad-hero-band {
  position: relative;
  padding: 28px 0 38px;
  overflow: hidden;
}

@media (min-width: 900px) {
  .ad-hero-band {
    padding: 46px 0 48px;
  }
}

.ad-hero-bg {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: right center;
  background-repeat: no-repeat;
  opacity: 0.92;
  -webkit-mask-image: linear-gradient(90deg, rgba(0, 0, 0, 0.56) 0%, rgba(0, 0, 0, 0.78) 48%, rgba(0, 0, 0, 0.95) 100%);
  mask-image: linear-gradient(90deg, rgba(0, 0, 0, 0.56) 0%, rgba(0, 0, 0, 0.78) 48%, rgba(0, 0, 0, 0.95) 100%);
  pointer-events: none;
}

.ad-hero-scrim {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    linear-gradient(to bottom, rgba(246, 249, 254, 0.08) 0%, rgba(246, 249, 254, 0.04) 74%, var(--ad-paper) 100%),
    linear-gradient(90deg, rgba(246, 249, 254, 0.44) 0%, rgba(246, 249, 254, 0.24) 48%, rgba(246, 249, 254, 0.05) 100%);
}

@media (max-width: 899px) {
  .ad-hero-bg {
    background-position: center center;
    opacity: 0.95;
    -webkit-mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.45) 0%, rgba(0, 0, 0, 0.88) 78%, rgba(0, 0, 0, 0.95) 100%);
    mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.45) 0%, rgba(0, 0, 0, 0.88) 78%, rgba(0, 0, 0, 0.95) 100%);
  }

  .ad-hero-scrim {
    background: linear-gradient(
      to bottom,
      rgba(246, 249, 254, 0.36) 0%,
      rgba(246, 249, 254, 0.08) 65%,
      var(--ad-paper) 100%
    );
  }
}

.ad-hero-flow {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: 1fr;
  gap: 28px;
  align-items: center;
}

@media (min-width: 900px) {
  .ad-hero-flow {
    grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
    gap: 36px;
  }
}

.ad-hook-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 999px;
  background: var(--ad-navy);
  color: #ffffff;
  font-family: var(--ad-font-display);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin-bottom: 14px;
  box-shadow: 0 6px 16px -6px rgba(11, 23, 42, 0.32);
}

.ad-hook-pill__dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #22d3ee;
  animation: adPulseCyan 2s ease-in-out infinite;
}

@keyframes adPulseCyan {
  0%, 100% { box-shadow: 0 0 0 0 rgba(34, 211, 238, 0.65); }
  50% { box-shadow: 0 0 0 6px rgba(34, 211, 238, 0); }
}

.ad-hook-title {
  font-family: var(--ad-font-display);
  font-size: clamp(1.9rem, 4.4vw, 3rem);
  font-weight: 900;
  line-height: 1.06;
  letter-spacing: -0.028em;
  color: var(--ad-navy);
  margin: 0 0 14px;
  text-shadow: 0 2px 18px rgba(255, 255, 255, 0.92);
}

.ad-hook-title__accent {
  position: relative;
  display: inline-block;
  color: var(--ad-indigo-deep);
}

.ad-hook-title__accent::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 2px;
  height: 6px;
  border-radius: 999px;
  background: rgba(79, 70, 229, 0.22);
  transform: scaleX(0);
  transform-origin: left center;
  animation: adUnderlineDraw 700ms var(--ad-ease) 260ms forwards;
}

@keyframes adUnderlineDraw {
  to { transform: scaleX(1); }
}

.ad-hook-story {
  font-size: 15.5px;
  line-height: 1.56;
  color: var(--ad-ink);
  margin: 0 0 18px;
  max-width: 50ch;
  text-shadow: 0 1px 14px rgba(255, 255, 255, 0.95);
}

@media (min-width: 768px) {
  .ad-hook-story {
    font-size: 17px;
  }
}

.ad-hook-story strong {
  color: var(--ad-navy);
  font-weight: 800;
}

/* Smooth 250ms Live System Telemetry Pill */
.ad-status-pill {
  max-width: 420px;
  padding: 11px 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.97);
  border: 1px solid rgba(11, 23, 42, 0.14);
  box-shadow: 0 16px 34px -12px rgba(11, 23, 42, 0.24), 0 2px 8px rgba(11, 23, 42, 0.06);
  display: flex;
  align-items: center;
  gap: 12px;
  backdrop-filter: blur(8px);
}

.ad-status-pill__icon {
  flex-shrink: 0;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--ad-cyan-soft);
  color: var(--ad-cyan);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.ad-status-pill__pulse {
  animation: adNodePulse 2.4s ease-in-out infinite;
}

@keyframes adNodePulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.12); }
}

.ad-status-pill__text {
  min-width: 0;
  flex: 1;
}

.ad-status-pill__label {
  display: block;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ad-ink-muted);
}

.ad-status-pill__value {
  display: block;
  font-family: var(--ad-font-display);
  font-size: 13px;
  font-weight: 800;
  color: var(--ad-navy);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  animation: adTickerFadeSlide 250ms var(--ad-ease) both;
}

@keyframes adTickerFadeSlide {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

.ad-scroll-cue {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-top: 18px;
  padding: 7px 16px 7px 8px;
  border-radius: 999px;
  background: #ffffff;
  border: 1.5px solid rgba(79, 70, 229, 0.34);
  color: var(--ad-indigo-deep);
  font-family: var(--ad-font-display);
  font-size: 12.5px;
  font-weight: 800;
  text-decoration: none;
  box-shadow: 0 8px 20px -10px rgba(79, 70, 229, 0.32);
  transition: opacity 300ms ease, transform 240ms var(--ad-spring), box-shadow 200ms ease;
}

.ad-scroll-cue:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px -10px rgba(79, 70, 229, 0.42);
}

.ad-scroll-cue.is-dimmed {
  opacity: 0.48;
}

.ad-scroll-cue__icon {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--ad-indigo-deep);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  animation: adCueBounce 2s ease-in-out infinite;
}

@keyframes adCueBounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(3px); }
}

/* SaaS Showcase Frame + Orbiting Chips + Rotating Stamp */
.ad-blob-stage {
  position: relative;
  max-width: 520px;
  margin: 0 auto;
  padding: 18px 12px 28px;
}

.ad-blob-backdrop {
  position: absolute;
  inset: 10px 4px 18px 20px;
  border-radius: 28px;
  background: linear-gradient(135deg, rgba(79, 70, 229, 0.14), rgba(8, 145, 178, 0.14));
  border: 1px solid rgba(79, 70, 229, 0.12);
  z-index: 0;
}

.ad-blob-frame {
  position: relative;
  z-index: 1;
  overflow: hidden;
  aspect-ratio: 4 / 3;
  border-radius: 22px;
  background: #ffffff;
  border: 1px solid rgba(11, 23, 42, 0.1);
  box-shadow:
    0 24px 50px -16px rgba(11, 23, 42, 0.22),
    0 0 0 4px rgba(255, 255, 255, 0.92);
}

.ad-blob-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 90% 50%;
  display: block;
  transition: transform 600ms var(--ad-ease);
}

.ad-blob-stage:hover .ad-blob-photo {
  transform: scale(1.02);
  transform-origin: 65% 50%;
}

.ad-orbit-chip {
  position: absolute;
  z-index: 3;
  padding: 8px 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.97);
  border: 1px solid rgba(11, 23, 42, 0.12);
  box-shadow: 0 12px 26px -8px rgba(11, 23, 42, 0.22);
  font-family: var(--ad-font-display);
  font-size: 12px;
  font-weight: 800;
  color: var(--ad-navy);
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.ad-orbit-chip--top {
  top: 4px;
  left: 0;
  animation: adFloatChip 4.2s ease-in-out infinite;
}

.ad-orbit-chip--bottom {
  right: 4px;
  bottom: 14px;
  animation: adFloatChip 4.8s ease-in-out -1.8s infinite;
}

@keyframes adFloatChip {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-7px); }
}

.ad-orbit-chip__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #10b981;
}

.ad-stamp-badge {
  position: absolute;
  left: -4px;
  bottom: 0;
  z-index: 4;
  width: 106px;
  height: 106px;
  border-radius: 50%;
  background: var(--ad-navy);
  color: #ffffff;
  border: 3px solid #ffffff;
  box-shadow: 0 12px 28px rgba(11, 23, 42, 0.26);
  display: flex;
  align-items: center;
  justify-content: center;
}

.ad-stamp-badge__ring {
  position: absolute;
  inset: 4px;
  animation: adSlowSpin 22s linear infinite;
}

@keyframes adSlowSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.ad-stamp-badge__core {
  position: relative;
  z-index: 1;
  text-align: center;
  line-height: 1.1;
}

.ad-stamp-badge__core strong {
  display: block;
  font-family: var(--ad-font-display);
  font-size: 10.5px;
  font-weight: 900;
  color: #67e8f9;
}

.ad-stamp-badge__core small {
  display: block;
  font-size: 8px;
  color: rgba(255, 255, 255, 0.85);
}

/* ── Blueprint Scribble Backdrop Zone (Full-Bleed Behind Lower UI) ── */
.ad-scribble-zone {
  position: relative;
  width: 100%;
  overflow: hidden;
}

.ad-scribble-backdrop {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
  overflow: hidden;
}

.ad-arch-lanes {
  position: absolute;
  top: 0;
  bottom: 0;
  right: 6%;
  width: 190px;
  border-left: 1.5px dashed rgba(79, 70, 229, 0.14);
  border-right: 1.5px dashed rgba(79, 70, 229, 0.14);
}

.ad-arch-lanes::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
  border-left: 1.5px dashed rgba(8, 145, 178, 0.14);
}

.ad-note-sketch {
  position: absolute;
  font-family: "Segoe Script", "Bradley Hand", "Apple Chancery", cursive;
  color: rgba(11, 23, 42, 0.22);
  user-select: none;
}

.ad-note-sketch--indigo {
  color: rgba(79, 70, 229, 0.24);
}

.ad-note-sketch--cyan {
  color: rgba(8, 145, 178, 0.24);
}

.ad-note-sketch--arch { top: 14px; left: 2%; width: 255px; transform: rotate(-2.5deg); }
.ad-note-sketch--rag { top: 24px; right: 2%; width: 245px; transform: rotate(2.2deg); }
.ad-note-sketch--schema { top: 24%; left: 3%; width: 245px; transform: rotate(1.8deg); }
.ad-note-sketch--api { top: 34%; right: 3%; width: 250px; transform: rotate(-2deg); }
.ad-note-sketch--sprint { top: 49%; left: 2%; width: 235px; transform: rotate(-2.2deg); }
.ad-note-sketch--cicd { top: 53%; right: 4%; width: 235px; transform: rotate(2deg); }
.ad-note-sketch--webhook { bottom: 24%; left: 3%; width: 255px; transform: rotate(-1.6deg); }
.ad-note-sketch--sla { bottom: 22%; right: 3%; width: 230px; transform: rotate(2.2deg); }
.ad-note-sketch--stack { bottom: 4%; left: 6%; width: 240px; transform: rotate(-1.8deg); }
.ad-note-sketch--velocity { bottom: 3%; right: 8%; width: 220px; transform: rotate(1.8deg); }

@media (max-width: 767px) {
  .ad-arch-lanes {
    width: 105px;
    right: 3%;
  }
  .ad-note-sketch--schema,
  .ad-note-sketch--cicd,
  .ad-note-sketch--sla,
  .ad-note-sketch--stack {
    display: none;
  }
  .ad-note-sketch--arch { width: 195px; top: 8px; left: 2%; }
  .ad-note-sketch--rag { width: 195px; top: 18%; right: 2%; }
  .ad-note-sketch--api { width: 205px; top: 40%; left: 2%; }
  .ad-note-sketch--sprint { width: 190px; top: 60%; right: 2%; left: auto; }
  .ad-note-sketch--webhook { width: 205px; bottom: 14%; left: 3%; }
  .ad-note-sketch--velocity { width: 185px; bottom: 2%; right: 3%; }
}

.ad-canvas-flow {
  position: relative;
  z-index: 3;
  display: flex;
  flex-direction: column;
  gap: 44px;
  padding-top: 14px;
  padding-bottom: 44px;
}

@media (min-width: 900px) {
  .ad-canvas-flow {
    gap: 64px;
    padding-top: 18px;
    padding-bottom: 56px;
  }
}

/* ── Part 2: Flowing Services Constellation + Modern Meta Form ── */
.ad-flow-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 32px;
  align-items: start;
}

@media (min-width: 920px) {
  .ad-flow-grid {
    grid-template-columns: minmax(0, 1.06fr) minmax(0, 0.94fr);
    gap: 40px;
  }
}

.ad-flow-grid__form { order: 1; }
.ad-flow-grid__services { order: 2; }

@media (min-width: 920px) {
  .ad-flow-grid__services { order: 1; }
  .ad-flow-grid__form { order: 2; }
}

.ad-services-kicker {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-family: var(--ad-font-display);
  font-size: 11.5px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ad-indigo-deep);
  margin-bottom: 6px;
}

.ad-services-heading {
  font-family: var(--ad-font-display);
  font-size: clamp(1.35rem, 3vw, 1.9rem);
  font-weight: 900;
  line-height: 1.15;
  color: var(--ad-navy);
  margin: 0 0 8px;
  text-shadow: 0 2px 14px rgba(246, 249, 254, 0.96);
}

.ad-services-sub {
  margin: 0 0 14px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--ad-ink-secondary);
}

.ad-filter-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-bottom: 16px;
}

.ad-filter-pill {
  padding: 7px 14px;
  border-radius: 999px;
  border: 1.5px solid rgba(11, 23, 42, 0.16);
  background: #ffffff;
  color: var(--ad-ink-secondary);
  font-family: var(--ad-font-display);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(11, 23, 42, 0.05);
  transition: all 200ms var(--ad-spring);
}

.ad-filter-pill:hover {
  border-color: var(--ad-indigo);
  color: var(--ad-indigo-deep);
  transform: translateY(-1px);
}

.ad-filter-pill.is-active {
  background: var(--ad-navy);
  border-color: var(--ad-navy);
  color: #ffffff;
  box-shadow: 0 6px 16px -6px rgba(11, 23, 42, 0.35);
}

.ad-pill-cloud {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 9px;
}

@media (min-width: 540px) {
  .ad-pill-cloud {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
}

.ad-service-capsule {
  width: 100%;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 11px 8px 8px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.96);
  border: 1.5px solid rgba(11, 23, 42, 0.11);
  box-shadow: 0 8px 18px -12px rgba(11, 23, 42, 0.18);
  text-align: left;
  font-family: inherit;
  cursor: pointer;
  transition: transform 220ms var(--ad-spring), background-color 180ms ease, border-color 180ms ease, box-shadow 180ms ease;
  animation: adCapsuleIn 340ms var(--ad-spring) backwards;
  animation-delay: calc(var(--si, 0) * 32ms);
}

@media (min-width: 540px) {
  .ad-service-capsule.is-span-full {
    grid-column: 1 / -1;
  }
}

@keyframes adCapsuleIn {
  from { opacity: 0; transform: translateY(8px) scale(0.94); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.ad-service-capsule:hover {
  transform: translateY(-2px);
  background: #ffffff;
  border-color: var(--ad-indigo);
  box-shadow: 0 12px 22px -12px rgba(79, 70, 229, 0.25);
}

.ad-service-capsule.is-selected {
  background: #eef2ff;
  border-color: var(--ad-indigo);
  box-shadow: 0 0 0 2.5px rgba(79, 70, 229, 0.14), 0 10px 20px -12px rgba(79, 70, 229, 0.28);
}

.ad-service-capsule__icon {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--ad-navy);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background-color 200ms ease, transform 240ms var(--ad-spring);
}

.ad-service-capsule:hover .ad-service-capsule__icon,
.ad-service-capsule.is-selected .ad-service-capsule__icon {
  background: var(--ad-indigo);
  transform: scale(1.06);
}

.ad-service-capsule__text {
  flex: 1;
  min-width: 0;
  font-size: 12.5px;
  line-height: 1.28;
  font-weight: 700;
  color: var(--ad-ink);
}

.ad-service-capsule.is-selected .ad-service-capsule__text {
  color: var(--ad-indigo-deep);
}

.ad-service-capsule__check {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 800;
  line-height: 1;
  border: 1.5px solid rgba(11, 23, 42, 0.16);
  background: #f8fafc;
  color: var(--ad-ink-muted);
  transition: background-color 180ms ease, border-color 180ms ease, color 180ms ease, transform 200ms var(--ad-spring);
}

.ad-service-capsule.is-selected .ad-service-capsule__check {
  background: var(--ad-indigo);
  border-color: var(--ad-indigo);
  color: #ffffff;
  transform: scale(1.06);
}

@media (max-width: 767px) {
  .ad-service-capsule.is-mobile-extra {
    display: none;
  }
  .ad-pill-cloud.is-expanded .ad-service-capsule.is-mobile-extra {
    display: flex;
  }
}

.ad-services-more-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  padding: 8px 14px;
  border-radius: 999px;
  background: var(--ad-ice);
  border: 1.5px solid rgba(79, 70, 229, 0.3);
  color: var(--ad-indigo-deep);
  font-family: var(--ad-font-display);
  font-size: 12.5px;
  font-weight: 800;
  cursor: pointer;
}

@media (min-width: 768px) {
  .ad-services-more-btn {
    display: none;
  }
}

/* ── Modern Standard Meta Landing Form ── */
.ad-meta-form-card {
  position: relative;
  overflow: hidden;
  background: #ffffff;
  border: 1px solid #d5e0ee;
  border-radius: 18px;
  padding: 24px 20px 22px;
  box-shadow: 0 20px 44px -16px rgba(11, 23, 42, 0.16), 0 2px 6px rgba(11, 23, 42, 0.04);
}

@media (min-width: 640px) {
  .ad-meta-form-card {
    padding: 28px 26px 24px;
  }
}

.ad-form-progress-track {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: #eef2ff;
  overflow: hidden;
}

.ad-form-progress-fill {
  height: 100%;
  border-radius: 0 999px 999px 0;
  background: linear-gradient(90deg, var(--ad-indigo), var(--ad-cyan));
  transition: width 360ms var(--ad-spring);
}

.ad-form-progress-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  font-weight: 700;
  color: var(--ad-cyan);
  margin-bottom: 10px;
  letter-spacing: 0.02em;
}

.ad-meta-form__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 14px;
  margin-bottom: 16px;
  border-bottom: 1px solid #edf2f7;
}

.ad-meta-form__title {
  font-family: var(--ad-font-display);
  font-size: 20px;
  font-weight: 800;
  color: var(--ad-navy);
  margin: 0 0 3px;
  letter-spacing: -0.015em;
}

.ad-meta-form__sub {
  font-size: 13px;
  color: var(--ad-ink-muted);
  margin: 0;
}

.ad-meta-form__badge {
  flex-shrink: 0;
  padding: 5px 10px;
  border-radius: 999px;
  background: var(--ad-cyan-soft);
  color: var(--ad-cyan);
  font-size: 11px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.ad-meta-form__badge-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--ad-cyan);
  animation: adPulseCyanDot 2s ease-in-out infinite;
}

@keyframes adPulseCyanDot {
  0%, 100% { box-shadow: 0 0 0 0 rgba(8, 145, 178, 0.55); }
  50% { box-shadow: 0 0 0 5px rgba(8, 145, 178, 0); }
}

.ad-callback-form {
  display: flex;
  flex-direction: column;
  gap: 13px;
}

.ad-selected-tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding: 10px 12px;
  border-radius: 12px;
  background: #eef2ff;
  border: 1px solid #c7d2fe;
  font-size: 12px;
  font-weight: 700;
  color: var(--ad-indigo-deep);
}

.ad-selected-tags__label {
  margin-right: 2px;
}

.ad-selected-tag-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 999px;
  background: #ffffff;
  border: 1px solid rgba(79, 70, 229, 0.28);
  color: var(--ad-navy);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 150ms ease, border-color 150ms ease;
}

.ad-selected-tag-chip:hover {
  background: #fef2f2;
  border-color: #fca5a5;
  color: #b91c1c;
}

.ad-input-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.ad-input-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--ad-ink-secondary);
}

.ad-input-box {
  position: relative;
  display: flex;
  align-items: center;
}

.ad-input-icon {
  position: absolute;
  left: 13px;
  color: #6b7f99;
  pointer-events: none;
  display: inline-flex;
}

.ad-meta-input,
.ad-meta-select {
  width: 100%;
  height: 46px;
  padding: 0 14px 0 40px;
  border-radius: 10px;
  border: 1.5px solid #cbd5e1;
  background: #f8fafc;
  color: var(--ad-ink);
  font-family: var(--ad-font-body);
  font-size: 14.5px;
  font-weight: 500;
  transition: border-color 180ms ease, box-shadow 180ms ease, background-color 180ms ease;
}

.ad-meta-select {
  appearance: none;
  -webkit-appearance: none;
  padding-right: 36px;
  cursor: pointer;
}

.ad-select-chevron {
  position: absolute;
  right: 13px;
  color: #6b7f99;
  pointer-events: none;
  display: inline-flex;
}

.ad-meta-input::placeholder {
  color: #8f9fb5;
}

.ad-meta-input:focus,
.ad-meta-select:focus {
  outline: none;
  background: #ffffff;
  border-color: var(--ad-indigo);
  box-shadow: 0 0 0 3.5px rgba(79, 70, 229, 0.16);
}

.ad-cta-btn {
  position: relative;
  overflow: hidden;
  width: 100%;
  min-height: 48px;
  margin-top: 4px;
  padding: 12px 20px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--ad-indigo-deep) 0%, var(--ad-navy) 100%);
  color: #ffffff;
  font-family: var(--ad-font-display);
  font-size: 14.5px;
  font-weight: 800;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 12px 24px -8px rgba(67, 56, 202, 0.45);
  transition: transform 220ms var(--ad-spring), filter 180ms ease;
}

.ad-cta-btn::after {
  content: "";
  position: absolute;
  top: 0;
  left: -75%;
  width: 45%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.25), transparent);
  transform: skewX(-20deg);
  animation: adSheen 4.2s ease-in-out infinite;
  pointer-events: none;
}

@keyframes adSheen {
  0%, 68% { left: -75%; }
  100% { left: 130%; }
}

.ad-cta-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  filter: brightness(1.07);
}

.ad-cta-btn:disabled {
  opacity: 0.72;
  cursor: not-allowed;
}

.ad-spinner {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-top-color: #ffffff;
  animation: adSpin 0.75s linear infinite;
}

@keyframes adSpin {
  to { transform: rotate(360deg); }
}

.ad-callback-promise {
  margin: 0;
  text-align: center;
  font-size: 12px;
  color: var(--ad-ink-muted);
}

.ad-direct-actions {
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid #edf2f7;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.ad-direct-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 42px;
  padding: 8px 12px;
  border-radius: 10px;
  font-family: var(--ad-font-display);
  font-size: 12.5px;
  font-weight: 800;
  text-decoration: none;
  box-shadow: 0 3px 10px rgba(11, 23, 42, 0.06);
  transition: transform 200ms var(--ad-spring), box-shadow 200ms ease;
}

.ad-direct-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 18px rgba(11, 23, 42, 0.12);
}

.ad-direct-btn--wa {
  background: var(--ad-whatsapp-soft);
  border: 1.5px solid rgba(15, 118, 110, 0.38);
  color: var(--ad-whatsapp);
}

.ad-direct-btn--call {
  background: #eef2ff;
  border: 1.5px solid rgba(79, 70, 229, 0.36);
  color: var(--ad-indigo-deep);
}

.ad-form-alert {
  padding: 9px 12px;
  border-radius: 10px;
  background: var(--ad-danger-soft);
  color: var(--ad-danger);
  font-size: 12.5px;
}

.ad-callback-success {
  text-align: center;
  padding: 16px 8px;
  animation: adPopIn 450ms var(--ad-spring);
}

@keyframes adPopIn {
  from { opacity: 0; transform: scale(0.92); }
  to { opacity: 1; transform: scale(1); }
}

.ad-callback-success__stamp {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border: 2px solid var(--ad-cyan);
  border-radius: 999px;
  color: var(--ad-cyan);
  font-family: var(--ad-font-display);
  font-size: 13px;
  font-weight: 900;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  margin-bottom: 12px;
}

.ad-callback-success h3 {
  font-family: var(--ad-font-display);
  font-size: 20px;
  font-weight: 900;
  color: var(--ad-navy);
  margin: 0 0 6px;
}

.ad-callback-success p {
  font-size: 13.5px;
  color: var(--ad-ink-secondary);
  margin: 0 0 14px;
}

/* ── Part 3: Floating Festive Christmas & New Year Banner ── */
.ad-festive-float {
  position: relative;
  overflow: hidden;
  border-radius: 36px 14px 40px 16px;
  padding: 26px 22px;
  background: linear-gradient(125deg, #0b3b2e 0%, #14532d 44%, #7f1d1d 100%);
  color: #ffffff;
  box-shadow: 0 22px 48px -14px rgba(15, 30, 51, 0.34);
}

@media (min-width: 840px) {
  .ad-festive-float {
    padding: 32px 34px;
  }
}

.ad-festive-bg {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
  opacity: 0.52;
  transition: transform 6s ease-out;
}

.ad-festive-float:hover .ad-festive-bg {
  transform: scale(1.04);
}

.ad-festive-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    115deg,
    rgba(11, 59, 46, 0.84) 0%,
    rgba(20, 83, 45, 0.66) 48%,
    rgba(127, 29, 29, 0.8) 100%
  );
}

.ad-flake {
  position: absolute;
  color: rgba(255, 255, 255, 0.58);
  pointer-events: none;
  z-index: 1;
  animation: adFlakeDrift 7s ease-in-out infinite;
}

.ad-flake--1 { top: 14%; left: 10%; animation-delay: 0s; }
.ad-flake--2 { top: 68%; left: 26%; animation-delay: -2s; }
.ad-flake--3 { top: 18%; right: 24%; animation-delay: -3.5s; }
.ad-flake--4 { bottom: 16%; right: 9%; animation-delay: -5s; }

@keyframes adFlakeDrift {
  0%, 100% { transform: translateY(0) rotate(0deg); opacity: 0.45; }
  50% { transform: translateY(-9px) rotate(20deg); opacity: 0.92; }
}

.ad-festive-inner {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

@media (min-width: 840px) {
  .ad-festive-inner {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

.ad-festive-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.34);
  color: #ffffff;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  margin-bottom: 9px;
  backdrop-filter: blur(6px);
}

.ad-festive-inner h2 {
  font-family: var(--ad-font-display);
  font-size: clamp(1.2rem, 2.7vw, 1.6rem);
  font-weight: 900;
  margin: 0 0 5px;
  color: #ffffff;
}

.ad-festive-inner p {
  margin: 0;
  max-width: 55ch;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.92);
}

.ad-festive-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  flex-shrink: 0;
}

.ad-festive-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 12px 20px;
  border-radius: 999px;
  font-family: var(--ad-font-display);
  font-size: 13px;
  font-weight: 800;
  text-decoration: none;
  transition: transform 220ms var(--ad-spring);
}

.ad-festive-btn:hover {
  transform: translateY(-3px) scale(1.02);
}

.ad-festive-btn--call {
  background: #ffffff;
  color: var(--ad-navy);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.25);
}

.ad-festive-btn--wa {
  background: #10b981;
  color: #ffffff;
  box-shadow: 0 10px 24px rgba(16, 185, 129, 0.32);
}

/* ── Part 4: Open Contact + Pinned Sticky-Note Important Notes ── */
.ad-closing-split {
  display: grid;
  grid-template-columns: 1fr;
  gap: 28px;
  align-items: center;
}

@media (min-width: 820px) {
  .ad-closing-split {
    grid-template-columns: 1fr 1.05fr;
    gap: 40px;
  }
}

.ad-open-contact {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 20px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(11, 23, 42, 0.08);
  box-shadow: 0 12px 28px -14px rgba(11, 23, 42, 0.14);
  backdrop-filter: blur(6px);
}

.ad-open-contact__seal {
  flex-shrink: 0;
  width: 60px;
  height: 60px;
  border-radius: 44% 56% 52% 48% / 52% 44% 56% 48%;
  background: var(--ad-navy);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 22px -8px rgba(11, 23, 42, 0.35);
}

.ad-open-contact__kicker {
  font-family: var(--ad-font-display);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ad-indigo-deep);
  margin: 0 0 3px;
}

.ad-open-contact__title {
  display: block;
  font-family: var(--ad-font-display);
  font-size: 17px;
  font-weight: 900;
  color: var(--ad-navy);
  margin-bottom: 4px;
}

.ad-open-contact__sub {
  font-size: 13px;
  color: var(--ad-ink-muted);
  margin: 0 0 12px;
}

.ad-contact-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
}

.ad-contact-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 15px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 700;
  text-decoration: none;
  box-shadow: 0 4px 12px rgba(11, 23, 42, 0.1);
  transition: transform 200ms var(--ad-spring);
}

.ad-contact-pill:hover {
  transform: translateY(-2px);
}

.ad-contact-pill--call {
  background: var(--ad-indigo-deep);
  color: #ffffff;
}

.ad-contact-pill--wa {
  background: var(--ad-whatsapp-soft);
  border: 1.5px solid rgba(15, 118, 110, 0.35);
  color: var(--ad-whatsapp);
}

.ad-pinned-note {
  position: relative;
  background: #ffffff;
  border-radius: 10px 26px 14px 28px;
  padding: 24px 22px 18px;
  box-shadow: 0 16px 34px -14px rgba(11, 23, 42, 0.16), 0 0 0 1px rgba(79, 70, 229, 0.14);
  transform: rotate(0.8deg);
  transition: transform 260ms var(--ad-spring);
}

.ad-pinned-note:hover {
  transform: rotate(0deg);
}

.ad-pinned-note__pin {
  position: absolute;
  top: -10px;
  left: 50%;
  transform: translateX(-50%);
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #818cf8, #4338ca);
  box-shadow: 0 4px 10px rgba(67, 56, 202, 0.35);
}

.ad-pinned-note__head {
  font-family: var(--ad-font-display);
  font-size: 13px;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ad-navy);
  margin: 0 0 8px;
}

.ad-pinned-note__lead {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--ad-ink);
  margin: 0 0 6px;
}

.ad-pinned-note__list {
  margin: 0 0 12px;
  padding-left: 18px;
  font-size: 13px;
  color: var(--ad-ink-secondary);
  display: grid;
  gap: 4px;
}

.ad-pinned-note__foot {
  padding: 9px 12px;
  border-radius: 999px;
  background: var(--ad-ice);
  font-size: 12px;
  font-weight: 700;
  color: var(--ad-indigo-deep);
  text-align: center;
}

/* ── Minimal Footer ── */
.ad-footer {
  padding: 16px 0 24px;
  border-top: 1px dashed rgba(11, 23, 42, 0.12);
  font-size: 12px;
  color: var(--ad-ink-muted);
}

.ad-footer__inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;
}

@media (min-width: 768px) {
  .ad-footer__inner {
    flex-direction: row;
    justify-content: space-between;
    text-align: left;
  }
}

.ad-footer__links {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}

.ad-footer__links a {
  color: var(--ad-ink-secondary);
  text-decoration: underline;
  text-underline-offset: 3px;
}

/* ── Sticky Mobile Bottom Bar ── */
.ad-sticky-bar {
  position: fixed;
  left: 14px;
  right: 14px;
  bottom: 10px;
  z-index: 45;
  padding: 8px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.97);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(11, 23, 42, 0.14);
  box-shadow: 0 12px 30px rgba(11, 23, 42, 0.2);
  display: flex;
  align-items: center;
  gap: 6px;
  transform: translateY(130%);
  transition: transform 300ms var(--ad-spring);
}

.ad-sticky-bar.is-visible {
  transform: translateY(0);
}

@media (min-width: 960px) {
  .ad-sticky-bar {
    display: none;
  }
}

.ad-sticky-bar__icon-btn {
  height: 38px;
  padding: 0 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  text-decoration: none;
  flex-shrink: 0;
}

.ad-sticky-bar__icon-btn--wa {
  background: var(--ad-whatsapp-soft);
  border: 1px solid rgba(15, 118, 110, 0.3);
  color: var(--ad-whatsapp);
}

.ad-sticky-bar__icon-btn--call {
  background: #eef2ff;
  border: 1px solid rgba(79, 70, 229, 0.3);
  color: var(--ad-indigo-deep);
}

.ad-sticky-bar__cta {
  flex: 1;
  height: 38px;
  padding: 0 14px;
  border-radius: 999px;
  background: var(--ad-navy);
  color: #ffffff;
  font-family: var(--ad-font-display);
  font-size: 12px;
  font-weight: 800;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

/* ── Entrance & Reveal Animations (Always Visible) ── */
@keyframes adSpringUp {
  from { opacity: 0.01; transform: translateY(16px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.ad-stagger {
  animation: adSpringUp 460ms var(--ad-spring) backwards;
  animation-delay: calc(var(--stagger, 0) * 65ms);
}

.ad-reveal {
  opacity: 1;
  transform: translateY(14px);
  transition: transform 500ms var(--ad-spring);
}

.ad-reveal.is-visible {
  opacity: 1;
  transform: translateY(0);
}

@media (prefers-reduced-motion: reduce) {
  .ad-stagger,
  .ad-reveal,
  .ad-service-capsule,
  .ad-status-pill__value {
    opacity: 1 !important;
    transform: none !important;
    animation: none !important;
    transition: none !important;
  }
  .ad-orbit-chip--top,
  .ad-orbit-chip--bottom,
  .ad-stamp-badge__ring,
  .ad-status-pill__pulse,
  .ad-flake,
  .ad-cta-btn::after,
  .ad-hook-pill__dot,
  .ad-meta-form__badge-dot,
  .ad-hook-title__accent::after,
  .ad-scroll-cue__icon {
    animation: none !important;
  }
  .ad-sticky-bar,
  .ad-blob-photo,
  .ad-festive-bg,
  .ad-pinned-note,
  .ad-rail-fill,
  .ad-rail-runner {
    transition: none !important;
  }
}
`;

const SERVICES_PROVIDED = [
  {
    category: 'ai',
    label: 'Custom LLM & RAG Agents',
    icon: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2a4 4 0 0 1 4 4v2h2a2 2 0 0 1 2 2v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-6a2 2 0 0 1 2-2h2V6a4 4 0 0 1 4-4z" />
        <circle cx="9.5" cy="13" r="1" />
        <circle cx="14.5" cy="13" r="1" />
      </svg>
    ),
  },
  {
    category: 'ai',
    label: 'AI Workflow & RPA Bots',
    icon: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
      </svg>
    ),
  },
  {
    category: 'ai',
    label: 'Private VPC AI Deployments',
    icon: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
  {
    category: 'ai',
    label: 'Document & Data Extraction',
    icon: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6M8 13h8M8 17h5" />
      </svg>
    ),
  },
  {
    category: 'web',
    label: 'Full-Stack SaaS Platforms',
    icon: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polygon points="12 2 2 7 12 12 22 7 12 2" />
        <polyline points="2 17 12 22 22 17" />
        <polyline points="2 12 12 17 22 12" />
      </svg>
    ),
  },
  {
    category: 'web',
    label: 'Next.js & React Web Apps',
    icon: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    ),
  },
  {
    category: 'web',
    label: 'Multi-Tenant Admin Portals',
    icon: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M3 9h18M9 21V9" />
      </svg>
    ),
  },
  {
    category: 'web',
    label: 'Mobile-Ready Business Sites',
    icon: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="5" y="2" width="14" height="20" rx="2" />
        <line x1="12" y1="18" x2="12.01" y2="18" />
      </svg>
    ),
  },
  {
    category: 'cloud',
    label: 'REST & GraphQL API Fabrics',
    icon: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98" />
      </svg>
    ),
  },
  {
    category: 'cloud',
    label: 'Payment & Billing Engines',
    icon: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <line x1="2" y1="10" x2="22" y2="10" />
      </svg>
    ),
  },
  {
    category: 'cloud',
    label: 'CRM, WhatsApp & ERP Sync',
    icon: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 12a9 9 0 0 1-9 9m9-9a9 9 0 0 0-9-9m9 9H3m9 9a9 9 0 0 1-9-9m9 9c1.66 0 3-4.03 3-9s-1.34-9-3-9m0 18c-1.66 0-3-4.03-3-9s1.34-9 3-9" />
      </svg>
    ),
  },
  {
    category: 'cloud',
    label: 'AWS / Azure DevOps & CI/CD',
    icon: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
      </svg>
    ),
  },
];

const SERVICE_FILTERS = [
  { id: 'all', label: 'All (12)' },
  { id: 'ai', label: 'AI & Automation' },
  { id: 'web', label: 'Web & SaaS' },
  { id: 'cloud', label: 'Cloud & APIs' },
];

const ENGINEERING_TICKER_ITEMS = [
  '99.95% Uptime · Multi-Region Cloud Deploy',
  '2-Week Agile Sprints · Live Staging Demos',
  '100% Code & IP Ownership · Private VPC AI',
];

const SCROLL_MILESTONES = [
  {
    id: 'top-hero',
    threshold: 0,
    pos: 0,
    title: 'Overview',
    icon: (
      <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="#4F46E5" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    ),
  },
  {
    id: 'services-flow',
    threshold: 0.33,
    pos: 33,
    title: 'Stack & Callback',
    icon: (
      <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="#0891B2" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polygon points="12 2 2 7 12 12 22 7 12 2" />
        <polyline points="2 17 12 22 22 17" />
      </svg>
    ),
  },
  {
    id: 'holiday-offer',
    threshold: 0.66,
    pos: 66,
    title: 'Holiday Offer',
    icon: <FestiveTreeIcon size={12} />,
  },
  {
    id: 'contact-notes',
    threshold: 0.95,
    pos: 100,
    title: 'Contact & Notes',
    icon: (
      <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="#4338CA" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
      </svg>
    ),
  },
];

const LEAD_SCOPE_OPTIONS = [
  'Custom SaaS / MVP Build',
  'AI Agents & Automation',
  'AI Chatbots & Voice Agents',
  'Full-Stack Web App & APIs',
  'Cloud Scaling & Tech Audit',
];

function AdLeadForm({
  platform = 'meta',
  serviceTitle = 'AI, SaaS & Digital Solutions',
  serviceSlug = 'saas-digital-solutions',
  selectedServices = [],
  onToggleService,
}) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    needScope: LEAD_SCOPE_OPTIONS[0],
  });

  const [status, setStatus] = useState({
    loading: false,
    submitted: false,
    error: '',
  });

  const leadIdRef = useRef(null);
  const debounceTimerRef = useRef(null);
  const lastSavedSnapshotRef = useRef('');
  const formStartedRef = useRef(false);
  const draftTrackedRef = useRef(false);
  const latestStateRef = useRef({ formData, status, selectedServices });

  useEffect(() => {
    latestStateRef.current = { formData, status, selectedServices };
  }, [formData, status, selectedServices]);

  useEffect(() => {
    leadIdRef.current = getOrCreateSessionId(AD_SAAS_STORAGE_KEY, 'lead');
  }, []);

  const buildInterestedPlan = (scope, pickedServices) => {
    const parts = [scope, ...(Array.isArray(pickedServices) ? pickedServices : [])].filter(Boolean);
    return parts.join(' | ').slice(0, 120);
  };

  const getDraftSnapshot = (data, pickedServices) =>
    JSON.stringify([
      (data.name || '').trim(),
      (data.phone || '').trim(),
      (data.email || '').trim().toLowerCase(),
      data.needScope || '',
      pickedServices || [],
    ]);

  const buildDraftPayload = (dataToSave, pickedServices, { isFinalSubmit = false } = {}) => ({
    leadId: leadIdRef.current || getOrCreateSessionId(AD_SAAS_STORAGE_KEY, 'lead'),
    name: (dataToSave.name || '').trim(),
    phone: (dataToSave.phone || '').trim(),
    email: (dataToSave.email || '').trim(),
    service: serviceTitle,
    selectedPackage: 'Callback Request',
    packageId: `ad-${platform}-saas-callback`,
    packagePrice: 0,
    amount: 0,
    interestedPlan: buildInterestedPlan(dataToSave.needScope, pickedServices),
    attribution: getAttributionData(),
    failureReason: isFinalSubmit
      ? `Callback requested via ${platform.toUpperCase()} Ad Landing Page`
      : 'Left in form before submitting callback',
    notes: {
      lead_source: 'landing_page',
      ad_platform: platform,
      service_slug: serviceSlug,
      need_scope: dataToSave.needScope,
      selected_services: Array.isArray(pickedServices) ? pickedServices.join(', ') : '',
      lead_stage: isFinalSubmit ? 'ad_callback_submitted' : 'abandoned_in_form',
    },
  });

  const persistLead = async (
    dataToSave,
    pickedServices = selectedServices,
    { isFinalSubmit = false, beacon = false } = {}
  ) => {
    if (!isFinalSubmit && !hasDraftContact(dataToSave.phone, dataToSave.email)) {
      return { ok: false };
    }

    const snapshot = getDraftSnapshot(dataToSave, pickedServices);
    if (!isFinalSubmit && snapshot === lastSavedSnapshotRef.current) {
      return { ok: true, leadId: leadIdRef.current };
    }

    if (!leadIdRef.current) {
      leadIdRef.current = getOrCreateSessionId(AD_SAAS_STORAGE_KEY, 'lead');
    }

    lastSavedSnapshotRef.current = snapshot;
    const payload = buildDraftPayload(dataToSave, pickedServices, { isFinalSubmit });

    if (beacon) {
      if (!sendDraftBeacon('/api/lead-draft', payload)) {
        lastSavedSnapshotRef.current = '';
      }
      return { ok: true };
    }

    const res = await fetch('/api/lead-draft', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      const json = await res.json();
      if (json.leadId) {
        leadIdRef.current = json.leadId;
        setSessionId(AD_SAAS_STORAGE_KEY, json.leadId);
      }
      if (!isFinalSubmit && !draftTrackedRef.current) {
        draftTrackedRef.current = true;
        trackEvent('ad_draft_lead_captured', {
          form_name: `ad_${platform}_${serviceSlug}_callback`,
          service_interest: serviceTitle,
          need_scope: dataToSave.needScope,
          selected_services: Array.isArray(pickedServices) ? pickedServices.join(', ') : '',
        });
        trackAdPlatformEvent(platform, 'DraftLeadCaptured', {
          content_name: serviceTitle,
          content_category: serviceSlug,
          need_scope: dataToSave.needScope,
        });
      }
      return { ok: true, leadId: json.leadId };
    }
    lastSavedSnapshotRef.current = '';
    const errJson = await res.json().catch(() => ({}));
    return { ok: false, error: errJson.error || 'Could not save your request. Please try WhatsApp.' };
  };

  useEffect(() => {
    const flushOnExit = () => {
      const { formData: fd, status: st, selectedServices: svcs } = latestStateRef.current;
      if (st.loading || st.submitted) return;
      persistLead(fd, svcs, { isFinalSubmit: false, beacon: true }).catch(() => {});
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushOnExit();
    };
    window.addEventListener('pagehide', flushOnExit);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', flushOnExit);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  useEffect(() => {
    if (status.loading || status.submitted) return;
    if (!hasDraftContact(formData.phone, formData.email)) return;

    const timer = setTimeout(() => {
      persistLead(formData, selectedServices, { isFinalSubmit: false }).catch(() => {});
    }, 700);
    return () => clearTimeout(timer);
  }, [selectedServices, formData, status.loading, status.submitted]);

  const handleFormFocus = () => {
    if (!formStartedRef.current) {
      formStartedRef.current = true;
      trackAdPlatformEvent(platform, 'FormStarted', {
        content_name: serviceTitle,
        content_category: serviceSlug,
      });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextData = { ...formData, [name]: value };
    setFormData(nextData);

    if (name === 'name' || name === 'phone' || name === 'email' || name === 'needScope') {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = setTimeout(() => {
        persistLead(nextData, selectedServices, { isFinalSubmit: false }).catch(() => {});
      }, 1400);
    }
  };

  const handleBlur = () => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    persistLead(formData, selectedServices, { isFinalSubmit: false }).catch(() => {});
  };

  const validateFormInputsResult = (data) => {
    const cleanName = (data.name || '').trim();
    const cleanPhone = (data.phone || '').trim();
    const phoneDigits = cleanPhone.replace(/\D/g, '');
    const cleanEmail = (data.email || '').trim();
    const validEmail = cleanEmail.includes('@') && cleanEmail.includes('.');

    if (!cleanName) return { status: true, error: 'Name is required.' };
    if (!cleanPhone && !cleanEmail) return { status: true, error: 'Contact phone or email is required.' };
    if (cleanPhone && phoneDigits.length < 7) {
      return { status: true, error: 'Please enter a valid 7+ digit phone/WhatsApp number.' };
    }
    if (cleanEmail && !validEmail) return { status: true, error: 'Please enter a valid email address.' };
    return { status: false };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    setStatus({ loading: true, submitted: false, error: '' });

    const validationResult = validateFormInputsResult(formData);
    if (validationResult.status) {
      setStatus({
        loading: false,
        submitted: false,
        error: validationResult.error ? validationResult.error : 'Fill all form fields correctly.',
      });
      return;
    }

    try {
      const result = await persistLead(formData, selectedServices, { isFinalSubmit: true });
      if (!result.ok) {
        setStatus({
          loading: false,
          submitted: false,
          error: result.error || 'Unable to submit right now. Please tap WhatsApp or Call below.',
        });
        return;
      }

      clearSessionId(AD_SAAS_STORAGE_KEY);

      trackEvent('lead_form_submitted', {
        form_name: `ad_${platform}_${serviceSlug}_callback`,
        form_location: `ad_lp_${platform}_${serviceSlug}`,
        service_interest: serviceTitle,
        need_scope: formData.needScope,
        selected_services: selectedServices.join(', '),
      });

      trackAdPlatformEvent(platform, 'Lead', {
        content_name: serviceTitle,
        content_category: serviceSlug,
        need_scope: formData.needScope,
        selected_services: selectedServices.join(', '),
      });

      trackAdPlatformEvent(platform, 'Schedule', {
        content_name: serviceTitle,
        content_category: serviceSlug,
        need_scope: formData.needScope,
      });

      setStatus({ loading: false, submitted: true, error: '' });
    } catch (_) {
      setStatus({
        loading: false,
        submitted: false,
        error: 'Network error. Please retry, call us, or message on WhatsApp.',
      });
    }
  };

  const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hi Reddington Global, please call me back regarding ${serviceTitle} & Software Development.`
  )}`;

  const hasName = (formData.name || '').trim().length > 1;
  const hasContact = hasDraftContact(formData.phone, formData.email);
  const completedSteps = 1 + (hasName ? 1 : 0) + (hasContact ? 1 : 0);
  const formProgress = completedSteps === 1 ? 34 : completedSteps === 2 ? 68 : 100;
  const progressCopy =
    completedSteps === 1
      ? 'Step 1 of 3 · Select & enter name'
      : completedSteps === 2
      ? 'Step 2 of 3 · Add phone / WhatsApp'
      : 'Ready · Tap below for instant booking';

  return (
    <section className="ad-meta-form-card" id="callback-form" aria-label="Request a callback">
      {!status.submitted && (
        <>
          <div className="ad-form-progress-track" aria-hidden="true">
            <div className="ad-form-progress-fill" style={{ width: `${formProgress}%` }} />
          </div>
          <div className="ad-form-progress-meta">
            <span>{progressCopy}</span>
            <span>{formProgress}%</span>
          </div>
        </>
      )}
      {status.submitted ? (
        <div className="ad-callback-success">
          <span className="ad-callback-success__stamp">
            <CheckIcon size={14} color="#0891B2" />
            Callback Booked
          </span>
          <h3>We&apos;ll Call You Back Soon!</h3>
          <p>
            Thanks, <strong>{formData.name || 'there'}</strong>. Our Principal Solutions Architect will contact you at{' '}
            <strong>{formData.phone || formData.email}</strong> within 24 hours.
          </p>
          <div className="ad-direct-actions">
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="ad-direct-btn ad-direct-btn--wa"
              onClick={() => trackContactClick('whatsapp', `+${WHATSAPP_NUMBER}`)}
            >
              <WhatsAppIcon size={15} color="#0F766E" />
              <span>Chat on WhatsApp</span>
            </a>
            <a
              href={`tel:+${WHATSAPP_NUMBER}`}
              className="ad-direct-btn ad-direct-btn--call"
              onClick={() => trackContactClick('phone', `+${WHATSAPP_NUMBER}`)}
            >
              <PhoneIcon size={14} color="#4338CA" />
              <span>Give Us a Call</span>
            </a>
          </div>
        </div>
      ) : (
        <>
          <div className="ad-meta-form__head">
            <div>
              <h2 className="ad-meta-form__title">Scope Your Build &amp; Get a Quote</h2>
              <p className="ad-meta-form__sub">Takes 15 seconds — an architect calls you back within 24h.</p>
            </div>
            <span className="ad-meta-form__badge">
              <span className="ad-meta-form__badge-dot" aria-hidden="true"></span>
              Free Call
            </span>
          </div>

          <form onSubmit={handleSubmit} onFocus={handleFormFocus} className="ad-callback-form">
            {status.error && (
              <div className="ad-form-alert" role="alert">
                {status.error}
              </div>
            )}

            <div className="ad-input-group">
              <label htmlFor="ad-scope" className="ad-input-label">
                What are you looking to build?
              </label>
              <div className="ad-input-box">
                <span className="ad-input-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="16 18 22 12 16 6" />
                    <polyline points="8 6 2 12 8 18" />
                  </svg>
                </span>
                <select
                  id="ad-scope"
                  name="needScope"
                  value={formData.needScope}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="ad-meta-select"
                >
                  {LEAD_SCOPE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <span className="ad-select-chevron" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </span>
              </div>
            </div>

            {selectedServices.length > 0 && (
              <div className="ad-selected-tags" aria-live="polite">
                <span className="ad-selected-tags__label">Tagged ({selectedServices.length}):</span>
                {selectedServices.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className="ad-selected-tag-chip"
                    onClick={() => onToggleService?.(tag)}
                    title={`Remove ${tag}`}
                  >
                    <span>{tag}</span>
                    <span aria-hidden="true">&times;</span>
                  </button>
                ))}
              </div>
            )}

            <div className="ad-input-group">
              <label htmlFor="ad-name" className="ad-input-label">
                Full Name *
              </label>
              <div className="ad-input-box">
                <span className="ad-input-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </span>
                <input
                  id="ad-name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="ad-meta-input"
                />
              </div>
            </div>

            <div className="ad-input-group">
              <label htmlFor="ad-phone" className="ad-input-label">
                Contact Number / WhatsApp
              </label>
              <div className="ad-input-box">
                <span className="ad-input-icon" aria-hidden="true">
                  <PhoneIcon size={15} />
                </span>
                <input
                  id="ad-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+91 98XXX XXXXX"
                  value={formData.phone}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="ad-meta-input"
                />
              </div>
            </div>

            <div className="ad-input-group">
              <label htmlFor="ad-email" className="ad-input-label">
                Email Address
              </label>
              <div className="ad-input-box">
                <span className="ad-input-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="M22 6l-10 7L2 6" />
                  </svg>
                </span>
                <input
                  id="ad-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="ad-meta-input"
                />
              </div>
            </div>

            <button type="submit" disabled={status.loading} className="ad-cta-btn">
              {status.loading ? (
                <>
                  <span className="ad-spinner" aria-hidden="true"></span>
                  <span>Submitting...</span>
                </>
              ) : (
                <span>Request Free Callback &rarr;</span>
              )}
            </button>

            <p className="ad-callback-promise">
              100% IP ownership &bull; NDA protected &bull; Tailored roadmap
            </p>
          </form>

          <div className="ad-direct-actions">
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="ad-direct-btn ad-direct-btn--wa"
              onClick={() => trackContactClick('whatsapp', `+${WHATSAPP_NUMBER}`)}
            >
              <WhatsAppIcon size={15} color="#0F766E" />
              <span>WhatsApp Us</span>
            </a>
            <a
              href={`tel:+${WHATSAPP_NUMBER}`}
              className="ad-direct-btn ad-direct-btn--call"
              onClick={() => trackContactClick('phone', `+${WHATSAPP_NUMBER}`)}
            >
              <PhoneIcon size={14} color="#4338CA" />
              <span>Give Us a Call</span>
            </a>
          </div>
        </>
      )}
    </section>
  );
}

function AdStickyBar({ closingCtaId = 'closing-cta' }) {
  const visible = useStickyCtaVisibility('callback-form', closingCtaId);

  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Hi Reddington Global, I saw your Software Development & AI holiday offer and would like to discuss a project.'
  )}`;

  const scrollToForm = (e) => {
    e.preventDefault();
    const el = document.getElementById('callback-form');
    if (!el) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  };

  return (
    <div className={`ad-sticky-bar${visible ? ' is-visible' : ''}`} aria-hidden={!visible}>
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        className="ad-sticky-bar__icon-btn ad-sticky-bar__icon-btn--wa"
        aria-label="WhatsApp Us"
        onClick={() => trackContactClick('whatsapp', `+${WHATSAPP_NUMBER}`)}
      >
        <WhatsAppIcon size={15} color="#0F766E" />
        <span>WhatsApp</span>
      </a>

      <a
        href={`tel:+${WHATSAPP_NUMBER}`}
        className="ad-sticky-bar__icon-btn ad-sticky-bar__icon-btn--call"
        aria-label="Give Us a Call"
        onClick={() => trackContactClick('phone', `+${WHATSAPP_NUMBER}`)}
      >
        <PhoneIcon size={14} color="#4338CA" />
        <span>Call</span>
      </a>

      <a href="#callback-form" onClick={scrollToForm} className="ad-sticky-bar__cta">
        Request Callback
      </a>
    </div>
  );
}

export default function SoftwareDevMetaClient({ service }) {
  const platform = 'meta';
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedServices, setSelectedServices] = useState([]);
  const [showAllMobile, setShowAllMobile] = useState(false);
  const [tickerIdx, setTickerIdx] = useState(0);

  const scrollRatio = useScrollProgress();
  useScrollReveal();

  useEffect(() => {
    const timer = setInterval(() => {
      setTickerIdx((prev) => (prev + 1) % ENGINEERING_TICKER_ITEMS.length);
    }, 4400);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    initAttribution();
    if (service?.slug && service?.title) {
      trackEvent('view_item', {
        item_id: service.slug,
        item_name: service.title,
        item_category: service.categoryName || service.title,
        price: 0,
        currency: 'INR',
      });
      trackAdPlatformEvent(platform, 'ViewContent', {
        content_name: service.title,
        content_ids: [service.slug],
        content_type: 'service',
      });
    }
  }, [service]);

  const toggleServiceInterest = (label) => {
    setSelectedServices((prev) => {
      const exists = prev.includes(label);
      const next = exists ? prev.filter((item) => item !== label) : [...prev, label];
      if (!exists) {
        trackAdPlatformEvent(platform, 'ServiceInterestSelected', {
          service_label: label,
          content_category: service?.slug || 'saas-digital-solutions',
        });
      }
      return next;
    });
  };

  const filteredServices = (
    activeFilter === 'all'
      ? SERVICES_PROVIDED
      : SERVICES_PROVIDED.filter((item) => item.category === activeFilter)
  )
    .slice()
    .sort((a, b) => a.label.length - b.label.length);

  const scrollPercent = Math.round(scrollRatio * 100);

  const holidayWaHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Hi Reddington Global, I would like to know about your Christmas & New Year software sprint offers and discounts.'
  )}`;

  const contactWaHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Hi Reddington Global, I have an enquiry about your Software Development, AI & SaaS services.'
  )}`;

  return (
    <div className="ad-lp" data-platform={platform}>
      <style dangerouslySetInnerHTML={{ __html: AD_LANDING_STYLES }} />

      {/* ── Dynamic Scroll-Linked Engineering Milestone Rail (Desktop, Aligned 0%..100%) ── */}
      <aside className="ad-scroll-rail" aria-label="Scroll progress through software engineering overview">
        <span className="ad-rail-pct">{scrollPercent}%</span>

        <div className="ad-rail-track">
          <div className="ad-rail-fill" style={{ height: `${scrollPercent}%` }} />

          {SCROLL_MILESTONES.map((step) => (
            <a
              key={step.id}
              href={`#${step.id}`}
              title={step.title}
              aria-label={step.title}
              className={`ad-rail-node${scrollRatio >= step.threshold ? ' is-reached' : ''}`}
              style={{ top: `${step.pos}%` }}
            >
              {step.icon}
            </a>
          ))}

          <div className="ad-rail-runner" style={{ top: `${scrollPercent}%` }} aria-hidden="true">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="4" y="4" width="16" height="16" rx="2" />
              <rect x="9" y="9" width="6" height="6" />
              <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
            </svg>
          </div>
        </div>

        <span className="ad-rail-pct" aria-hidden="true">
          <CheckIcon size={12} color="#0891B2" />
        </span>
      </aside>

      {/* ── Minimal Header (No Scroll Bar) ── */}
      <header className="ad-topbar">
        <div className="ad-container ad-topbar__inner">
          <Link href="/" className="ad-brand" aria-label="Reddington Global">
            <img
              src="/assets/img/trial-logo-nav.webp"
              alt="Reddington Global"
              className="ad-brand__logo"
              width="44"
              height="34"
            />
            <span className="ad-brand__text">
              <span className="ad-brand__name">REDDINGTON GLOBAL</span>
              <span className="ad-brand__sub">Consultancy</span>
            </span>
          </Link>

          <div className="ad-topbar__actions">
            <a
              href={`tel:+${WHATSAPP_NUMBER}`}
              className="ad-topbar__chip ad-topbar__chip--call"
              onClick={() => trackContactClick('phone', `+${WHATSAPP_NUMBER}`)}
            >
              <PhoneIcon size={13} color="#4338CA" />
              <span className="ad-hide-xs">{PHONE_DISPLAY}</span>
            </a>

            <a
              href={contactWaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="ad-topbar__chip ad-topbar__chip--wa"
              onClick={() => trackContactClick('whatsapp', `+${WHATSAPP_NUMBER}`)}
            >
              <WhatsAppIcon size={14} color="#0F766E" />
              <span className="ad-hide-xs">WhatsApp</span>
            </a>

            <a href="#callback-form" className="ad-topbar__cta">
              Request Callback
            </a>
          </div>
        </div>
      </header>

      {/* ── 1. Hero Band with High-Opacity Blended Engineering Backdrop ── */}
      <section className="ad-hero-band" id="top-hero">
        {ENABLE_HERO_BG && (
          <>
            <div
              className="ad-hero-bg"
              style={{ backgroundImage: `url(${TEMP_MEDIA.heroBg})` }}
              aria-hidden="true"
            />
            <div className="ad-hero-scrim" aria-hidden="true" />
          </>
        )}

        <div className="ad-container ad-hero-flow">
          <div>
            <div className="ad-hook-pill ad-stagger" style={{ '--stagger': 0 }}>
              <span className="ad-hook-pill__dot" aria-hidden="true"></span>
              Enterprise AI &bull; SaaS &bull; Full-Stack Engineering
            </div>

            <h1 className="ad-hook-title ad-stagger" style={{ '--stagger': 1 }}>
              Still Stitching Together{' '}
              <span className="ad-hook-title__accent">Slow Tools &amp; Manual Workflows?</span>
            </h1>

            <p className="ad-hook-story ad-stagger" style={{ '--stagger': 2 }}>
              Our senior engineers build custom SaaS platforms, private AI agents, and resilient cloud APIs in 2-week
              sprints — giving you <strong>100% code ownership and enterprise-grade speed.</strong>
            </p>

            <div className="ad-status-pill ad-stagger" style={{ '--stagger': 3 }}>
              <span className="ad-status-pill__icon ad-status-pill__pulse" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="16 18 22 12 16 6" />
                  <polyline points="8 6 2 12 8 18" />
                </svg>
              </span>
              <div className="ad-status-pill__text">
                <span className="ad-status-pill__label">Engineering Pipeline</span>
                <span key={tickerIdx} className="ad-status-pill__value">
                  {ENGINEERING_TICKER_ITEMS[tickerIdx]}
                </span>
              </div>
            </div>

            <a
              href="#services-flow"
              className={`ad-scroll-cue ad-stagger${scrollRatio > 0.05 ? ' is-dimmed' : ''}`}
              style={{ '--stagger': 4 }}
            >
              <span className="ad-scroll-cue__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 5v14M5 12l7 7 7-7" />
                </svg>
              </span>
              <span>Scroll to explore tech stack &amp; seasonal offer</span>
            </a>
          </div>

          <div className="ad-blob-stage ad-stagger" style={{ '--stagger': 2 }}>
            <div className="ad-blob-backdrop" aria-hidden="true" />
            <div className="ad-blob-frame">
              <img
                src={TEMP_MEDIA.deskHero}
                alt="SaaS analytics dashboard, mobile app wireframes, and full-stack developer workspace"
                className="ad-blob-photo"
                width="800"
                height="600"
              />
            </div>

            <div className="ad-orbit-chip ad-orbit-chip--top" aria-hidden="true">
              <span className="ad-orbit-chip__dot"></span>
              <span>CI/CD Auto-Deployed</span>
            </div>

            <div className="ad-orbit-chip ad-orbit-chip--bottom" aria-hidden="true">
              <BoltSpeedIcon size={15} />
              <span>API Latency &lt; 80ms</span>
            </div>

            <div className="ad-stamp-badge" aria-label="Agile, Scalable, Secure — 100% IP Owned">
              <svg className="ad-stamp-badge__ring" viewBox="0 0 100 100" aria-hidden="true">
                <defs>
                  <path id="adDevStampPath" d="M 50, 50 m -38, 0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0" />
                </defs>
                <text fill="rgba(255,255,255,0.8)" fontSize="8.2" fontWeight="700" letterSpacing="2.2">
                  <textPath href="#adDevStampPath">AGILE • SCALABLE • SECURE • </textPath>
                </text>
              </svg>
              <div className="ad-stamp-badge__core">
                <strong>100%</strong>
                <small>IP Owned</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Seamless Single-Canvas Flow Over Blueprint Architecture Scribbles ── */}
      <div className="ad-scribble-zone">
        <div className="ad-scribble-backdrop" aria-hidden="true">
          <div className="ad-arch-lanes" />

          {/* 1. System Architecture Sketch */}
          <svg className="ad-note-sketch ad-note-sketch--arch" viewBox="0 0 255 135" fill="none">
            <text x="8" y="20" fontSize="13" fill="currentColor" fontWeight="700">System Architecture</text>
            <rect x="12" y="30" width="66" height="28" rx="6" stroke="currentColor" strokeWidth="1.5" />
            <text x="20" y="48" fontSize="11" fill="currentColor">Next.js UI</text>
            <path d="M78 44 H104" stroke="currentColor" strokeWidth="1.5" />
            <rect x="104" y="30" width="66" height="28" rx="6" stroke="currentColor" strokeWidth="1.5" />
            <text x="114" y="48" fontSize="11" fill="currentColor">API Edge</text>
            <path d="M137 58 V82" stroke="currentColor" strokeWidth="1.5" />
            <rect x="92" y="82" width="110" height="28" rx="6" stroke="currentColor" strokeWidth="1.5" />
            <text x="102" y="100" fontSize="11" fill="currentColor">Postgres + Redis</text>
          </svg>

          {/* 2. AI / RAG Pipeline */}
          <svg className="ad-note-sketch ad-note-sketch--indigo ad-note-sketch--rag" viewBox="0 0 245 135" fill="none">
            <text x="10" y="22" fontSize="13" fill="currentColor" fontWeight="700">Private AI / RAG Pipeline</text>
            <text x="14" y="46" fontSize="11.5" fill="currentColor">Docs -&gt; Embeddings -&gt; Vector DB</text>
            <path d="M24 56 Q110 64 180 56" stroke="currentColor" strokeWidth="1.3" strokeDasharray="4 3" />
            <text x="14" y="80" fontSize="12" fill="currentColor">Private VPC LLM (Zero Retention)</text>
            <ellipse cx="96" cy="108" rx="66" ry="13" stroke="currentColor" strokeWidth="1.4" />
            <text x="48" y="112" fontSize="11.5" fill="currentColor">Verified JSON Output</text>
          </svg>

          {/* 3. DB Schema Sketch */}
          <svg className="ad-note-sketch ad-note-sketch--cyan ad-note-sketch--schema" viewBox="0 0 245 115" fill="none">
            <text x="8" y="22" fontSize="12.5" fill="currentColor" fontWeight="700">Multi-Tenant Schema</text>
            <text x="12" y="44" fontSize="11.5" fill="currentColor">orgs (1) ─── (*) projects</text>
            <text x="12" y="66" fontSize="11.5" fill="currentColor">idx_tenant_id + RBAC policy</text>
            <path d="M12 76 H204" stroke="currentColor" strokeWidth="1.3" />
            <text x="14" y="96" fontSize="11.5" fill="currentColor" fontWeight="700">Row-Level Security: ON</text>
          </svg>

          {/* 4. REST / GraphQL Endpoint */}
          <svg className="ad-note-sketch ad-note-sketch--api" viewBox="0 0 250 120" fill="none">
            <text x="8" y="22" fontSize="12.5" fill="currentColor" fontWeight="700">API Fabric Telemetry</text>
            <text x="12" y="46" fontSize="11.5" fill="currentColor">POST /api/v1/webhooks/sync</text>
            <text x="12" y="68" fontSize="11.5" fill="currentColor">Status: 200 OK · P95 = 42ms</text>
            <path d="M12 78 H210" stroke="currentColor" strokeWidth="1.4" />
            <text x="12" y="98" fontSize="12" fill="currentColor" fontWeight="700">Rate Limit + HMAC Verified</text>
          </svg>

          {/* 5. 2-Week Agile Sprint Board */}
          <svg className="ad-note-sketch ad-note-sketch--indigo ad-note-sketch--sprint" viewBox="0 0 235 110" fill="none">
            <text x="10" y="22" fontSize="12.5" fill="currentColor" fontWeight="700">2-Week Agile Sprint #04</text>
            <text x="14" y="44" fontSize="11.5" fill="currentColor">Spec -&gt; Build -&gt; QA -&gt; Prod</text>
            <path d="M14 54 H188" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 3" />
            <text x="14" y="76" fontSize="11.5" fill="currentColor">Staging URL Live Every Friday</text>
          </svg>

          {/* 6. CI/CD Pipeline */}
          <svg className="ad-note-sketch ad-note-sketch--cicd" viewBox="0 0 235 110" fill="none">
            <text x="10" y="22" fontSize="12.5" fill="currentColor" fontWeight="700">Docker + CI/CD Flow</text>
            <text x="14" y="46" fontSize="11.5" fill="currentColor">git push -&gt; test suite -&gt; image</text>
            <text x="14" y="68" fontSize="11.5" fill="currentColor">AWS / GCP Blue-Green Deploy</text>
            <path d="M14 78 H194" stroke="currentColor" strokeWidth="1.3" />
            <text x="14" y="96" fontSize="11.5" fill="currentColor" fontWeight="700">Zero-Downtime Rollout</text>
          </svg>

          {/* 7. Payment & CRM Webhook */}
          <svg className="ad-note-sketch ad-note-sketch--cyan ad-note-sketch--webhook" viewBox="0 0 255 125" fill="none">
            <text x="10" y="22" fontSize="12.5" fill="currentColor" fontWeight="700">Payments &amp; CRM Sync</text>
            <text x="12" y="46" fontSize="11.5" fill="currentColor">Stripe / Razorpay -&gt; Ledger</text>
            <text x="12" y="68" fontSize="11.5" fill="currentColor">+ WhatsApp &amp; HubSpot Alert</text>
            <path d="M12 78 H202" stroke="currentColor" strokeWidth="1.4" />
            <text x="12" y="98" fontSize="12" fill="currentColor" fontWeight="700">Automated Billing Active</text>
          </svg>

          {/* 8. SLA & Uptime Targets */}
          <svg className="ad-note-sketch ad-note-sketch--indigo ad-note-sketch--sla" viewBox="0 0 230 110" fill="none">
            <text x="10" y="22" fontSize="12.5" fill="currentColor" fontWeight="700">Production SLAs</text>
            <text x="14" y="46" fontSize="12" fill="currentColor">Uptime Target = 99.95%</text>
            <text x="14" y="68" fontSize="12" fill="currentColor">L3 Response   &lt; 2 Hours</text>
            <ellipse cx="78" cy="92" rx="48" ry="12" stroke="currentColor" strokeWidth="1.3" />
            <text x="42" y="96" fontSize="11.5" fill="currentColor">SOC-2 Ready</text>
          </svg>

          {/* 9. Tech Stack */}
          <svg className="ad-note-sketch ad-note-sketch--stack" viewBox="0 0 240 95" fill="none">
            <text x="10" y="22" fontSize="12" fill="currentColor" fontWeight="700">Core Engineering Stack</text>
            <text x="14" y="46" fontSize="11.5" fill="currentColor">Next.js · TypeScript · FastAPI</text>
            <path d="M12 58 Q95 54 198 60" stroke="currentColor" strokeWidth="1.2" />
            <text x="18" y="80" fontSize="11.5" fill="currentColor">LangChain · Postgres · Docker</text>
          </svg>

          {/* 10. Velocity Tally */}
          <svg className="ad-note-sketch ad-note-sketch--cyan ad-note-sketch--velocity" viewBox="0 0 220 95" fill="none">
            <text x="10" y="22" fontSize="12" fill="currentColor" fontWeight="700">Sprint Milestones</text>
            <path d="M18 34 V56 M26 34 V56 M34 34 V56 M42 34 V56 M12 52 L48 38" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M64 34 V56 M72 34 V56 M80 34 V56 M88 34 V56 M58 52 L94 38" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <text x="108" y="50" fontSize="12.5" fill="currentColor" fontWeight="700">= 100% Shipped</text>
            <text x="18" y="78" fontSize="11" fill="currentColor">Full Git Repo Handover</text>
          </svg>
        </div>

        <main className="ad-container ad-canvas-flow">
          {/* 2. Flowing Services Constellation + Modern Meta Lead Form */}
          <section className="ad-flow-grid" id="services-flow">
            <div className="ad-flow-grid__services ad-reveal">
              <span className="ad-services-kicker">What We Engineer</span>
              <h2 className="ad-services-heading">From AI agents to full-stack SaaS, built cleanly under one roof.</h2>
              <p className="ad-services-sub">
                Tap one or more capabilities below to tag them directly on your callback request:
              </p>

              <div className="ad-filter-pills" role="tablist" aria-label="Filter software development services">
                {SERVICE_FILTERS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeFilter === tab.id}
                    className={`ad-filter-pill${activeFilter === tab.id ? ' is-active' : ''}`}
                    onClick={() => {
                      setActiveFilter(tab.id);
                      setShowAllMobile(false);
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div
                className={`ad-pill-cloud${showAllMobile ? ' is-expanded' : ''}`}
                key={activeFilter}
              >
                {filteredServices.map((item, idx) => {
                  const isMobileExtra = activeFilter === 'all' && idx >= 6;
                  const isPicked = selectedServices.includes(item.label);
                  const isSpanFull = filteredServices.length % 2 === 1 && idx === filteredServices.length - 1;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      aria-pressed={isPicked}
                      onClick={() => toggleServiceInterest(item.label)}
                      className={`ad-service-capsule${isPicked ? ' is-selected' : ''}${isSpanFull ? ' is-span-full' : ''}${isMobileExtra ? ' is-mobile-extra' : ''}`}
                      style={{ '--si': idx }}
                    >
                      <span className="ad-service-capsule__icon">{item.icon}</span>
                      <span className="ad-service-capsule__text">{item.label}</span>
                      <span className="ad-service-capsule__check" aria-hidden="true">
                        {isPicked ? '✓' : '+'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {activeFilter === 'all' && filteredServices.length > 6 && (
                <button
                  type="button"
                  className="ad-services-more-btn"
                  onClick={() => setShowAllMobile((prev) => !prev)}
                  aria-expanded={showAllMobile}
                >
                  {showAllMobile
                    ? 'Show fewer capabilities'
                    : `View all ${filteredServices.length} capabilities (+${filteredServices.length - 6})`}
                </button>
              )}
            </div>

            <div className="ad-flow-grid__form ad-reveal">
              <AdLeadForm
                platform={platform}
                serviceTitle={service.title}
                serviceSlug={service.slug}
                selectedServices={selectedServices}
                onToggleService={toggleServiceInterest}
              />
            </div>
          </section>

          {/* 3. Floating Festive Christmas & New Year Banner */}
          <section className="ad-festive-float ad-reveal" id="holiday-offer" aria-label="Christmas and New Year seasonal offer">
            <div
              className="ad-festive-bg"
              style={{ backgroundImage: `url(${TEMP_MEDIA.holidayBg})` }}
              aria-hidden="true"
            />
            <div className="ad-festive-scrim" aria-hidden="true" />

            <span className="ad-flake ad-flake--1" aria-hidden="true">
              <SnowflakeSvg size={14} />
            </span>
            <span className="ad-flake ad-flake--2" aria-hidden="true">
              <SparkleSvg size={11} />
            </span>
            <span className="ad-flake ad-flake--3" aria-hidden="true">
              <SnowflakeSvg size={13} />
            </span>
            <span className="ad-flake ad-flake--4" aria-hidden="true">
              <SparkleSvg size={12} />
            </span>

            <div className="ad-festive-inner">
              <div>
                <span className="ad-festive-badge">
                  <FestiveTreeIcon size={14} />
                  <span>Christmas &amp; New Year Offer</span>
                </span>
                <h2>Launch Your New Year Product &amp; AI Stack With Seasonal Sprint Offers!</h2>
                <p>
                  Ask about our festive Christmas &amp; New Year discounts on custom websites, SaaS MVPs, and AI
                  workflow automation. Give us a call or message us today.
                </p>
              </div>

              <div className="ad-festive-actions" id="closing-cta">
                <a
                  href={`tel:+${WHATSAPP_NUMBER}`}
                  className="ad-festive-btn ad-festive-btn--call"
                  onClick={() => trackContactClick('phone', `+${WHATSAPP_NUMBER}`)}
                >
                  <PhoneIcon size={15} color="#0B172A" />
                  <span>Give Us a Call</span>
                </a>
                <a
                  href={holidayWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ad-festive-btn ad-festive-btn--wa"
                  onClick={() => trackContactClick('whatsapp', `+${WHATSAPP_NUMBER}`)}
                >
                  <WhatsAppIcon size={16} color="#FFFFFF" />
                  <span>WhatsApp Offer</span>
                </a>
              </div>
            </div>
          </section>

          {/* 4. Open Contact Us (WhatsApp & Call Only) + Pinned Important Notes */}
          <section className="ad-closing-split ad-reveal" id="contact-notes">
            <div className="ad-open-contact">
              <div className="ad-open-contact__seal" aria-hidden="true">
                <PhoneIcon size={24} color="#FFFFFF" />
              </div>

              <div>
                <h2 className="ad-open-contact__kicker">Contact Us</h2>
                <div className="ad-open-contact__title">Talk Directly With Our Engineering Desk</div>
                <p className="ad-open-contact__sub">
                  Have a product idea, website revamp, or AI automation scope? Reach us instantly on WhatsApp or give us
                  a call.
                </p>

                <div className="ad-contact-pills">
                  <a
                    href={`tel:+${WHATSAPP_NUMBER}`}
                    className="ad-contact-pill ad-contact-pill--call"
                    onClick={() => trackContactClick('phone', `+${WHATSAPP_NUMBER}`)}
                  >
                    <PhoneIcon size={14} color="#FFFFFF" />
                    <span>{PHONE_DISPLAY}</span>
                  </a>
                  <a
                    href={contactWaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ad-contact-pill ad-contact-pill--wa"
                    onClick={() => trackContactClick('whatsapp', `+${WHATSAPP_NUMBER}`)}
                  >
                    <WhatsAppIcon size={15} color="#0F766E" />
                    <span>Chat on WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>

            <aside className="ad-pinned-note" aria-label="Important notes">
              <span className="ad-pinned-note__pin" aria-hidden="true"></span>
              <h2 className="ad-pinned-note__head">Important Notes</h2>
              <p className="ad-pinned-note__lead">
                <CheckIcon size={14} color="#4338CA" />
                <span>Scope &amp; custom quotation depend on:</span>
              </p>
              <ul className="ad-pinned-note__list">
                <li>Application complexity &amp; custom AI / API integrations</li>
                <li>Target platforms (Web app, SaaS portal, or Cloud backend)</li>
                <li>Sprint timeline &amp; ongoing DevOps SLA requirements</li>
              </ul>
              <div className="ad-pinned-note__foot">
                Contact us via call, WhatsApp, or the callback form above for your tailored roadmap &amp; quote.
              </div>
            </aside>
          </section>
        </main>
      </div>

      <footer className="ad-footer">
        <div className="ad-container ad-footer__inner">
          <div>
            © {new Date().getFullYear()} Reddington Global Consultancy &bull; Suncity Success Tower, Sector 65, Gurugram
          </div>
          <div className="ad-footer__links">
            <Link href="/privacy-policy">Privacy Policy</Link>
            <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>
            <a
              href={`tel:+${WHATSAPP_NUMBER}`}
              onClick={() => trackContactClick('phone', `+${WHATSAPP_NUMBER}`)}
            >
              {PHONE_DISPLAY}
            </a>
          </div>
        </div>
      </footer>

      <AdStickyBar closingCtaId="closing-cta" />
    </div>
  );
}
