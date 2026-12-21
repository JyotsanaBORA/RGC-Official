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

const AD_SAAS_STORAGE_KEY = 'rg_ad_meta_saas_lead_id';

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919818224995';
const PHONE_DISPLAY = '+91 98182 24995';

const SAAS_HERO_GIF = '/assets/LandingPageContent/saas-engineering.webp';
const SAAS_PILLARS_GIF = '/assets/LandingPageContent/saas-pillars.webp';
const SAAS_SPRINT_GIF = '/assets/LandingPageContent/saas-sprint.webp';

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
   Software Development & SaaS — Clean, Breathable Modern UI
   Animated ambient light canvas, uncluttered typography, generous spacing,
   and bespoke SaaS engineering motion GIFs.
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
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
}

.ad-ambient-grid {
  position: absolute;
  inset: -40px;
  background-image:
    linear-gradient(to right, rgba(37, 99, 235, 0.04) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(37, 99, 235, 0.04) 1px, transparent 1px);
  background-size: 56px 56px;
  mask-image: radial-gradient(ellipse 85% 70% at 50% 25%, #000 35%, transparent 100%);
  -webkit-mask-image: radial-gradient(ellipse 85% 70% at 50% 25%, #000 35%, transparent 100%);
  animation: adGridDrift 28s linear infinite;
}

@keyframes adGridDrift {
  0% { transform: translate3d(0, 0, 0); }
  100% { transform: translate3d(56px, 56px, 0); }
}

.ad-ambient-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.45;
  will-change: transform;
}

.ad-ambient-orb--one {
  top: -120px;
  right: -120px;
  width: 560px;
  height: 560px;
  background: radial-gradient(circle, rgba(14, 165, 233, 0.34) 0%, rgba(14, 165, 233, 0) 70%);
  animation: adOrbOne 18s ease-in-out infinite alternate;
}

.ad-ambient-orb--two {
  bottom: 10%;
  left: -140px;
  width: 500px;
  height: 500px;
  background: radial-gradient(circle, rgba(37, 99, 235, 0.24) 0%, rgba(37, 99, 235, 0) 70%);
  animation: adOrbTwo 22s ease-in-out infinite alternate;
}

.ad-ambient-ring {
  position: absolute;
  border-radius: 50%;
  border: 1px solid rgba(14, 165, 233, 0.14);
  pointer-events: none;
}

.ad-ambient-ring--a {
  top: 18%;
  right: 8%;
  width: 320px;
  height: 320px;
  animation: adRingSpin 40s linear infinite;
}

.ad-ambient-ring--b {
  top: 52%;
  left: 6%;
  width: 240px;
  height: 240px;
  border-color: rgba(37, 99, 235, 0.1);
  animation: adRingSpin 32s linear infinite reverse;
}

@keyframes adOrbOne {
  0% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(-70px, 50px) scale(1.1); }
  100% { transform: translate(35px, 95px) scale(0.95); }
}

@keyframes adOrbTwo {
  0% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(80px, -60px) scale(1.12); }
  100% { transform: translate(-30px, -90px) scale(0.96); }
}

@keyframes adRingSpin {
  from { transform: rotate(0deg) scale(1); }
  50% { transform: rotate(180deg) scale(1.06); }
  to { transform: rotate(360deg) scale(1); }
}

.ad-lp > header,
.ad-lp > section,
.ad-lp > main,
.ad-lp > footer {
  position: relative;
  z-index: 1;
}

.ad-container {
  width: 100%;
  max-width: 1180px;
  margin-left: auto;
  margin-right: auto;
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
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid rgba(226, 232, 240, 0.85);
}

.ad-topbar__inner {
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.ad-brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: var(--ad-navy);
}

.ad-brand__logo {
  height: 34px;
  width: auto;
  display: block;
}

.ad-brand__text {
  display: flex;
  flex-direction: column;
  line-height: 1.08;
}

.ad-brand__name {
  font-family: var(--ad-font-display);
  font-size: 13.5px;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: var(--ad-navy);
}

.ad-brand__sub {
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--ad-cobalt);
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
  height: 38px;
  padding: 0 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 700;
  text-decoration: none;
  transition: transform 180ms var(--ad-spring), box-shadow 180ms ease;
}

.ad-topbar__chip:hover {
  transform: translateY(-1px);
}

.ad-topbar__chip--call {
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  color: var(--ad-cobalt-deep);
}

.ad-topbar__chip--wa {
  background: var(--ad-teal-soft);
  border: 1px solid rgba(15, 118, 110, 0.25);
  color: var(--ad-teal);
}

.ad-hide-xs {
  display: none;
}

@media (min-width: 640px) {
  .ad-hide-xs {
    display: inline;
  }
}

/* ── 1. Spacious Hero Section ── */
.ad-hero-band {
  padding: 36px 0 44px;
}

@media (min-width: 960px) {
  .ad-hero-band {
    padding: 56px 0 72px;
  }
}

.ad-hero-grid {
  display: grid;
  gap: 36px;
  align-items: center;
}

@media (min-width: 960px) {
  .ad-hero-grid {
    grid-template-columns: 1.08fr 0.92fr;
    gap: 64px;
  }
}

.ad-hero-left {
  display: flex;
  flex-direction: column;
}

.ad-hero-left__top {
  order: 2;
  margin-top: 22px;
  margin-bottom: 0;
}

@media (min-width: 960px) {
  .ad-hero-left__top {
    order: 0;
    margin-top: 0;
    margin-bottom: 24px;
  }
}

.ad-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 999px;
  background: #f0f9ff;
  border: 1px solid #bae6fd;
  color: #0369a1;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.02em;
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
  0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(14, 165, 233, 0.45); }
  50% { transform: scale(1.18); box-shadow: 0 0 0 6px rgba(14, 165, 233, 0); }
}

.ad-hero-title {
  font-family: var(--ad-font-display);
  font-size: clamp(2rem, 4.1vw, 3.1rem);
  font-weight: 900;
  line-height: 1.12;
  letter-spacing: -0.025em;
  color: var(--ad-navy);
  margin: 0 0 18px;
}

.ad-hero-title__italic {
  font-style: italic;
  position: relative;
  display: inline-block;
  background: linear-gradient(120deg, #1d4ed8 0%, #0ea5e9 55%, #1d4ed8 100%);
  background-size: 200% auto;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: adTextShine 6s ease-in-out infinite;
}

.ad-hero-title__italic::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 2px;
  height: 3px;
  border-radius: 999px;
  background: linear-gradient(90deg, #2563eb, #0ea5e9);
  opacity: 0.35;
  transform-origin: left center;
  animation: adUnderlineDraw 1.2s var(--ad-ease) 0.3s backwards;
}

@keyframes adTextShine {
  0%, 100% { background-position: 0% center; }
  50% { background-position: 100% center; }
}

@keyframes adUnderlineDraw {
  from { transform: scaleX(0); opacity: 0; }
  to { transform: scaleX(1); opacity: 0.35; }
}

.ad-hero-sub {
  font-size: clamp(1rem, 1.3vw, 1.08rem);
  line-height: 1.65;
  color: var(--ad-ink-secondary);
  margin: 0 0 26px;
  max-width: 52ch;
}

.ad-hero-checks {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 12px;
}

.ad-hero-check {
  display: flex;
  align-items: center;
  gap: 11px;
  font-size: 14.5px;
  font-weight: 600;
  color: var(--ad-navy);
}

.ad-hero-check__badge {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--ad-teal-soft);
  color: var(--ad-teal);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/* ── Modern Clean Form Card ── */
.ad-form-shell {
  position: relative;
  border-radius: 24px;
  padding: 1.5px;
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.38) 0%, rgba(37, 99, 235, 0.22) 50%, rgba(226, 232, 240, 0.9) 100%);
  background-size: 200% 200%;
  box-shadow: 0 24px 56px -20px rgba(15, 37, 68, 0.16), 0 8px 24px -12px rgba(37, 99, 235, 0.12);
  animation: adBorderSheen 8s ease-in-out infinite;
}

@keyframes adBorderSheen {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

.ad-meta-form-card {
  position: relative;
  background: var(--ad-surface);
  border-radius: 22.5px;
  padding: 28px 24px;
  overflow: hidden;
}

@media (min-width: 640px) {
  .ad-meta-form-card {
    padding: 32px 30px;
  }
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
  font-size: 1.32rem;
  font-weight: 800;
  color: var(--ad-navy);
  margin: 0 0 4px;
  letter-spacing: -0.015em;
}

.ad-meta-form__sub {
  margin: 0;
  font-size: 13.5px;
  color: var(--ad-ink-muted);
}

.ad-meta-form__badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 11px;
  border-radius: 999px;
  background: var(--ad-teal-soft);
  color: var(--ad-teal);
  font-size: 11px;
  font-weight: 800;
  white-space: nowrap;
}

.ad-meta-form__badge-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #10b981;
  animation: adPulseDot 2s ease-in-out infinite;
}

.ad-form-progress {
  margin-bottom: 18px;
}

.ad-form-progress__meta {
  display: flex;
  justify-content: space-between;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--ad-ink-muted);
  margin-bottom: 7px;
}

.ad-form-progress__meta strong {
  color: var(--ad-cobalt);
}

.ad-form-progress__track {
  height: 5px;
  border-radius: 999px;
  background: #f1f5f9;
  overflow: hidden;
}

.ad-form-progress__fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--ad-sky), var(--ad-cobalt));
  transition: width 360ms var(--ad-ease);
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
  from { opacity: 0; transform: scale(0.92); }
  to { opacity: 1; transform: scale(1); }
}

.ad-callback-form {
  display: grid;
  gap: 14px;
}

.ad-form-alert {
  padding: 10px 13px;
  border-radius: 10px;
  background: var(--ad-danger-soft);
  border: 1px solid rgba(220, 38, 38, 0.25);
  color: var(--ad-danger);
  font-size: 13px;
  font-weight: 600;
}

.ad-input-group {
  display: grid;
  gap: 6px;
}

.ad-input-label {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ad-navy);
  display: flex;
  align-items: center;
  gap: 6px;
}

.ad-label-optional {
  font-weight: 500;
  color: var(--ad-ink-muted);
  font-size: 11.5px;
}

.ad-input-box {
  position: relative;
  display: flex;
  align-items: center;
}

.ad-input-icon {
  position: absolute;
  left: 14px;
  color: var(--ad-ink-muted);
  display: inline-flex;
  pointer-events: none;
  transition: color 180ms ease;
}

.ad-input-box:focus-within .ad-input-icon {
  color: var(--ad-cobalt);
}

.ad-meta-input,
.ad-meta-select {
  width: 100%;
  height: 46px;
  padding: 0 14px 0 42px;
  border-radius: 12px;
  border: 1px solid var(--ad-border);
  background: #f8fafc;
  color: var(--ad-ink);
  font-family: var(--ad-font-body);
  font-size: 14.5px;
  transition: border-color 180ms ease, background 180ms ease, box-shadow 180ms ease;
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
  color: var(--ad-ink-muted);
  pointer-events: none;
  display: inline-flex;
}

.ad-meta-input:focus,
.ad-meta-select:focus {
  outline: none;
  background: #ffffff;
  border-color: var(--ad-cobalt);
  box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.12);
}

.ad-cta-btn {
  position: relative;
  overflow: hidden;
  width: 100%;
  height: 50px;
  margin-top: 4px;
  border: none;
  border-radius: 12px;
  background: linear-gradient(135deg, #0f2544 0%, #1d4ed8 100%);
  color: #ffffff;
  font-family: var(--ad-font-display);
  font-size: 15px;
  font-weight: 800;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 12px 26px -10px rgba(29, 78, 216, 0.45);
  transition: transform 200ms var(--ad-spring), box-shadow 200ms ease;
}

.ad-cta-btn::after {
  content: "";
  position: absolute;
  top: 0;
  left: -60%;
  width: 40%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.22), transparent);
  transform: skewX(-20deg);
  animation: adBtnSweep 4.2s ease-in-out infinite;
}

@keyframes adBtnSweep {
  0%, 60% { left: -60%; }
  100% { left: 130%; }
}

.ad-cta-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 16px 32px -10px rgba(29, 78, 216, 0.55);
}

.ad-cta-btn:hover:not(:disabled) .ad-cta-arrow {
  transform: translateX(3px);
}

.ad-cta-arrow {
  transition: transform 200ms var(--ad-spring);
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
  animation: adSpin 700ms linear infinite;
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

.ad-form-alt-wa {
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 13px;
  color: var(--ad-ink-secondary);
}

.ad-form-alt-wa a {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--ad-teal);
  font-weight: 700;
  text-decoration: none;
}

.ad-form-alt-wa a:hover {
  text-decoration: underline;
}

.ad-callback-success {
  text-align: center;
  padding: 16px 8px;
}

.ad-callback-success__stamp {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 999px;
  background: var(--ad-teal-soft);
  color: var(--ad-teal);
  font-size: 12px;
  font-weight: 800;
  margin-bottom: 14px;
}

.ad-callback-success h3 {
  font-family: var(--ad-font-display);
  font-size: 1.4rem;
  font-weight: 800;
  color: var(--ad-navy);
  margin: 0 0 8px;
}

.ad-callback-success p {
  margin: 0 0 22px;
  font-size: 14px;
  color: var(--ad-ink-secondary);
}

.ad-direct-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.ad-direct-btn {
  height: 44px;
  border-radius: 11px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  font-size: 13.5px;
  font-weight: 700;
  text-decoration: none;
}

.ad-direct-btn--wa {
  background: var(--ad-teal-soft);
  border: 1px solid rgba(15, 118, 110, 0.25);
  color: var(--ad-teal);
}

.ad-direct-btn--call {
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  color: var(--ad-cobalt-deep);
}

/* ── Main Sections Spacing ── */
.ad-sections-wrap {
  display: grid;
  gap: 68px;
  padding-bottom: 84px;
}

@media (min-width: 960px) {
  .ad-sections-wrap {
    gap: 88px;
    padding-bottom: 96px;
  }
}

/* ── 2. Capabilities + SaaS Motion GIF ── */
.ad-caps-head {
  text-align: center;
  max-width: 660px;
  margin: 0 auto 24px;
}

.ad-work-media {
  position: relative;
  width: 100%;
  max-width: 440px;
  margin-bottom: 24px;
  border-radius: 20px;
  overflow: hidden;
  background: #f4f7fc;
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
  margin: 0 0 10px;
}

.ad-sec-desc {
  margin: 0;
  font-size: 15px;
  color: var(--ad-ink-secondary);
}

.ad-pillars-stack {
  display: grid;
  gap: 18px;
  grid-template-columns: 1fr;
}

@media (min-width: 840px) {
  .ad-pillars-stack {
    grid-template-columns: repeat(3, 1fr);
    gap: 22px;
  }
}

.ad-pillar-card {
  width: 100%;
  text-align: left;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
  padding: 24px 22px;
  border-radius: 18px;
  border: 1px solid var(--ad-border);
  background: #ffffff;
  cursor: pointer;
  transition: transform 200ms var(--ad-spring), border-color 180ms ease, box-shadow 180ms ease, background 180ms ease;
}

.ad-pillar-card:hover {
  transform: translateY(-3px);
  border-color: #93c5fd;
  box-shadow: 0 14px 30px -14px rgba(15, 37, 68, 0.12);
}

.ad-pillar-card.is-selected {
  border-color: var(--ad-cobalt);
  background: #f8fbff;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
}

.ad-pillar-card__icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: #eff6ff;
  color: var(--ad-cobalt);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: transform 260ms var(--ad-spring), background 180ms ease, color 180ms ease;
}

.ad-pillar-card:hover .ad-pillar-card__icon {
  transform: scale(1.06) rotate(-3deg);
}

.ad-pillar-card.is-selected .ad-pillar-card__icon {
  background: var(--ad-cobalt);
  color: #ffffff;
}

.ad-pillar-card__body {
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
  font-size: 16px;
  font-weight: 800;
  color: var(--ad-navy);
}

.ad-pillar-card__status {
  font-size: 11px;
  font-weight: 800;
  padding: 3px 9px;
  border-radius: 999px;
  background: #f1f5f9;
  color: var(--ad-ink-muted);
  white-space: nowrap;
}

.ad-pillar-card.is-selected .ad-pillar-card__status {
  background: var(--ad-cobalt);
  color: #ffffff;
}

.ad-pillar-card__text {
  font-size: 13.5px;
  line-height: 1.55;
  color: var(--ad-ink-secondary);
}

/* ── 3. Clean Trust & Process Strip ── */
.ad-trust-band {
  background: #ffffff;
  border: 1px solid var(--ad-border);
  border-radius: 22px;
  padding: 28px 22px;
  display: grid;
  gap: 28px;
  box-shadow: 0 12px 32px -20px rgba(15, 37, 68, 0.12);
}

@media (min-width: 840px) {
  .ad-trust-band {
    padding: 36px 40px;
    gap: 32px;
  }
}

.ad-steps-row {
  display: grid;
  gap: 18px;
}

@media (min-width: 768px) {
  .ad-steps-row {
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
  }
}

.ad-step-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.ad-step-item__num {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  color: var(--ad-cobalt);
  font-family: var(--ad-font-display);
  font-size: 13px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  animation: adStepPulse 4.5s ease-in-out infinite;
  animation-delay: calc(var(--step-i, 0) * 1.4s);
}

@keyframes adStepPulse {
  0%, 70%, 100% {
    background: #eff6ff;
    color: var(--ad-cobalt);
    transform: scale(1);
    box-shadow: none;
  }
  25% {
    background: var(--ad-cobalt);
    color: #ffffff;
    transform: scale(1.08);
    box-shadow: 0 0 0 5px rgba(37, 99, 235, 0.14);
  }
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
  padding-top: 22px;
  border-top: 1px solid #f1f5f9;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.ad-logos-label {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ad-ink-muted);
}

.ad-nasscom-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 12px;
  border-radius: 999px;
  background: #f8fafc;
  border: 1px solid var(--ad-border);
  font-size: 11px;
  font-weight: 700;
  color: var(--ad-navy);
}

.ad-nasscom-pill img {
  height: 16px;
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

/* ── 4. Calm Dark Navy Closer Card (2-Col Desktop / 1-Col Mobile, Side-by-Side Buttons) ── */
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
    tag: 'Custom SaaS & Multi-Tenant Apps',
    title: 'Custom SaaS & Multi-Tenant Platforms',
    desc: 'Next.js, React, TypeScript & PostgreSQL apps with role-based access, subscription billing, and clean admin portals.',
    icon: (
      <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="18" height="14" rx="2" />
        <path d="M8 21h8M12 17v4" />
      </svg>
    ),
  },
  {
    tag: 'AI Agents & Workflow Automation',
    title: 'Private AI Agents & Automation',
    desc: 'Custom RAG pipelines, internal LLM copilots, CRM & WhatsApp bots, and automated workflows hosted in your private VPC.',
    icon: (
      <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ),
  },
  {
    tag: 'Cloud APIs, DevOps & Scaling',
    title: 'Cloud APIs, DevOps & Modernization',
    desc: 'Resilient Node.js / FastAPI microservices, zero-downtime CI/CD pipelines, and performance refactoring built for scale.',
    icon: (
      <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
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

const AD_FAQS = [
  {
    q: 'What tech stack do you build SaaS & web platforms with?',
    a: 'Next.js, React, TypeScript, Node.js, Python/FastAPI, PostgreSQL, MongoDB, Redis, and Docker on AWS, GCP, or Vercel — tailored to your product roadmap.',
  },
  {
    q: 'Do we get 100% ownership of the source code and IP?',
    a: 'Yes. Every commit is pushed directly to your Git repository with full IP ownership, architecture docs, and zero vendor lock-in.',
  },
  {
    q: 'How fast can we start & how is our product IP protected?',
    a: 'A Principal Solutions Architect calls within 24 hours to scope Sprint #1 under a strict Mutual NDA, with live staging demos shipped every 2 weeks.',
  },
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

  const persistLead = async (dataToSave, pickedServices = selectedServices, { isFinalSubmit = false, beacon = false } = {}) => {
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
      ? 'Step 1 of 3 · Add your name'
      : completedSteps === 2
      ? 'Step 2 of 3 · Add phone / WhatsApp'
      : 'Ready to book your free architect callback';

  return (
    <div className="ad-form-shell">
      <section className="ad-meta-form-card" id="callback-form" aria-label="Request a callback">
        {status.submitted ? (
          <div className="ad-callback-success">
            <span className="ad-callback-success__stamp">
              <CheckIcon size={14} color="#0F766E" />
              Callback Booked
            </span>
            <h3>We&apos;ll Call You Back Soon!</h3>
            <p>
              Thanks, <strong>{formData.name || 'there'}</strong>. Our Principal Solutions Architect will reach you at{' '}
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
                <span>Call Now</span>
              </a>
            </div>
          </div>
        ) : (
          <>
            <div className="ad-meta-form__head">
              <div>
                <h2 className="ad-meta-form__title">Scope Your Build &amp; Get a Quote</h2>
                <p className="ad-meta-form__sub">Takes 15 seconds — a Principal Architect calls you within 24h.</p>
              </div>
              <span className="ad-meta-form__badge">
                <span className="ad-meta-form__badge-dot" aria-hidden="true"></span>
                Free Call
              </span>
            </div>

            <div className="ad-form-progress" aria-hidden="true">
              <div className="ad-form-progress__meta">
                <span>{progressCopy}</span>
                <strong>{formProgress}%</strong>
              </div>
              <div className="ad-form-progress__track">
                <div className="ad-form-progress__fill" style={{ width: `${formProgress}%` }} />
              </div>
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
                100% IP ownership &bull; Mutual NDA &bull; Zero upfront fee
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
    'Hi Reddington Global, I would like a free architecture & SaaS engineering quote.'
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

export default function SoftwareDevMetaClientV2({ service }) {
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
            content_name: service?.title || 'AI, SaaS & Digital Solutions',
            content_category: service?.slug || 'saas-digital-solutions',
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
          content_category: service?.slug || 'saas-digital-solutions',
        });
      }
      return next;
    });
  };

  const scrollToForm = (e) => {
    e.preventDefault();
    trackAdPlatformEvent(platform, 'LandingCTAClick', {
      content_name: service?.title || 'AI, SaaS & Digital Solutions',
      content_category: service?.slug || 'saas-digital-solutions',
    });
    const formEl = document.getElementById('callback-form');
    if (!formEl) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    formEl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => document.getElementById('ad-name')?.focus({ preventScroll: true }), 350);
  };

  const archWaHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Hi Reddington Global, I would like a free SaaS architecture & sprint scope review.'
  )}`;

  const contactWaHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Hi Reddington Global, I have an enquiry about your Software Development, AI & SaaS services.'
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
              <img
                src={SAAS_HERO_GIF}
                alt="End-to-end SaaS engineering pipeline from code editor to automated CI/CD and live cloud dashboard"
                className="ad-work-gif"
                width="760"
                height="354"
              />
            </div>

            <div>
              <div className="ad-eyebrow ad-stagger" style={{ '--stagger': 1 }}>
                <span className="ad-eyebrow__dot" aria-hidden="true"></span>
                Enterprise SaaS &amp; AI Engineering Desk
              </div>

              <h1 className="ad-hero-title ad-stagger" style={{ '--stagger': 1 }}>
                You lead the Vision.
                <br />
                We ship the <span className="ad-hero-title__italic">Software.</span>
              </h1>

              <p className="ad-hero-sub ad-stagger" style={{ '--stagger': 2 }}>
                Senior full-stack engineers build custom SaaS platforms, private AI agents, and scalable cloud APIs in
                2-week sprints — with Next.js, React, Node, Python, and AWS/GCP.
              </p>

              <ul className="ad-hero-checks ad-stagger" style={{ '--stagger': 3 }}>
                <li className="ad-hero-check">
                  <span className="ad-hero-check__badge"><CheckIcon size={13} /></span>
                  <span>Live staging builds delivered every 2-week sprint</span>
                </li>
                <li className="ad-hero-check">
                  <span className="ad-hero-check__badge"><CheckIcon size={13} /></span>
                  <span>100% source code, Git repository &amp; IP ownership</span>
                </li>
                <li className="ad-hero-check">
                  <span className="ad-hero-check__badge"><CheckIcon size={13} /></span>
                  <span>Protected under Strict Mutual NDA &amp; SOC-2 ready security</span>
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
            <span className="ad-sec-kicker">What We Engineer</span>
            <h2 className="ad-sec-title">Your dedicated product squad, shipping every sprint.</h2>
            <p className="ad-sec-desc">
              Tap any card below to tag it directly on your callback request above:
            </p>
          </div>

          <div className="ad-pillars-banner">
            <img
              src={SAAS_PILLARS_GIF}
              alt="Web & SaaS apps, private AI agents, cloud APIs, and live scale telemetry"
              width="1040"
              height="240"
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
                <strong>Share Product Scope</strong>
                <p>Submit the quick callback form with your SaaS or AI build goal.</p>
              </div>
            </div>
            <div className="ad-step-item">
              <span className="ad-step-item__num" style={{ '--step-i': 1 }}>2</span>
              <div>
                <strong>30-Min Architect Call</strong>
                <p>We map your stack, sprint milestones, and estimate within 24h.</p>
              </div>
            </div>
            <div className="ad-step-item">
              <span className="ad-step-item__num" style={{ '--step-i': 2 }}>3</span>
              <div>
                <strong>Sprint #1 Live in 48 Hours</strong>
                <p>Your dedicated engineering pod starts pushing to staging right away.</p>
              </div>
            </div>
          </div>

          <div>
            <div className="ad-logos-head">
              <span className="ad-logos-label">Trusted by product &amp; engineering teams across India, US &amp; UK</span>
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
        <section className="ad-closer-card ad-reveal" id="architecture-check" aria-label="Free SaaS architecture review">
          <div className="ad-closer-copy">
            <span className="ad-closer-kicker">Free Architecture Review</span>
            <h2>Legacy Stack Bottlenecks or Need an MVP Shipped Fast?</h2>
            <p>
              Get a dedicated engineering pod scoped to your roadmap — clean code handover with zero upfront commitment.
            </p>
          </div>

          <div className="ad-closer-right">
            <div className="ad-closer-media">
              <img
                src={SAAS_SPRINT_GIF}
                alt="Agile SaaS sprint board, code deployment, and verified architecture preview"
                width="640"
                height="420"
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
                href={archWaHref}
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
                    <span className="ad-faq-plus">{isOpen ? '−' : '+'}</span>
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
