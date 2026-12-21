'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { initAttribution, getAttributionData } from '../../../../../lib/analytics/attribution';
import { trackContactClick, trackEvent, trackMetaEvent, trackMetaCustom } from '../../../../../lib/analytics/events';
import {
  hasDraftContact,
  getOrCreateSessionId,
  setSessionId,
  clearSessionId,
  sendDraftBeacon,
} from '../../../../../lib/draft-client';

const AD_BOOKKEEPING_STORAGE_KEY = 'rg_ad_meta_bookkeeping_lead_id';

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919818224995';
const PHONE_DISPLAY = '+91 98182 24995';
const WORK_TOGETHER_VIDEO = '/assets/LandingPageContent/work-together.mp4';
const FINANCE_PILLARS_IMAGE = '/assets/LandingPageContent/finance.webp';
const FINANCE_PROCESS_GIF = '/assets/LandingPageContent/finance.webp';
const FINANCE_COMPLIANCE_GIF = '/assets/LandingPageContent/finance1.webp';

/* ── Crisp Vector Icons ── */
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

function CheckIcon({ size = 14, color = 'currentColor' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6L9 17l-5-5" />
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

  const standardMetaEvents = new Set([
    'ViewContent',
    'Lead',
    'InitiateCheckout',
    'Purchase',
    'Contact',
    'Schedule',
    'CompleteRegistration',
  ]);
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
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );

    nodes.forEach((n) => observer.observe(n));
    const safety = setTimeout(() => {
      nodes.forEach((n) => n.classList.add('is-visible'));
    }, 900);

    return () => {
      clearTimeout(safety);
      observer.disconnect();
    };
  }, []);
}

/**
 * Shows sticky mobile CTA bar strictly after scrolling past `#callback-form`,
 * and hides it again when `#closing-cta` reaches >= 50% visibility.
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
      setVisible(formOffScreen && !closingCtaHalfVisible && window.scrollY > 400);
    };

    const formObserver = new IntersectionObserver(
      ([entry]) => {
        const rect = entry.boundingClientRect;
        formOffScreen = !entry.isIntersecting && rect.bottom < 0;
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
   Bookkeeping & Accountancy — Clean, Breathable Modern UI
   Animated ambient light canvas, uncluttered typography, generous spacing,
   and loop-playing teamwork visual.
   ═══════════════════════════════════════════════════════════════════════ */

.ad-lp {
  --ad-canvas: #ffffff;
  --ad-tint: #f8fbff;
  --ad-surface: #ffffff;
  --ad-navy: #0f2544;
  --ad-navy-deep: #0b1c36;
  --ad-sky: #0ea5e9;
  --ad-cobalt: #2563eb;
  --ad-cobalt-deep: #1d4ed8;
  --ad-teal: #0f766e;
  --ad-teal-soft: #ecfdf5;
  --ad-ink: #0f172a;
  --ad-ink-secondary: #475569;
  --ad-ink-muted: #64748b;
  --ad-border: #e2e8f0;
  --ad-danger: #dc2626;
  --ad-danger-soft: #fef2f2;

  --ad-font-display: "Manrope", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --ad-font-body: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --ad-ease: cubic-bezier(0.22, 1, 0.36, 1);
  --ad-spring: cubic-bezier(0.34, 1.56, 0.64, 1);

  position: relative;
  min-height: 100vh;
  background: linear-gradient(180deg, #ffffff 0%, #f8fbff 55%, #ffffff 100%);
  color: var(--ad-ink);
  font-family: var(--ad-font-body);
  font-size: 15px;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
}

@media (min-width: 960px) {
  .ad-lp {
    padding-bottom: 0;
  }
}

.ad-lp *,
.ad-lp *::before,
.ad-lp *::after {
  box-sizing: border-box;
}

/* ── Clean Animated Ambient Background Orbs ── */
.ad-ambient-bg {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

.ad-ambient-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.55;
  will-change: transform;
}

.ad-ambient-orb--one {
  top: -120px;
  right: -80px;
  width: 540px;
  height: 540px;
  background: radial-gradient(circle, rgba(14, 165, 233, 0.16) 0%, rgba(37, 99, 235, 0.05) 60%, transparent 100%);
  animation: adOrbOne 18s ease-in-out infinite;
}

.ad-ambient-orb--two {
  bottom: 12%;
  left: -140px;
  width: 480px;
  height: 480px;
  background: radial-gradient(circle, rgba(15, 118, 110, 0.11) 0%, rgba(14, 165, 233, 0.05) 60%, transparent 100%);
  animation: adOrbTwo 22s ease-in-out infinite;
}

.ad-ambient-ring {
  position: absolute;
  border-radius: 50%;
  border: 1.5px solid rgba(14, 165, 233, 0.14);
  pointer-events: none;
}

.ad-ambient-ring--a {
  top: 14%;
  right: 8%;
  width: 260px;
  height: 260px;
  animation: adRingDrift 18s ease-in-out infinite;
}

.ad-ambient-ring--b {
  top: 48%;
  left: 4%;
  width: 190px;
  height: 190px;
  border-color: rgba(37, 99, 235, 0.12);
  animation: adRingDrift 15s ease-in-out -6s infinite reverse;
}

.ad-ambient-grid {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(15, 37, 68, 0.065) 1px, transparent 1px);
  background-size: 30px 30px;
  mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.55) 0%, rgba(0, 0, 0, 0.12) 55%, transparent 100%);
  -webkit-mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.55) 0%, rgba(0, 0, 0, 0.12) 55%, transparent 100%);
  animation: adGridDrift 22s linear infinite;
}

@keyframes adOrbOne {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  50% { transform: translate3d(-55px, 45px, 0) scale(1.1); }
}

@keyframes adOrbTwo {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  50% { transform: translate3d(50px, -45px, 0) scale(1.12); }
}

@keyframes adRingDrift {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); opacity: 0.65; }
  50% { transform: translate3d(18px, -22px, 0) scale(1.08); opacity: 0.95; }
}

@keyframes adGridDrift {
  0% { background-position: 0 0; }
  100% { background-position: 30px 30px; }
}

.ad-container {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding-left: 20px;
  padding-right: 20px;
}

@media (min-width: 768px) {
  .ad-container {
    padding-left: 36px;
    padding-right: 36px;
  }
}

/* ── Minimal Header ── */
.ad-topbar {
  position: sticky;
  top: 0;
  z-index: 40;
  height: 68px;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid rgba(226, 232, 240, 0.8);
}

.ad-topbar__inner {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.ad-brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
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
  line-height: 1.1;
}

.ad-brand__name {
  font-family: var(--ad-font-display);
  font-size: 12.5px;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: var(--ad-navy);
}

.ad-brand__sub {
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--ad-cobalt);
  text-transform: uppercase;
}

.ad-topbar__actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.ad-topbar__chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 14px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 700;
  text-decoration: none;
  transition: transform 180ms var(--ad-spring), box-shadow 180ms ease;
}

.ad-topbar__chip--call {
  background: #ffffff;
  border: 1px solid var(--ad-border);
  color: var(--ad-navy);
}

.ad-topbar__chip--wa {
  background: var(--ad-teal-soft);
  border: 1px solid rgba(15, 118, 110, 0.25);
  color: var(--ad-teal);
}

.ad-topbar__chip:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px -6px rgba(15, 37, 68, 0.14);
}

@media (max-width: 540px) {
  .ad-topbar__chip span.ad-hide-xs {
    display: none;
  }
}

/* ── 1. Breathable Hero Section ── */
.ad-hero-band {
  position: relative;
  padding: 28px 0 48px;
}

@media (min-width: 960px) {
  .ad-hero-band {
    padding: 40px 0 68px;
  }
}

.ad-hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 36px;
  align-items: start;
}

@media (min-width: 960px) {
  .ad-hero-grid {
    grid-template-columns: minmax(0, 1.06fr) minmax(0, 0.94fr);
    gap: 56px;
  }
}

.ad-hero-left {
  display: flex;
  flex-direction: column;
}

@media (max-width: 959px) {
  .ad-hero-left__top {
    order: 4;
    margin-top: 24px;
    margin-bottom: 0;
  }
}

.ad-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 999px;
  background: #eff6ff;
  border: 1px solid #dbeafe;
  color: var(--ad-cobalt-deep);
  font-family: var(--ad-font-display);
  font-size: 11.5px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  margin-bottom: 20px;
}

.ad-eyebrow__dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--ad-sky);
  animation: adPulseDot 2.2s ease-in-out infinite;
}

@keyframes adPulseDot {
  0%, 100% { box-shadow: 0 0 0 0 rgba(14, 165, 233, 0.5); }
  50% { box-shadow: 0 0 0 6px rgba(14, 165, 233, 0); }
}

.ad-hero-title {
  font-family: var(--ad-font-display);
  font-size: clamp(2.1rem, 4.1vw, 3.25rem);
  font-weight: 900;
  line-height: 1.12;
  letter-spacing: -0.028em;
  color: var(--ad-navy);
  margin: 0 0 20px;
}

.ad-hero-title__italic {
  font-style: italic;
  position: relative;
  display: inline-block;
  background: linear-gradient(95deg, #0ea5e9 0%, #2563eb 45%, #0d9488 75%, #0ea5e9 100%);
  background-size: 220% auto;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  padding-right: 4px;
  animation: adTextShimmer 6s linear infinite;
}

@keyframes adTextShimmer {
  0% { background-position: 0% center; }
  100% { background-position: 220% center; }
}

.ad-hero-title__italic::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 2px;
  height: 5px;
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(14, 165, 233, 0.35), rgba(37, 99, 235, 0.25));
  transform: scaleX(0);
  transform-origin: left center;
  animation: adDrawLine 750ms var(--ad-ease) 240ms forwards;
}

@keyframes adDrawLine {
  to { transform: scaleX(1); }
}

.ad-hero-sub {
  font-size: 16.5px;
  line-height: 1.65;
  color: var(--ad-ink-secondary);
  margin: 0 0 28px;
  max-width: 48ch;
}

.ad-hero-checks {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 13px;
}

.ad-hero-check {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14.5px;
  font-weight: 600;
  color: var(--ad-navy);
  transition: transform 200ms var(--ad-ease);
}

.ad-hero-check:hover {
  transform: translateX(4px);
}

.ad-hero-check__badge {
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--ad-teal-soft);
  color: var(--ad-teal);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform 220ms var(--ad-spring), background-color 180ms ease, color 180ms ease;
}

.ad-hero-check:hover .ad-hero-check__badge {
  transform: scale(1.12);
  background: var(--ad-teal);
  color: #ffffff;
}

/* ── Kinetic Modern Lead Form ── */
.ad-form-shell {
  width: 100%;
  max-width: 472px;
  margin: 0 auto;
  padding: 2px;
  border-radius: 22px;
  background: linear-gradient(125deg, rgba(14, 165, 233, 0.45), rgba(37, 99, 235, 0.25), rgba(13, 148, 136, 0.4), rgba(14, 165, 233, 0.45));
  background-size: 260% 260%;
  animation: adBorderFlow 7s ease infinite;
  box-shadow: 0 28px 64px -20px rgba(37, 99, 235, 0.22), 0 8px 20px -8px rgba(15, 37, 68, 0.08);
}

@keyframes adBorderFlow {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

.ad-meta-form-card {
  position: relative;
  overflow: hidden;
  width: 100%;
  background: #ffffff;
  border-radius: 20px;
  padding: 26px 24px 24px;
}

@media (min-width: 640px) {
  .ad-meta-form-card {
    padding: 30px 30px 26px;
  }
}

.ad-form-progress-track {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: #eff6ff;
  overflow: hidden;
}

.ad-form-progress-fill {
  height: 100%;
  border-radius: 0 999px 999px 0;
  background: linear-gradient(90deg, var(--ad-sky), var(--ad-cobalt), var(--ad-teal));
  transition: width 360ms var(--ad-spring);
}

.ad-form-progress-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  font-weight: 700;
  color: var(--ad-sky);
  margin-bottom: 10px;
  letter-spacing: 0.02em;
}

.ad-meta-form__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.ad-meta-form__title {
  font-family: var(--ad-font-display);
  font-size: 21px;
  font-weight: 800;
  color: var(--ad-navy);
  margin: 0 0 4px;
  letter-spacing: -0.015em;
}

.ad-meta-form__sub {
  font-size: 13px;
  color: var(--ad-ink-muted);
  margin: 0;
}

.ad-meta-form__badge {
  flex-shrink: 0;
  padding: 5px 11px;
  border-radius: 999px;
  background: var(--ad-teal-soft);
  color: var(--ad-teal);
  font-size: 11.5px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.ad-meta-form__badge-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--ad-teal);
  animation: adPulseTeal 2s ease-in-out infinite;
}

@keyframes adPulseTeal {
  0%, 100% { box-shadow: 0 0 0 0 rgba(15, 118, 110, 0.55); }
  50% { box-shadow: 0 0 0 6px rgba(15, 118, 110, 0); }
}

.ad-callback-form {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.ad-input-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ad-input-label {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ad-ink-secondary);
}

.ad-label-optional {
  font-weight: 500;
  color: var(--ad-ink-muted);
  font-size: 11.5px;
  margin-left: 5px;
}

.ad-scope-chips {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.ad-scope-chip {
  height: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 9px 10px;
  border-radius: 10px;
  border: 1.5px solid var(--ad-border);
  background: #f8fafc;
  color: var(--ad-ink-secondary);
  font-family: var(--ad-font-display);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  text-align: center;
  transition: transform 180ms var(--ad-spring), border-color 160ms ease, background 180ms ease, color 160ms ease, box-shadow 180ms ease;
}

.ad-scope-chip:hover {
  border-color: var(--ad-cobalt);
  color: var(--ad-cobalt-deep);
  transform: translateY(-1px);
}

.ad-scope-chip.is-active {
  background: linear-gradient(135deg, var(--ad-navy) 0%, var(--ad-cobalt-deep) 100%);
  border-color: var(--ad-cobalt-deep);
  color: #ffffff;
  box-shadow: 0 8px 16px -8px rgba(29, 78, 216, 0.45);
  transform: scale(1.02);
}

.ad-selected-tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding: 10px 12px;
  border-radius: 12px;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  font-size: 12px;
  font-weight: 700;
  color: var(--ad-cobalt-deep);
  animation: adTagPop 240ms var(--ad-spring);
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
  border: 1px solid rgba(37, 99, 235, 0.28);
  color: var(--ad-navy);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease;
}

.ad-selected-tag-chip:hover {
  background: #fef2f2;
  border-color: #fca5a5;
  color: #b91c1c;
}

@keyframes adTagPop {
  from { opacity: 0; transform: translateY(-4px) scale(0.97); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.ad-input-box {
  position: relative;
  display: flex;
  align-items: center;
  transition: transform 180ms var(--ad-ease);
}

.ad-input-box:focus-within {
  transform: translateY(-1px);
}

.ad-input-icon {
  position: absolute;
  left: 14px;
  color: #94a3b8;
  pointer-events: none;
  display: inline-flex;
  transition: color 180ms ease, transform 200ms var(--ad-spring);
}

.ad-input-box:focus-within .ad-input-icon {
  color: var(--ad-sky);
  transform: scale(1.1);
}

.ad-meta-input {
  width: 100%;
  height: 46px;
  padding: 0 14px 0 42px;
  border-radius: 10px;
  border: 1.5px solid #cbd5e1;
  background: #f8fafc;
  color: var(--ad-ink);
  font-family: var(--ad-font-body);
  font-size: 14.5px;
  font-weight: 500;
  transition: border-color 160ms ease, box-shadow 180ms ease, background-color 160ms ease;
}

.ad-meta-input::placeholder {
  color: #94a3b8;
}

.ad-meta-input:focus {
  outline: none;
  background: #ffffff;
  border-color: var(--ad-cobalt);
  box-shadow: 0 0 0 3.5px rgba(14, 165, 233, 0.16);
}

.ad-cta-btn {
  position: relative;
  overflow: hidden;
  width: 100%;
  min-height: 50px;
  margin-top: 4px;
  padding: 13px 20px;
  border: none;
  border-radius: 11px;
  background: linear-gradient(135deg, var(--ad-cobalt-deep) 0%, var(--ad-navy) 100%);
  color: #ffffff;
  font-family: var(--ad-font-display);
  font-size: 14.5px;
  font-weight: 800;
  letter-spacing: 0.02em;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 14px 28px -10px rgba(29, 78, 216, 0.48);
  transition: transform 220ms var(--ad-spring), filter 160ms ease, box-shadow 200ms ease;
}

.ad-cta-btn::after {
  content: "";
  position: absolute;
  top: 0;
  left: -80%;
  width: 45%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.28), transparent);
  transform: skewX(-22deg);
  animation: adBtnSheen 4.4s ease-in-out infinite;
  pointer-events: none;
}

@keyframes adBtnSheen {
  0%, 64% { left: -80%; }
  100% { left: 135%; }
}

.ad-cta-arrow {
  display: inline-block;
  transition: transform 220ms var(--ad-spring);
}

.ad-cta-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  filter: brightness(1.06);
  box-shadow: 0 18px 34px -10px rgba(29, 78, 216, 0.56);
}

.ad-cta-btn:hover:not(:disabled) .ad-cta-arrow {
  transform: translateX(4px);
}

.ad-cta-btn:disabled {
  opacity: 0.7;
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
  margin: 2px 0 0;
  text-align: center;
  font-size: 12px;
  color: var(--ad-ink-muted);
}

.ad-form-alt-wa {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid #f1f5f9;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 13px;
  color: var(--ad-ink-secondary);
}

.ad-form-alt-wa a {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
  font-weight: 700;
  color: var(--ad-teal);
  text-decoration: none;
}

.ad-form-alt-wa a:hover {
  text-decoration: underline;
}

.ad-form-alert {
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--ad-danger-soft);
  color: var(--ad-danger);
  font-size: 12.5px;
}

.ad-callback-success {
  text-align: center;
  padding: 18px 8px;
}

.ad-callback-success__stamp {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 15px;
  border: 1.5px solid var(--ad-teal);
  border-radius: 999px;
  color: var(--ad-teal);
  font-family: var(--ad-font-display);
  font-size: 12px;
  font-weight: 800;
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
  font-size: 14px;
  color: var(--ad-ink-secondary);
  margin: 0 0 16px;
}

.ad-direct-actions {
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
  font-weight: 700;
  text-decoration: none;
}

.ad-direct-btn--wa {
  background: var(--ad-teal-soft);
  border: 1px solid rgba(15, 118, 110, 0.3);
  color: var(--ad-teal);
}

.ad-direct-btn--call {
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  color: var(--ad-cobalt-deep);
}

/* ── Main Sections Flow (Generous Spacing) ── */
.ad-sections-wrap {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 64px;
  padding-bottom: 72px;
}

@media (min-width: 960px) {
  .ad-sections-wrap {
    gap: 88px;
    padding-bottom: 92px;
  }
}

/* ── 2. Work Together Showcase + Spacious Services ── */
/* ── 2. Full-Width 3-Column Capabilities Showcase ── */
.ad-caps-head {
  text-align: center;
  max-width: 660px;
  margin: 0 auto 32px;
}

.ad-work-media {
  position: relative;
  width: 100%;
  max-width: 440px;
  margin-bottom: 24px;
  border-radius: 20px;
  overflow: hidden;
  background: #f1f5f9;
  border: 1px solid rgba(14, 165, 233, 0.22);
  box-shadow: 0 20px 44px -18px rgba(14, 165, 233, 0.24), 0 8px 18px -10px rgba(15, 37, 68, 0.1);
  transition: transform 350ms var(--ad-spring), box-shadow 350ms ease;
}

.ad-work-media:hover {
  transform: translateY(-3px);
  box-shadow: 0 26px 52px -18px rgba(37, 99, 235, 0.28);
}

.ad-work-gif {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 2.15 / 1;
  object-fit: cover;
  object-position: center 50%;
}

.ad-pillars-banner {
  max-width: 960px;
  margin: 0 auto 24px;
  padding: 0;
  background: transparent;
  border: none;
  box-shadow: none;
}

.ad-pillars-banner img {
  display: block;
  width: 100%;
  height: auto;
  object-fit: contain;
  mix-blend-mode: multiply;
}

.ad-trust-media {
  max-width: 820px;
  width: 100%;
  margin: 0 auto;
  background: transparent;
  border: none;
  box-shadow: none;
}

.ad-trust-media img {
  display: block;
  width: 100%;
  max-height: 240px;
  object-fit: contain;
  border-radius: 16px;
  margin-top: -20px;
  margin-bottom: 16px;
}

.ad-closer-media {
  width: 100%;
  max-width: 360px;
  border-radius: 16px;
  overflow: hidden;
  background: transparent;
  border: none;
  box-shadow: none;
  flex-shrink: 0;
}

.ad-closer-media img {
  display: block;
  width: 100%;
  height: auto;
  object-fit: contain;
}

.ad-sec-kicker {
  display: block;
  font-family: var(--ad-font-display);
  font-size: 11.5px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ad-sky);
  margin-bottom: 8px;
}

.ad-sec-title {
  font-family: var(--ad-font-display);
  font-size: clamp(1.5rem, 2.8vw, 2.15rem);
  font-weight: 900;
  line-height: 1.18;
  letter-spacing: -0.02em;
  color: var(--ad-navy);
  margin: 0 0 12px;
}

.ad-sec-desc {
  margin: 0;
  font-size: 15px;
  color: var(--ad-ink-secondary);
}

.ad-pillars-stack {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 18px;
}

@media (min-width: 900px) {
  .ad-pillars-stack {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24px;
  }
}

.ad-pillar-card {
  position: relative;
  overflow: hidden;
  width: 100%;
  height: 100%;
  text-align: left;
  padding: 24px 22px;
  border-radius: 18px;
  background: #ffffff;
  border: 1.5px solid var(--ad-border);
  box-shadow: 0 10px 26px -16px rgba(15, 37, 68, 0.12);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
  cursor: pointer;
  font-family: inherit;
  transition: border-color 180ms ease, box-shadow 200ms ease, transform 220ms var(--ad-spring), background-color 180ms ease;
}

.ad-pillar-card::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  background: linear-gradient(180deg, var(--ad-sky), var(--ad-cobalt-deep));
  transform: scaleY(0);
  transform-origin: center;
  transition: transform 240ms var(--ad-spring);
}

.ad-pillar-card:hover::before,
.ad-pillar-card.is-selected::before {
  transform: scaleY(1);
}

.ad-pillar-card:hover {
  border-color: #93c5fd;
  transform: translateY(-2px);
  box-shadow: 0 14px 28px -16px rgba(37, 99, 235, 0.22);
}

.ad-pillar-card:hover .ad-pillar-card__icon {
  transform: scale(1.08) rotate(-5deg);
}

.ad-pillar-card.is-selected {
  background: #f8fbff;
  border-color: var(--ad-cobalt);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
}

.ad-pillar-card__icon {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: #eff6ff;
  color: var(--ad-cobalt-deep);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform 240ms var(--ad-spring), background-color 180ms ease, color 180ms ease;
}

.ad-pillar-card.is-selected .ad-pillar-card__icon {
  background: var(--ad-cobalt-deep);
  color: #ffffff;
}

.ad-pillar-card__body {
  min-width: 0;
  flex: 1;
}

.ad-pillar-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 4px;
}

.ad-pillar-card__title {
  font-family: var(--ad-font-display);
  font-size: 15.5px;
  font-weight: 800;
  color: var(--ad-navy);
}

.ad-pillar-card__status {
  flex-shrink: 0;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--ad-ink-muted);
}

.ad-pillar-card.is-selected .ad-pillar-card__status {
  color: var(--ad-cobalt-deep);
}

.ad-pillar-card__text {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.5;
  color: var(--ad-ink-secondary);
}

/* ── 3. Process Steps + Clean Client Proof Strip ── */
.ad-trust-band {
  padding: 36px 28px;
  border-radius: 22px;
  background: #ffffff;
  border: 1px solid var(--ad-border);
  box-shadow: 0 14px 36px -22px rgba(15, 37, 68, 0.12);
  display: flex;
  flex-direction: column;
  gap: 32px;
}

@media (min-width: 768px) {
  .ad-trust-band {
    padding: 40px 44px;
  }
}

.ad-steps-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 20px;
  padding-bottom: 28px;
  border-bottom: 1px solid #f1f5f9;
}

@media (min-width: 768px) {
  .ad-steps-row {
    position: relative;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 32px;
  }
}

.ad-step-item {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.ad-step-item__num {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #eff6ff, #dbeafe);
  color: var(--ad-cobalt-deep);
  font-family: var(--ad-font-display);
  font-size: 13px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  animation: adStepPulse 3.6s ease-in-out infinite;
  animation-delay: calc(var(--step-i, 0) * 600ms);
}

@keyframes adStepPulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(37, 99, 235, 0.28); }
  50% { box-shadow: 0 0 0 7px rgba(37, 99, 235, 0); }
}

.ad-step-item strong {
  display: block;
  font-family: var(--ad-font-display);
  font-size: 14.5px;
  font-weight: 800;
  color: var(--ad-navy);
  margin-bottom: 2px;
}

.ad-step-item p {
  margin: 0;
  font-size: 13px;
  color: var(--ad-ink-secondary);
}

.ad-logos-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.ad-logos-label {
  font-family: var(--ad-font-display);
  font-size: 11.5px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ad-ink-muted);
}

.ad-nasscom-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 700;
  color: var(--ad-navy);
}

.ad-nasscom-pill img {
  height: 22px;
  width: auto;
}

.ad-logos-flex {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 20px 32px;
}

.ad-logos-flex img {
  height: 28px;
  max-width: 120px;
  width: auto;
  object-fit: contain;
  mix-blend-mode: multiply;
  filter: grayscale(100%) contrast(1.06);
  opacity: 0.78;
  transition: filter 200ms ease, opacity 200ms ease;
}

.ad-logos-flex img:hover {
  filter: none;
  opacity: 1;
}

.ad-logos-flex img[alt="Credilio"] {
  height: 34px;
  max-width: 145px;
}

.ad-logos-flex img[alt="Clarity"] {
  height: 32px;
  max-width: 140px;
}

.ad-logos-flex img[alt="PolicyX"] {
  height: 52px;
  max-width: 170px;
}

.ad-logos-flex img[alt="Zoftware"] {
  height: 58px;
  max-width: 180px;
}

/* ── 4. Calm Dark Navy Closer Card ── */
.ad-closer-card {
  position: relative;
  overflow: hidden;
  border-radius: 24px;
  padding: 32px 22px;
  background: linear-gradient(135deg, #0f2544 0%, #163a66 100%);
  color: #ffffff;
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
  box-shadow: 0 24px 54px -20px rgba(15, 37, 68, 0.35);
}

.ad-closer-card::before {
  content: "";
  position: absolute;
  top: -60%;
  right: -20%;
  width: 420px;
  height: 420px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(14, 165, 233, 0.24) 0%, transparent 70%);
  pointer-events: none;
  animation: adOrbOne 12s ease-in-out infinite;
}

.ad-closer-card > * {
  position: relative;
  z-index: 1;
}

@media (min-width: 840px) {
  .ad-closer-card {
    grid-template-columns: 1.15fr 0.85fr;
    align-items: center;
    gap: 36px;
    padding: 44px 48px;
  }
}

.ad-closer-right {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  width: 100%;
}

@media (min-width: 840px) {
  .ad-closer-right {
    align-items: flex-end;
  }
}

.ad-closer-kicker {
  display: inline-block;
  font-family: var(--ad-font-display);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #7dd3fc;
  margin-bottom: 8px;
}

.ad-closer-card h2 {
  font-family: var(--ad-font-display);
  font-size: clamp(1.35rem, 2.6vw, 1.85rem);
  font-weight: 900;
  margin: 0 0 8px;
  color: #ffffff;
}

.ad-closer-card p {
  margin: 0;
  max-width: 52ch;
  font-size: 14.5px;
  color: rgba(255, 255, 255, 0.86);
}

.ad-closer-actions {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  max-width: 360px;
}

.ad-closer-btn {
  flex: 1 1 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 12px 14px;
  border-radius: 12px;
  font-family: var(--ad-font-display);
  font-size: 13px;
  font-weight: 800;
  white-space: nowrap;
  text-decoration: none;
  transition: transform 180ms var(--ad-spring);
}

.ad-closer-btn:hover {
  transform: translateY(-2px);
}

.ad-closer-btn--primary {
  background: #ffffff;
  color: var(--ad-navy);
}

.ad-closer-btn--wa {
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.25);
  color: #ffffff;
}

/* ── 5. Centered Spacious FAQ ── */
.ad-faq-sec {
  max-width: 820px;
  width: 100%;
  margin: 0 auto;
}

.ad-faq-head {
  text-align: center;
  margin-bottom: 24px;
}

.ad-faq-grid {
  display: grid;
  gap: 12px;
}

.ad-faq-card {
  background: #ffffff;
  border: 1px solid var(--ad-border);
  border-radius: 14px;
  overflow: hidden;
}

.ad-faq-btn {
  width: 100%;
  padding: 18px 22px;
  background: transparent;
  border: none;
  text-align: left;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  font-family: var(--ad-font-display);
  font-size: 14.5px;
  font-weight: 800;
  color: var(--ad-navy);
  cursor: pointer;
}

.ad-faq-plus {
  flex-shrink: 0;
  font-size: 18px;
  color: var(--ad-cobalt);
}

.ad-faq-ans {
  padding: 0 22px 18px;
  font-size: 14px;
  line-height: 1.6;
  color: var(--ad-ink-secondary);
  animation: adTagPop 240ms var(--ad-ease);
}

/* ── Clean Footer ── */
.ad-footer {
  padding: 24px 0 32px;
  border-top: 1px solid var(--ad-border);
  font-size: 12.5px;
  color: var(--ad-ink-muted);
}

.ad-footer__inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10px;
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
  gap: 16px;
}

.ad-footer__links a {
  color: var(--ad-ink-secondary);
  text-decoration: none;
}

.ad-footer__links a:hover {
  text-decoration: underline;
}

/* ── Sticky Mobile Bottom Bar ── */
.ad-sticky-bar {
  position: fixed;
  left: 14px;
  right: 14px;
  bottom: 12px;
  z-index: 45;
  padding: 8px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid var(--ad-border);
  box-shadow: 0 12px 30px rgba(15, 37, 68, 0.18);
  display: flex;
  align-items: center;
  gap: 8px;
  transform: translateY(130%);
  opacity: 0;
  pointer-events: none;
  transition: transform 280ms var(--ad-spring), opacity 200ms ease;
}

.ad-sticky-bar.is-visible {
  transform: translateY(0);
  opacity: 1;
  pointer-events: auto;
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
  background: var(--ad-teal-soft);
  border: 1px solid rgba(15, 118, 110, 0.25);
  color: var(--ad-teal);
}

.ad-sticky-bar__icon-btn--call {
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  color: var(--ad-cobalt-deep);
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

/* ── Reveal Animations ── */
@keyframes adFadeUp {
  from { opacity: 0.01; transform: translateY(14px); }
  to { opacity: 1; transform: translateY(0); }
}

.ad-stagger {
  animation: adFadeUp 480ms var(--ad-ease) backwards;
  animation-delay: calc(var(--stagger, 0) * 70ms);
}

.ad-reveal {
  opacity: 0.08;
  transform: translateY(28px) scale(0.985);
  transition: opacity 600ms var(--ad-ease), transform 650ms var(--ad-ease);
}

.ad-reveal.is-visible {
  opacity: 1;
  transform: translateY(0) scale(1);
}

@media (prefers-reduced-motion: reduce) {
  .ad-stagger,
  .ad-reveal,
  .ad-ambient-orb,
  .ad-ambient-ring,
  .ad-ambient-grid,
  .ad-eyebrow__dot,
  .ad-hero-title__italic,
  .ad-hero-title__italic::after,
  .ad-form-shell,
  .ad-meta-form__badge-dot,
  .ad-cta-btn::after,
  .ad-step-item__num,
  .ad-closer-card::before {
    animation: none !important;
    transition: none !important;
    transform: none !important;
    opacity: 1 !important;
  }
}
`;

const SERVICE_PILLARS = [
  {
    tag: 'Daily Books & Reconciliations',
    title: 'Daily Bookkeeping & Reconciliations',
    desc: 'Structured ledger entries, vendor bills, customer invoicing, and daily bank feed matching with zero backlog.',
    icon: (
      <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    ),
  },
  {
    tag: 'GST, ITC & TDS Compliance',
    title: 'GST, ITC & TDS Compliance',
    desc: 'Accurate GSTR-1, 3B & 9 filings, GSTR-2B input credit matching, e-invoicing, and quarterly 24Q / 26Q TDS returns.',
    icon: (
      <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
  {
    tag: 'Monthly MIS & Audit Cleanup',
    title: 'Monthly MIS & Audit Readiness',
    desc: 'Executive P&L, balance sheet, cash-flow tracking delivered on time — plus clean backlog catch-up and audit schedules.',
    icon: (
      <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 20h18M7 16v-4M12 16V8M17 16V4" />
      </svg>
    ),
  },
];

const LEAD_SCOPE_OPTIONS = [
  'Monthly Bookkeeping',
  'GST & TDS Filing',
  'Backlog Cleanup',
  'Audit & Monthly MIS',
];

const AD_FAQS = [
  {
    q: 'Which accounting software do you work with?',
    a: 'Tally Prime, Zoho Books, QuickBooks, Xero, Busy, and Excel/ERP exports — with zero workflow disruption.',
  },
  {
    q: 'Can you clear pending backlog before GST or audit deadlines?',
    a: 'Yes. We reconcile historical bank feeds, match GSTR-2B input credits, and close pending months so your filings stay clean.',
  },
  {
    q: 'How fast do we start & how is data protected?',
    a: 'A senior specialist calls within 24 hours to scope your transaction volume under a strict Mutual NDA and role-based access.',
  },
];

function AdLeadForm({
  platform = 'meta',
  serviceTitle = 'Bookkeeping & Accountancy',
  serviceSlug = 'bookkeeping-accountancy',
  selectedServices = [],
  onToggleService,
}) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    needScope: 'Monthly Bookkeeping',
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
    leadIdRef.current = getOrCreateSessionId(AD_BOOKKEEPING_STORAGE_KEY, 'lead');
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
    leadId: leadIdRef.current || getOrCreateSessionId(AD_BOOKKEEPING_STORAGE_KEY, 'lead'),
    name: (dataToSave.name || '').trim(),
    phone: (dataToSave.phone || '').trim(),
    email: (dataToSave.email || '').trim(),
    service: serviceTitle,
    selectedPackage: 'Callback Request',
    packageId: `ad-${platform}-callback`,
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

  const persistLead = async (dataToSave, pickedServices = selectedServices, { isFinalSubmit = false, beacon = false } = {}) => {
    if (!isFinalSubmit && !hasDraftContact(dataToSave.phone, dataToSave.email)) {
      return { ok: false };
    }

    const snapshot = getDraftSnapshot(dataToSave, pickedServices);
    if (!isFinalSubmit && snapshot === lastSavedSnapshotRef.current) {
      return { ok: true, leadId: leadIdRef.current };
    }

    if (!leadIdRef.current) {
      leadIdRef.current = getOrCreateSessionId(AD_BOOKKEEPING_STORAGE_KEY, 'lead');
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
        setSessionId(AD_BOOKKEEPING_STORAGE_KEY, json.leadId);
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
    if (cleanPhone && phoneDigits.length < 7) return { status: true, error: 'Please enter a valid 7+ digit phone/WhatsApp number.' };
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
          error: result.error || 'Unable to submit right now. Please tap WhatsApp below.',
        });
        return;
      }

      clearSessionId(AD_BOOKKEEPING_STORAGE_KEY);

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
    `Hi Reddington Global, please call me back regarding ${serviceTitle} services.`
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
    <div className="ad-form-shell">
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
            <CheckIcon size={13} color="#0F766E" />
            Callback Booked
          </span>
          <h3>We&apos;ll Call You Back Soon!</h3>
          <p>
            Thanks, <strong>{formData.name || 'there'}</strong>. Our {serviceTitle} specialist will contact you at{' '}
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
              <PhoneIcon size={14} color="#1D4ED8" />
              <span>Give Us a Call</span>
            </a>
          </div>
        </div>
      ) : (
        <>
          <div className="ad-meta-form__head">
            <div>
              <h2 className="ad-meta-form__title">Request Your Free Callback</h2>
              <p className="ad-meta-form__sub">Takes 15 seconds — specialist callback within 24h.</p>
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
              <span className="ad-input-label">Primary Need</span>
              <div className="ad-scope-chips" role="radiogroup" aria-label="Primary accounting requirement">
                {LEAD_SCOPE_OPTIONS.map((opt) => {
                  const active = formData.needScope === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className={`ad-scope-chip${active ? ' is-active' : ''}`}
                      onClick={() => setFormData((prev) => ({ ...prev, needScope: opt }))}
                    >
                      {active ? `✓ ${opt}` : opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedServices.length > 0 && (
              <div className="ad-selected-tags" aria-label="Selected services" aria-live="polite">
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
                Phone / WhatsApp Number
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
                Work Email
                <span className="ad-label-optional">(Optional)</span>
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
                <>
                  <span>Get Free Callback</span>
                  <span className="ad-cta-arrow" aria-hidden="true">&rarr;</span>
                </>
              )}
            </button>

            <p className="ad-callback-promise">
              Scoped to your monthly volume &bull; 100% Mutual NDA &bull; Zero upfront fee
            </p>
          </form>

          <div className="ad-form-alt-wa">
            <span>Prefer instant chat?</span>
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackContactClick('whatsapp', `+${WHATSAPP_NUMBER}`)}
            >
              <WhatsAppIcon size={15} color="#0F766E" />
              <span>Chat on WhatsApp &rarr;</span>
            </a>
          </div>
        </>
      )}
    </section>
    </div>
  );
}

function AdStickyBar({ closingCtaId = 'closing-cta' }) {
  const visible = useStickyCtaVisibility('callback-form', closingCtaId);

  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Hi Reddington Global, I would like a free bookkeeping & GST assessment.'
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
        <PhoneIcon size={14} color="#1D4ED8" />
        <span>Call</span>
      </a>

      <a href="#callback-form" onClick={scrollToForm} className="ad-sticky-bar__cta">
        Request Callback
      </a>
    </div>
  );
}

export default function BookkeepingMetaClientV2({ service }) {
  const platform = 'meta';
  const [selectedServices, setSelectedServices] = useState([]);
  const [openFaq, setOpenFaq] = useState(-1);

  const scrollDepthFiredRef = useRef({ 50: false, 90: false });

  useScrollReveal();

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
        content_category: service.categoryName || service.title,
        content_ids: [service.slug],
        content_type: 'service',
      });
    }
  }, [service]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;
      const pct = Math.round((window.scrollY / docHeight) * 100);
      [50, 90].forEach((milestone) => {
        if (pct >= milestone && !scrollDepthFiredRef.current[milestone]) {
          scrollDepthFiredRef.current[milestone] = true;
          trackAdPlatformEvent(platform, 'LandingScrollDepth', {
            content_name: service?.title || 'Bookkeeping & Accountancy',
            content_category: service?.slug || 'bookkeeping-accountancy',
            percent_scrolled: milestone,
          });
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [service]);

  const toggleServiceInterest = (tag) => {
    setSelectedServices((prev) => {
      const exists = prev.includes(tag);
      const next = exists ? prev.filter((item) => item !== tag) : [...prev, tag];
      if (!exists) {
        trackAdPlatformEvent(platform, 'ServiceInterestSelected', {
          service_label: tag,
          content_category: service?.slug || 'bookkeeping-accountancy',
        });
      }
      return next;
    });
  };

  const scrollToForm = (e) => {
    e.preventDefault();
    trackAdPlatformEvent(platform, 'LandingCTAClick', {
      content_name: service?.title || 'Bookkeeping & Accountancy',
      content_category: service?.slug || 'bookkeeping-accountancy',
    });
    const formEl = document.getElementById('callback-form');
    if (!formEl) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    formEl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => document.getElementById('ad-name')?.focus({ preventScroll: true }), 350);
  };

  const backlogWaHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Hi Reddington Global, I would like a free bookkeeping & GST backlog assessment.'
  )}`;

  const contactWaHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Hi Reddington Global, I have an enquiry about your Bookkeeping & Accountancy services.'
  )}`;

  return (
    <div className="ad-lp" data-platform={platform}>
      <style dangerouslySetInnerHTML={{ __html: AD_LANDING_STYLES }} />

      {/* Clean Animated Ambient Background */}
      <div className="ad-ambient-bg" aria-hidden="true">
        <div className="ad-ambient-grid" />
        <div className="ad-ambient-orb ad-ambient-orb--one" />
        <div className="ad-ambient-orb ad-ambient-orb--two" />
        <div className="ad-ambient-ring ad-ambient-ring--a" />
        <div className="ad-ambient-ring ad-ambient-ring--b" />
      </div>

      {/* ── Minimal Header ── */}
      <header className="ad-topbar">
        <div className="ad-container ad-topbar__inner">
          <div className="ad-brand" aria-label="Reddington Global">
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
          </div>

          <div className="ad-topbar__actions">
            <a
              href={`tel:+${WHATSAPP_NUMBER}`}
              className="ad-topbar__chip ad-topbar__chip--call"
              onClick={() => trackContactClick('phone', `+${WHATSAPP_NUMBER}`)}
            >
              <PhoneIcon size={13} color="#1D4ED8" />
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
          </div>
        </div>
      </header>

      {/* ── 1. Clean Hero Section ── */}
      <section className="ad-hero-band" id="top-hero">
        <div className="ad-container ad-hero-grid">
          <div className="ad-hero-left">
            <div className="ad-work-media ad-hero-left__top ad-stagger" style={{ '--stagger': 0 }}>
              <video
                src={WORK_TOGETHER_VIDEO}
                autoPlay
                loop
                muted
                playsInline
                disablePictureInPicture
                preload="auto"
                className="ad-work-gif"
                aria-label="Dedicated finance team working together seamlessly on your books and compliance"
              />
            </div>

            <div>
              <div className="ad-eyebrow ad-stagger" style={{ '--stagger': 1 }}>
                <span className="ad-eyebrow__dot" aria-hidden="true"></span>
                Chartered Bookkeeping &amp; Tax Desk
              </div>

              <h1 className="ad-hero-title ad-stagger" style={{ '--stagger': 1 }}>
                You run the Business.
                <br />
                We handle the <span className="ad-hero-title__italic">Compliance.</span>
              </h1>

              <p className="ad-hero-sub ad-stagger" style={{ '--stagger': 2 }}>
                CA-supervised specialists manage your daily ledgers, GSTR-2B input credit matching, and monthly
                financials — inside Tally Prime, Zoho Books, QuickBooks, or Xero.
              </p>

              <ul className="ad-hero-checks ad-stagger" style={{ '--stagger': 3 }}>
                <li className="ad-hero-check">
                  <span className="ad-hero-check__badge"><CheckIcon size={13} /></span>
                  <span>Monthly P&amp;L &amp; Balance Sheet delivered by the 5th</span>
                </li>
                <li className="ad-hero-check">
                  <span className="ad-hero-check__badge"><CheckIcon size={13} /></span>
                  <span>Zero missed GST, TDS or statutory filing deadlines</span>
                </li>
                <li className="ad-hero-check">
                  <span className="ad-hero-check__badge"><CheckIcon size={13} /></span>
                  <span>Protected under Strict Mutual NDA &amp; CA review</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="ad-stagger" style={{ '--stagger': 2 }}>
            <AdLeadForm
              platform={platform}
              serviceTitle={service.title}
              serviceSlug={service.slug}
              selectedServices={selectedServices}
              onToggleService={toggleServiceInterest}
            />
          </div>
        </div>
      </section>

      <main className="ad-container ad-sections-wrap">
        {/* ── 2. Full-Width 3-Column Capabilities Row ── */}
        <section className="ad-reveal" id="work-together">
          <div className="ad-caps-head">
            <span className="ad-sec-kicker">How We Work Together</span>
            <h2 className="ad-sec-title">Your extended finance desk, aligned every day.</h2>
            <p className="ad-sec-desc">
              Tap any card below to tag it directly on your callback request above:
            </p>
          </div>
          <div className="ad-trust-media">
            <img
              src={FINANCE_PROCESS_GIF}
              alt="Live bookkeeping workflow and 48-hour onboarding process"
              loading="lazy"
            />
          </div>
          <div className="ad-pillars-stack">
            {SERVICE_PILLARS.map((item) => {
              const isPicked = selectedServices.includes(item.tag);
              return (
                <button
                  key={item.tag}
                  type="button"
                  aria-pressed={isPicked}
                  onClick={() => toggleServiceInterest(item.tag)}
                  className={`ad-pillar-card${isPicked ? ' is-selected' : ''}`}
                >
                  <span className="ad-pillar-card__top" style={{ width: '100%' }}>
                    <span className="ad-pillar-card__icon">{item.icon}</span>
                    <span className="ad-pillar-card__status">
                      {isPicked ? '✓ Selected' : '+ Select'}
                    </span>
                  </span>
                  <span className="ad-pillar-card__body" style={{ width: '100%' }}>
                    <span className="ad-pillar-card__title" style={{ display: 'block', marginBottom: '6px' }}>{item.title}</span>
                    <span className="ad-pillar-card__text" style={{ display: 'block' }}>{item.desc}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ── 3. Process Steps + Trusted Client Proof ── */}
        <section className="ad-trust-band ad-reveal" aria-label="Onboarding steps and enterprise clients">
          <div className="ad-steps-row">
            <div className="ad-step-item">
              <span className="ad-step-item__num" style={{ '--step-i': 0 }}>1</span>
              <div>
                <strong>Share Monthly Volume</strong>
                <p>Submit the quick callback form with your core need.</p>
              </div>
            </div>
            <div className="ad-step-item">
              <span className="ad-step-item__num" style={{ '--step-i': 1 }}>2</span>
              <div>
                <strong>15-Min CA Scope Call</strong>
                <p>We review your software setup and pending filings within 24h.</p>
              </div>
            </div>
            <div className="ad-step-item">
              <span className="ad-step-item__num" style={{ '--step-i': 2 }}>3</span>
              <div>
                <strong>Books Live in 48 Hours</strong>
                <p>Your dedicated desk begins daily reconciliation immediately.</p>
              </div>
            </div>
          </div>

          <div>
            <div className="ad-logos-head">
              <span className="ad-logos-label">Trusted by finance &amp; operations teams across India, US &amp; UK</span>
              <span className="ad-nasscom-pill">
                <span>Certified by</span>
                <img src="/assets/img/nasscom.png" alt="NASSCOM" />
              </span>
            </div>

            <div className="ad-logos-flex">
              <img src="/assets/img/client-finqy.png" alt="FinQy" />
              <img src="/assets/img/client-credilio.svg" alt="Credilio" />
              <img src="/assets/img/client-clarit.webp" alt="Clarity" />
              <img src="/assets/img/client-policyx.jpg" alt="PolicyX" />
              <img src="/assets/img/client-zoftware.png" alt="Zoftware" />
            </div>
          </div>
        </section>

        {/* ── 4. Calm Dark Navy Closer ── */}
        <section className="ad-closer-card ad-reveal" id="backlog-check" aria-label="Free bookkeeping backlog review">
          <div className="ad-closer-copy">
            <span className="ad-closer-kicker">Free Compliance Check</span>
            <h2>Pending Months or Unmatched GSTR-2B Credits?</h2>
            <p>
              Get a tailored team scoped to your transaction volume — clean catch-up with zero upfront commitment.
            </p>
          </div>

          <div className="ad-closer-right">
            <div className="ad-closer-media">
              <img
                src={FINANCE_COMPLIANCE_GIF}
                alt="GSTR-2B reconciliation and bookkeeping backlog cleanup preview"
                loading="lazy"
              />
            </div>

            <div className="ad-closer-actions" id="closing-cta">
              <a
                href="#callback-form"
                className="ad-closer-btn ad-closer-btn--primary"
                onClick={scrollToForm}
              >
                <span>Request Free Scope &uarr;</span>
              </a>
              <a
                href={backlogWaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="ad-closer-btn ad-closer-btn--wa"
                onClick={() => trackContactClick('whatsapp', `+${WHATSAPP_NUMBER}`)}
              >
                <WhatsAppIcon size={16} color="#FFFFFF" />
                <span>WhatsApp Desk</span>
              </a>
            </div>
          </div>
        </section>

        {/* ── 5. Spacious Quick Answers ── */}
        <section className="ad-faq-sec ad-reveal" id="faq-section" aria-label="Frequently asked questions">
          <div className="ad-faq-head">
            <span className="ad-sec-kicker">Quick Answers</span>
            <h2 className="ad-sec-title">Before You Book Your Callback</h2>
          </div>

          <div className="ad-faq-grid">
            {AD_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="ad-faq-card">
                  <button
                    type="button"
                    className="ad-faq-btn"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    <span className="ad-faq-plus" aria-hidden="true">{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && <div className="ad-faq-ans">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </section>
      </main>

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
