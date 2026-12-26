'use client';

import React, { useState, useRef, useEffect } from 'react';
import CustomServiceSelect from '../CustomServiceSelect';
import {
  trackLeadSubmission,
  trackContactClick,
  trackMetaEvent,
} from '../../lib/analytics/events';
import { getAttributionData } from '../../lib/analytics/attribution';
import {
  hasDraftContact,
  getOrCreateSessionId,
  setSessionId,
  clearSessionId,
  sendDraftBeacon,
} from '../../lib/draft-client';

const CONTACT_DRAFT_STORAGE_KEY = 'rg_contact_lead_id';

const CONTACTS = [
  {
    type: 'email',
    label: 'Email us',
    value: 'sales@reddingtonglobal.com',
    href: 'mailto:sales@reddingtonglobal.com',
  },
  {
    type: 'phone',
    label: 'Call us',
    value: '+91 98182 24995',
    href: 'tel:+919818224995',
  },
];

const OFFICE = {
  name: 'Office Address',
  addr: 'Suncity Success Tower, Sector 65, Gurgaon, Haryana 122101',
  mapHref: 'https://www.google.com/maps/search/?api=1&query=Suncity+Success+Tower+Sector+65+Gurgaon',
  entities: [
    'RG Consultancy Pvt Ltd',
    'RG Care Foundation',
  ],
};

export default function RevampContactSection() {
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    service: 'SaaS and IT Digital Solutions',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(null);
  const [submitError, setSubmitError] = useState(null);

  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const leadIdRef = useRef(null);
  const debounceTimerRef = useRef(null);
  const lastSavedSnapshotRef = useRef('');
  const latestStateRef = useRef({ formData, loading, submitSuccess });

  useEffect(() => {
    latestStateRef.current = { formData, loading, submitSuccess };
  }, [formData, loading, submitSuccess]);

  useEffect(() => {
    leadIdRef.current = getOrCreateSessionId(CONTACT_DRAFT_STORAGE_KEY, 'lead');
  }, []);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    const gridEl = gridRef.current;
    if (!sectionEl || !gridEl) return undefined;

    let rafId = null;
    let isNearViewport = false;
    let lastVisible = null;
    let lastProgress = '';

    const updateContactViewportState = () => {
      rafId = null;
      const vh = window.innerHeight || 1;
      const rect = sectionEl.getBoundingClientRect();
      const headerEl = document.getElementById('nav');
      const headerBottom = headerEl
        ? Math.min(110, Math.max(0, headerEl.getBoundingClientRect().bottom))
        : 76;

      // 1. Hide header "Book a Call" button while Contact section is visible in viewport
      const visibleBelowHeader = Math.max(
        0,
        Math.min(vh, rect.bottom) - Math.max(headerBottom, rect.top)
      );
      const nextVisible = visibleBelowHeader > 24;
      if (lastVisible !== nextVisible) {
        lastVisible = nextVisible;
        document.documentElement.classList.toggle('rg-v2-contact-visible', nextVisible);
      }

      // 2. Scroll-driven bidirectional fade in/out + exaggerated right-to-left slide on entry (reverse on exit)
      const visibleHeight = Math.max(0, Math.min(vh, rect.bottom) - Math.max(0, rect.top));
      const baseHeight = Math.max(1, Math.min(vh, rect.height));
      const coverage = visibleHeight / baseHeight;
      const rawProgress = Math.min(1, Math.max(0, (coverage - 0.04) / 0.64));
      const eased = rawProgress * rawProgress * (3 - 2 * rawProgress);
      const nextProgress = eased.toFixed(4);
      if (lastProgress !== nextProgress) {
        lastProgress = nextProgress;
        gridEl.style.setProperty('--rg-contact-p', nextProgress);
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateContactViewportState);
      }
    };

    const toggleListeners = (active) => {
      if (active === isNearViewport) return;
      isNearViewport = active;
      if (active) {
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });
        updateContactViewportState();
      } else {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (lastVisible !== false) {
          lastVisible = false;
          document.documentElement.classList.remove('rg-v2-contact-visible');
        }
        if (lastProgress !== '0.0000') {
          lastProgress = '0.0000';
          gridEl.style.setProperty('--rg-contact-p', '0.0000');
        }
      }
    };

    updateContactViewportState();

    let io;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          if (entries[0]) toggleListeners(entries[0].isIntersecting);
        },
        { rootMargin: '260px 0px' }
      );
      io.observe(sectionEl);
    } else {
      toggleListeners(true);
    }

    return () => {
      if (io) io.disconnect();
      toggleListeners(false);
      document.documentElement.classList.remove('rg-v2-contact-visible');
    };
  }, []);

  const buildLeadPayload = (dataToSave, { isFinalSubmit = false } = {}) => ({
    leadId: leadIdRef.current || getOrCreateSessionId(CONTACT_DRAFT_STORAGE_KEY, 'lead'),
    name: dataToSave.name,
    email: dataToSave.email,
    phone: dataToSave.phone,
    company: dataToSave.company,
    service: dataToSave.service || 'Strategic Business Consultancy',
    selectedPackage: 'Callback Request',
    packageId: 'homepage-v2-callback',
    packagePrice: 0,
    amount: 0,
    attribution: getAttributionData(),
    failureReason: isFinalSubmit
      ? 'Callback requested via Homepage Revamp'
      : 'Left in form before submitting callback',
    notes: {
      message: dataToSave.message,
      lead_source: 'rgc_homepage',
      form_source: 'rgc_homepage_callback',
      lead_stage: isFinalSubmit ? 'homepage_callback_submitted' : 'abandoned_in_form',
    },
  });

  const getSnapshot = (d) =>
    JSON.stringify([
      (d.name || '').trim(),
      (d.email || '').trim().toLowerCase(),
      (d.phone || '').trim(),
      (d.company || '').trim(),
      d.service || '',
      (d.message || '').trim(),
    ]);

  const persistLead = async (
    dataToSave = formData,
    { isFinalSubmit = false, beacon = false } = {}
  ) => {
    if (!isFinalSubmit && !hasDraftContact(dataToSave.phone, dataToSave.email)) {
      return { ok: false };
    }

    const snapshot = getSnapshot(dataToSave);
    if (!isFinalSubmit && snapshot === lastSavedSnapshotRef.current) {
      return { ok: true, leadId: leadIdRef.current };
    }

    if (!leadIdRef.current) {
      leadIdRef.current = getOrCreateSessionId(CONTACT_DRAFT_STORAGE_KEY, 'lead');
    }

    lastSavedSnapshotRef.current = snapshot;
    const payload = buildLeadPayload(dataToSave, { isFinalSubmit });

    if (beacon) {
      if (!sendDraftBeacon('/api/lead-draft', payload)) {
        lastSavedSnapshotRef.current = '';
      }
      return { ok: true };
    }

    try {
      const res = await fetch('/api/lead-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        if (json.leadId) {
          leadIdRef.current = json.leadId;
          setSessionId(CONTACT_DRAFT_STORAGE_KEY, json.leadId);
        }
        return { ok: true, leadId: json.leadId || leadIdRef.current };
      }

      lastSavedSnapshotRef.current = '';
      return { ok: false, error: json.error || 'Could not save your request. Please try again.' };
    } catch (_) {
      lastSavedSnapshotRef.current = '';
      return { ok: false, error: 'Network error. Please retry or reach us via WhatsApp.' };
    }
  };

  useEffect(() => {
    const flushOnExit = () => {
      const { formData: fd, loading: isLoading, submitSuccess: done } = latestStateRef.current;
      if (isLoading || done) return;
      persistLead(fd, { isFinalSubmit: false, beacon: true });
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushOnExit();
    };
    window.addEventListener('pagehide', flushOnExit);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', flushOnExit);
      document.removeEventListener('visibilitychange', onVisibility);
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const nextData = { ...formData, [name]: value };
    setFormData(nextData);

    if (name === 'phone' || name === 'email' || name === 'name') {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = setTimeout(() => {
        persistLead(nextData, { isFinalSubmit: false });
      }, 1800);
    }
  };

  const handleBlur = () => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    persistLead(formData, { isFinalSubmit: false });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    setLoading(true);
    setSubmitError(null);

    const result = await persistLead(formData, { isFinalSubmit: true });

    if (!result.ok) {
      setLoading(false);
      setSubmitError(result.error || 'Unable to submit your request right now.');
      return;
    }

    trackLeadSubmission({
      form_name: 'homepage_revamp_callback',
      service: formData.service,
      company: formData.company,
      amount: 0,
    });
    trackMetaEvent('Schedule', {
      content_name: formData.service,
      lead_id: result.leadId || '',
    });

    clearSessionId(CONTACT_DRAFT_STORAGE_KEY);
    setLoading(false);
    setSubmitSuccess({
      name: formData.name,
      email: formData.email,
      leadId: result.leadId || leadIdRef.current,
      service: formData.service,
    });
  };

  return (
    <section
      ref={sectionRef}
      className="rg-v2-section rg-v2-contact"
      id="contact-v2"
      aria-label="Book a Call and Contact Information"
    >
      <div className="rg-v2-container">
        <div ref={gridRef} className="rg-v2-contact__grid">
          {/* ════ LEFT COLUMN (Wireframe): Book a Call Form ════ */}
          <div className="rg-v2-contact__card rg-v2-contact__form-card">
            <div className="rg-v2-contact__form-head">
              <div className="rg-v2-contact__head-top">
                <span className="rg-v2-price-pill">1 on 1 session</span>
              </div>
              <h2 className="rg-v2-contact__form-title">Book a Call</h2>
              <p className="rg-v2-contact__form-sub">
                Share your requirements and schedule a direct consultation with a senior practice advisor.
              </p>
            </div>

            {submitSuccess ? (
              <div className="rg-v2-success-card" role="status">
                <div className="rg-v2-success-card__icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <h3 className="rg-v2-success-card__title">Callback Request Confirmed!</h3>
                <p className="rg-v2-success-card__msg">
                  Thank you, <strong>{submitSuccess.name || 'Partner'}</strong>. Our team has received your request for{' '}
                  <strong>{submitSuccess.service}</strong> and will reach out within one business day.
                </p>

                {submitSuccess.leadId && (
                  <div className="rg-v2-success-card__meta">
                    <div>
                      <span>Reference ID</span>
                      <code>{submitSuccess.leadId}</code>
                    </div>
                    <div>
                      <span>Work Email</span>
                      <code>{submitSuccess.email}</code>
                    </div>
                  </div>
                )}

                <div className="rg-v2-success-card__actions">
                  <a
                    href={`https://wa.me/919818224995?text=${encodeURIComponent(
                      `Hi Reddington Global, I have requested a 1-on-1 call for ${submitSuccess.service} (Ref: ${submitSuccess.leadId}).`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rg-v2-btn rg-v2-btn--primary"
                  >
                    Fast-Track via WhatsApp →
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitSuccess(null);
                      lastSavedSnapshotRef.current = '';
                      leadIdRef.current = getOrCreateSessionId(CONTACT_DRAFT_STORAGE_KEY, 'lead');
                      setFormData({
                        name: '',
                        company: '',
                        email: '',
                        phone: '',
                        service: 'SaaS and IT Digital Solutions',
                        message: '',
                      });
                    }}
                    className="rg-v2-btn rg-v2-btn--glass"
                  >
                    Book Another Session
                  </button>
                </div>
              </div>
            ) : (
              <form id="contactForm" className="rg-v2-form" onSubmit={handleFormSubmit}>
                {submitError && (
                  <div className="rg-v2-form__error" role="alert">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0, marginTop: '1px' }}>
                      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                      <line x1="12" y1="9" x2="12" y2="13" />
                      <line x1="12" y1="17" x2="12.01" y2="17" />
                    </svg>
                    <div>
                      <strong>Submission Alert:</strong> {submitError}
                      <div className="rg-v2-form__error-sub">
                        Please verify your contact details and try again, or message us directly via WhatsApp.
                      </div>
                    </div>
                  </div>
                )}

                <div className="rg-v2-form__row">
                  <div className="rg-v2-field">
                    <label htmlFor="rgV2Name" className="rg-v2-field__label">
                      Full Name *
                    </label>
                    <input
                      id="rgV2Name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      placeholder="Your full name"
                      className="rg-v2-field__input"
                      value={formData.name}
                      onChange={handleInputChange}
                      onBlur={handleBlur}
                    />
                  </div>

                  <div className="rg-v2-field">
                    <label htmlFor="rgV2Company" className="rg-v2-field__label">
                      Company
                    </label>
                    <input
                      id="rgV2Company"
                      name="company"
                      type="text"
                      autoComplete="organization"
                      placeholder="Organization name"
                      className="rg-v2-field__input"
                      value={formData.company}
                      onChange={handleInputChange}
                      onBlur={handleBlur}
                    />
                  </div>
                </div>

                <div className="rg-v2-form__row">
                  <div className="rg-v2-field">
                    <label htmlFor="rgV2Email" className="rg-v2-field__label">
                      Work Email *
                    </label>
                    <input
                      id="rgV2Email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      placeholder="name@company.com"
                      className="rg-v2-field__input"
                      value={formData.email}
                      onChange={handleInputChange}
                      onBlur={handleBlur}
                    />
                  </div>

                  <div className="rg-v2-field">
                    <label htmlFor="rgV2Phone" className="rg-v2-field__label">
                      Phone / WhatsApp *
                    </label>
                    <input
                      id="rgV2Phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      required
                      placeholder="+91 98XXX XXXXX"
                      className="rg-v2-field__input"
                      value={formData.phone}
                      onChange={handleInputChange}
                      onBlur={handleBlur}
                    />
                  </div>
                </div>

                <div className="rg-v2-field rg-v2-field--select">
                  <CustomServiceSelect
                    id="rgV2Service"
                    name="service"
                    label="Service Interested In *"
                    value={formData.service}
                    onChange={handleInputChange}
                    variant="box"
                  />
                </div>

                <div className="rg-v2-field">
                  <label htmlFor="rgV2Msg" className="rg-v2-field__label">
                    How can we help you? *
                  </label>
                  <textarea
                    id="rgV2Msg"
                    name="message"
                    rows={4}
                    maxLength={2000}
                    required
                    placeholder="Briefly describe your goals, timeline, or challenges..."
                    className="rg-v2-field__input rg-v2-field__textarea"
                    value={formData.message}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="rg-v2-btn rg-v2-btn--primary rg-v2-form__submit"
                >
                  <span>
                    {loading ? 'Submitting Request...' : 'Proceed to Book a Call'}
                  </span>
                  <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M4 10h12M11 5l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>

                <p className="rg-v2-form__note">
                  <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
                    <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm0 3a.75.75 0 110 1.5A.75.75 0 018 4zm1 8H7v-5h2v5z" />
                  </svg>
                  <span>
                    Your details stay confidential. A senior practice advisor will contact you within one business day.
                  </span>
                </p>
              </form>
            )}
          </div>

          {/* ════ RIGHT COLUMN (Wireframe): Get in Touch & Address ════ */}
          <aside className="rg-v2-contact__card rg-v2-contact__info-card" aria-label="Contact Details and Office Address">
            <span className="rg-v2-contact__eyebrow-line">Get in Touch</span>
            <h2 className="rg-v2-contact__info-title">
              Let&apos;s build something{' '}
              <span className="rg-v2-hero__accent">great together.</span>
            </h2>
            <p className="rg-v2-contact__info-sub">
              Tell us what you&apos;re solving for, and our team will respond within one business day with a clear, practical next step.
            </p>

            <div className="rg-v2-channels">
              {CONTACTS.map((c) => (
                <a
                  key={c.href}
                  href={c.href}
                  className="rg-v2-channel"
                  onClick={() => trackContactClick(c.type, c.value)}
                >
                  <span className="rg-v2-channel__icon" aria-hidden="true">
                    {c.type === 'email' ? (
                      <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <rect x="2" y="4" width="20" height="16" rx="3" />
                        <path d="M2 7l10 7 10-7" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />
                      </svg>
                    )}
                  </span>
                  <span className="rg-v2-channel__body">
                    <span className="rg-v2-channel__label">{c.label}</span>
                    <span className="rg-v2-channel__value">{c.value}</span>
                  </span>
                  <span className="rg-v2-channel__arrow" aria-hidden="true">→</span>
                </a>
              ))}
            </div>

            <div className="rg-v2-office">
              <div className="rg-v2-office__head">
                <span>Corporate Headquarters &amp; Delivery Hub</span>
              </div>
              <div className="rg-v2-office__box">
                <span className="rg-v2-office__pin" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M12 21C12 21 5 14.5 5 9a7 7 0 0114 0c0 5.5-7 12-7 12z" />
                    <circle cx="12" cy="9" r="2.5" />
                  </svg>
                </span>
                <div className="rg-v2-office__content">
                  <a
                    href={OFFICE.mapHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rg-v2-office__name"
                  >
                    {OFFICE.name} ↗
                  </a>
                  <p className="rg-v2-office__addr">{OFFICE.addr}</p>
                  <div className="rg-v2-office__chips">
                    {OFFICE.entities.map((ent) => (
                      <span key={ent} className="rg-v2-office__chip">
                        {ent}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
