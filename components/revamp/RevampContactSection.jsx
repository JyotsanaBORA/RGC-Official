'use client';

import React, { useState, useRef, useEffect } from 'react';
import CustomServiceSelect from '../CustomServiceSelect';
import { trackLeadSubmission, trackContactClick } from '../../lib/analytics/events';
import { startConsultationPayment } from '../../lib/payment';
import { getAttributionData } from '../../lib/analytics/attribution';
import { CONSULTATION, getPackageCharge } from '../../lib/packages-data';
import {
  hasDraftContact,
  getOrCreateSessionId,
  setSessionId,
  clearSessionId,
  sendDraftBeacon,
} from '../../lib/draft-client';

const CONTACT_DRAFT_STORAGE_KEY = 'rg_contact_lead_id';

const consultCharge = getPackageCharge(CONSULTATION);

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
  const [paymentSuccess, setPaymentSuccess] = useState(null);
  const [paymentError, setPaymentError] = useState(null);

  const leadIdRef = useRef(null);
  const debounceTimerRef = useRef(null);
  const lastSavedSnapshotRef = useRef('');
  const latestStateRef = useRef({ formData, loading, paymentSuccess });

  useEffect(() => {
    latestStateRef.current = { formData, loading, paymentSuccess };
  }, [formData, loading, paymentSuccess]);

  useEffect(() => {
    leadIdRef.current = getOrCreateSessionId(CONTACT_DRAFT_STORAGE_KEY, 'lead');
  }, []);

  const buildDraftPayload = (dataToSave) => ({
    leadId: leadIdRef.current || getOrCreateSessionId(CONTACT_DRAFT_STORAGE_KEY, 'lead'),
    name: dataToSave.name,
    email: dataToSave.email,
    phone: dataToSave.phone,
    company: dataToSave.company,
    service: dataToSave.service || 'Strategic Business Consultancy',
    selectedPackage: CONSULTATION.name,
    packageId: CONSULTATION.id,
    packagePrice: CONSULTATION.price,
    amount: Math.round(consultCharge.total * 100),
    attribution: getAttributionData(),
    notes: {
      message: dataToSave.message,
      form_source: 'contact_page',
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

  const saveLeadDraft = async (dataToSave = formData, { beacon = false } = {}) => {
    if (!hasDraftContact(dataToSave.phone, dataToSave.email)) return;

    const snapshot = getSnapshot(dataToSave);
    if (snapshot === lastSavedSnapshotRef.current) return;

    if (!leadIdRef.current) {
      leadIdRef.current = getOrCreateSessionId(CONTACT_DRAFT_STORAGE_KEY, 'lead');
    }

    lastSavedSnapshotRef.current = snapshot;
    const payload = buildDraftPayload(dataToSave);

    if (beacon) {
      if (!sendDraftBeacon('/api/lead-draft', payload)) {
        lastSavedSnapshotRef.current = '';
      }
      return;
    }

    try {
      const res = await fetch('/api/lead-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const json = await res.json();
        if (json.leadId) {
          leadIdRef.current = json.leadId;
          setSessionId(CONTACT_DRAFT_STORAGE_KEY, json.leadId);
        }
      } else {
        lastSavedSnapshotRef.current = '';
      }
    } catch (_) {
      lastSavedSnapshotRef.current = '';
    }
  };

  useEffect(() => {
    const flushOnExit = () => {
      const { formData: fd, loading: isLoading, paymentSuccess: done } = latestStateRef.current;
      if (isLoading || done) return;
      saveLeadDraft(fd, { beacon: true });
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
        saveLeadDraft(nextData);
      }, 1800);
    }
  };

  const handleBlur = () => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    saveLeadDraft(formData);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    setLoading(true);
    setPaymentError(null);

    trackLeadSubmission({
      service: formData.service,
      amount: consultCharge.total,
    });

    try {
      await startConsultationPayment({
        customer: {
          leadId: leadIdRef.current,
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          company: formData.company,
          message: formData.message,
        },
        serviceName: formData.service || 'Strategic Business Consultancy',
        amount: consultCharge.total,
        onSuccess: (data) => {
          clearSessionId(CONTACT_DRAFT_STORAGE_KEY);
          setLoading(false);
          setPaymentSuccess({
            name: formData.name,
            email: formData.email,
            orderId: data.orderId,
            paymentId: data.paymentId,
            service: formData.service,
          });
        },
        onFailure: (errMsg) => {
          setLoading(false);
          setPaymentError(errMsg || 'Payment was unsuccessful.');
        },
        onCancel: () => {
          setLoading(false);
          setPaymentError('Payment window was dismissed. A notification has been sent to your email.');
        },
      });
    } catch (err) {
      setLoading(false);
      setPaymentError(err.message || 'Error initializing payment gateway.');
    }
  };

  return (
    <section className="rg-v2-section rg-v2-contact" id="contact-v2" aria-label="Book a Call and Contact Information">
      <div className="rg-v2-container">
        <div className="rg-v2-contact__grid">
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

            {paymentSuccess ? (
              <div className="rg-v2-success-card" role="status">
                <div className="rg-v2-success-card__icon" aria-hidden="true">✓</div>
                <h3 className="rg-v2-success-card__title">Consultation Confirmed!</h3>
                <p className="rg-v2-success-card__msg">
                  Thank you, <strong>{paymentSuccess.name || 'Partner'}</strong>. Your strategic consultation session has been booked.
                </p>

                <div className="rg-v2-success-card__meta">
                  <div>
                    <span>Order ID</span>
                    <code>{paymentSuccess.orderId}</code>
                  </div>
                  <div>
                    <span>Payment ID</span>
                    <code>{paymentSuccess.paymentId}</code>
                  </div>
                </div>

                <p className="rg-v2-success-card__invoice">
                  Official tax invoice with GST breakdown has been emailed to{' '}
                  <strong>{paymentSuccess.email}</strong>.
                </p>

                <div className="rg-v2-success-card__actions">
                  <a
                    href={`/invoice/${paymentSuccess.orderId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rg-v2-btn rg-v2-btn--glass"
                  >
                    Download Invoice (PDF)
                  </a>
                  <a
                    href={`https://wa.me/919818224995?text=${encodeURIComponent(
                      `Hi Reddington Global, I have booked a consultation @ ₹99 (Order: ${paymentSuccess.orderId}). Here are my details.`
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
                      setPaymentSuccess(null);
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
                {paymentError && (
                  <div className="rg-v2-form__error" role="alert">
                    <span aria-hidden="true">⚠️</span>
                    <div>
                      <strong>Payment Alert:</strong> {paymentError}
                      <div className="rg-v2-form__error-sub">
                        A status update was sent to your email. You can check your payment details and retry below.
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
                    {loading
                      ? 'Initializing Payment Gateway...'
                      : 'Proceed to Book a Call'}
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
                    Instant Razorpay checkout (UPI, Cards, Netbanking). Tax invoice dispatched immediately on success.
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
