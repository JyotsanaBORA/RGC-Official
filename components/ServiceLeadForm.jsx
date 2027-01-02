'use client';

import { useState, useEffect, useRef } from 'react';
import { trackLeadSubmission, trackMetaEvent, trackLinkedInConversion } from '../lib/analytics/events';
import { getServicePlans, getPlanPriceLabel } from '../lib/packages-data';
import { getServiceBySlug } from '../lib/services-data';
import { getAttributionData } from '../lib/analytics/attribution';
import {
  hasDraftContact,
  getOrCreateSessionId,
  clearSessionId,
  submitLeadDraft,
} from '../lib/draft-client';

export default function ServiceLeadForm({ serviceTitle, serviceSlug }) {
  const isWebDev =
    serviceSlug === 'web-development' ||
    serviceSlug === 'web-dev' ||
    serviceSlug === 'website-development' ||
    (serviceTitle || '').toLowerCase().includes('website development');

  const isPayroll =
    serviceSlug === 'payroll-compensation' ||
    serviceSlug === 'payroll' ||
    serviceSlug === 'payroll-services';

  const plans = getServicePlans(serviceSlug || serviceTitle)?.plans || [];
  const activeService = serviceTitle || 'Strategic Consultation';
  const currentService = getServiceBySlug(serviceSlug);
  const serviceOfferingTitles = (currentService?.offerings || [])
    .map((offering) => offering?.title)
    .filter(Boolean);
  const pageServiceOptions =
    serviceOfferingTitles.length > 0
      ? [...serviceOfferingTitles, `All ${activeService} Services`]
      : [activeService];
  const defaultScopeValue = isWebDev
    ? 'Clinic / Healthcare'
    : isPayroll
      ? 'Upto 10 Employees'
      : pageServiceOptions[0];

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    businessType: defaultScopeValue,
    planId: '', // '' = not sure yet
    requirement: '',
  });

  const [status, setStatus] = useState({
    loading: false,
    success: false,
    error: '',
    leadId: '',
  });

  const storageKey = `rg_service_lead_${serviceSlug || 'consult'}`;
  const leadIdRef = useRef(null);
  const debounceTimerRef = useRef(null);
  const lastSavedSnapshotRef = useRef('');
  const latestStateRef = useRef({ formData, status });

  useEffect(() => {
    latestStateRef.current = { formData, status };
  }, [formData, status]);

  useEffect(() => {
    leadIdRef.current = getOrCreateSessionId(storageKey, 'lead');
  }, [storageKey]);

  // Plan cards elsewhere on the page dispatch `rg:select-plan` with a plan id
  useEffect(() => {
    const onSelectPlan = (e) => {
      const id = e.detail;
      if (id && !plans.some((p) => p.id === id)) return;
      setFormData((prev) => ({ ...prev, planId: id || '' }));
    };
    window.addEventListener('rg:select-plan', onSelectPlan);
    return () => window.removeEventListener('rg:select-plan', onSelectPlan);
  }, [plans]);

  // Keep plan cards elsewhere on the page in sync with the form's selection
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('rg:plan-changed', { detail: formData.planId }));
  }, [formData.planId]);

  const interestedPlan = plans.find((p) => p.id === formData.planId) || null;
  const interestedPlanLabel = interestedPlan
    ? `${activeService} — ${interestedPlan.name} (${interestedPlan.startingAt ? `Starting @ ${getPlanPriceLabel(interestedPlan)}` : 'Custom quote'})`
    : '';

  const getDraftSnapshot = (d) =>
    JSON.stringify([
      (d.name || '').trim(),
      (d.email || '').trim().toLowerCase(),
      (d.phone || '').trim(),
      (d.company || '').trim(),
      d.businessType || '',
      d.planId || '',
      (d.requirement || '').trim(),
    ]);

  const formatQueryMessage = (dataToSave, planObj) => {
    const contextLabel = isWebDev ? 'Business Type' : isPayroll ? 'Team Size' : 'Practice Area';
    const parts = [`${contextLabel}: ${dataToSave.businessType}`];
    if (planObj) parts.push(`Interested Plan: ${planObj.name}`);
    if ((dataToSave.requirement || '').trim()) {
      parts.push(`Query: ${dataToSave.requirement.trim()}`);
    }
    return parts.join('\n');
  };

  const buildLeadPayload = (dataToSave, { isFinalSubmit = false } = {}) => {
    const draftPlan = plans.find((p) => p.id === dataToSave.planId) || null;
    return {
      leadId: leadIdRef.current || getOrCreateSessionId(storageKey, 'lead'),
      name: dataToSave.name,
      email: dataToSave.email,
      phone: dataToSave.phone,
      company: dataToSave.company || dataToSave.businessType,
      service: activeService,
      selectedPackage: 'Service Query / Callback',
      packageId: `service-${serviceSlug || 'consult'}-callback`,
      interestedPlan: draftPlan ? `${activeService} — ${draftPlan.name}` : '',
      attribution: getAttributionData(),
      failureReason: isFinalSubmit
        ? `Query submitted on ${activeService} page`
        : 'Left in service query form before submitting',
      notes: {
        message: formatQueryMessage(dataToSave, draftPlan),
        requirement: dataToSave.requirement,
        business_type: dataToSave.businessType,
        lead_source: 'rgc_service_page',
        form_source: `service_${serviceSlug || 'consult'}`,
        service_slug: serviceSlug || '',
        lead_stage: isFinalSubmit ? 'service_callback_submitted' : 'abandoned_in_form',
      },
    };
  };

  const persistLead = (
    dataToSave = formData,
    { isFinalSubmit = false, beacon = false } = {}
  ) => {
    if (!isFinalSubmit && !hasDraftContact(dataToSave.phone, dataToSave.email)) {
      return Promise.resolve({ ok: false });
    }
    return submitLeadDraft({
      storageKey,
      leadIdRef,
      lastSavedSnapshotRef,
      snapshot: getDraftSnapshot(dataToSave),
      payload: buildLeadPayload(dataToSave, { isFinalSubmit }),
      isFinalSubmit,
      beacon,
      defaultError: 'Could not save your query. Please try again.',
    });
  };

  useEffect(() => {
    const flushOnExit = () => {
      const { formData: fd, status: st } = latestStateRef.current;
      if (st.loading || st.success) return;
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
  }, [storageKey]);

  const handleChange = (e) => {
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    setStatus({ loading: true, success: false, error: '', leadId: '' });

    const result = await persistLead(formData, { isFinalSubmit: true });

    if (!result.ok) {
      setStatus({
        loading: false,
        success: false,
        error: result.error || 'Unable to submit your query right now.',
        leadId: '',
      });
      return;
    }

    trackLeadSubmission({
      form_name: `service_query_${serviceSlug || 'consultation'}`,
      form_location: `service_card_${serviceSlug || 'consultation'}`,
      service_requested: `${activeService}${interestedPlan ? ` (interested: ${interestedPlan.name})` : ''}`,
    });
    trackMetaEvent('Schedule', {
      content_name: interestedPlanLabel || activeService,
      lead_id: result.leadId || '',
    });
    trackLinkedInConversion('mainSchedule');

    clearSessionId(storageKey);
    setStatus({
      loading: false,
      success: true,
      error: '',
      leadId: result.leadId || leadIdRef.current || '',
    });
  };

  return (
    <div className="svc-curved-screen" id="consultation-form">
      {/* ── Screen Top Titlebar ── */}
      <div className="svc-curved-titlebar">
        <div className="svc-screen-controls" aria-hidden="true">
          <span className="svc-screen-dot svc-screen-dot--red"></span>
          <span className="svc-screen-dot svc-screen-dot--amber"></span>
          <span className="svc-screen-dot svc-screen-dot--green"></span>
        </div>

        <div className="svc-curved-title">
          <span>Service Enquiry</span>
        </div>

        <div className="svc-curved-status">
          <span className="svc-screen-status-dot"></span>
          <span>Reply in 24h</span>
        </div>
      </div>

      {/* ── Screen Ambient Inner Area ── */}
      <div className="svc-curved-display">
        <div className="svc-clean-card">
          <h3 className="svc-clean-title">Request a Consultation</h3>
          <p className="svc-clean-subtitle">
            1-on-1 session for {activeService} &bull; <strong>Free Strategy Call</strong>
          </p>

          {status.success ? (
            <div className="svc-clean-success">
              <div className="svc-clean-success-icon">✓</div>
              <h4>Query Received!</h4>
              <p>
                Thank you, <strong>{formData.name || 'Partner'}</strong>. Our {activeService} expert will call you within
                24 hours to understand your query and share a recommended plan, timeline and quote.
              </p>
              <div className="svc-clean-success-box">
                {status.leadId && (
                  <div>
                    <strong>Reference ID:</strong> {status.leadId}
                  </div>
                )}
                <div>
                  <strong>Interested plan:</strong> {interestedPlan ? interestedPlan.name : 'Not sure yet (we will advise)'}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%', marginTop: '14px' }}>
                <a
                  className="svc-wa-btn"
                  href={`https://wa.me/919818224995?text=${encodeURIComponent(
                    `Hi Reddington Global, I submitted a query for ${activeService}${status.leadId ? ` (Ref: ${status.leadId})` : ''}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="svc-wa-btn__dot" aria-hidden="true"></span>
                  <span className="svc-wa-btn__text">
                    <strong>Fast-Track on WhatsApp</strong>
                    <small>+91 98182 24995</small>
                  </span>
                  <span className="svc-wa-btn__arrow" aria-hidden="true">→</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    lastSavedSnapshotRef.current = '';
                    leadIdRef.current = getOrCreateSessionId(storageKey, 'lead');
                    setStatus({ loading: false, success: false, error: '', leadId: '' });
                    setFormData({
                      name: '',
                      email: '',
                      phone: '',
                      company: '',
                      businessType: defaultScopeValue,
                      planId: '',
                      requirement: '',
                    });
                  }}
                  className="svc-clean-btn svc-clean-btn-compact"
                >
                  Submit Another Query
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="svc-clean-form">
              {status.error && (
                <div className="svc-clean-alert" role="alert">
                  <strong>Submission Alert:</strong> {status.error}
                </div>
              )}

              {/* Row 1: Name & Phone */}
              <div className="svc-clean-row">
                <input
                  id="svc-name"
                  name="name"
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={formData.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="svc-clean-input"
                />
                <input
                  id="svc-phone"
                  name="phone"
                  type="tel"
                  required
                  placeholder="Phone / WhatsApp *"
                  value={formData.phone}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="svc-clean-input"
                />
              </div>

              {/* Row 2: Email & Business / Company Name */}
              <div className="svc-clean-row">
                <input
                  id="svc-email"
                  name="email"
                  type="email"
                  required
                  placeholder="Email Address *"
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="svc-clean-input"
                />
                <input
                  id="svc-company"
                  name="company"
                  type="text"
                  placeholder={isWebDev ? 'Business / Brand Name' : 'Company / Organization'}
                  value={formData.company}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="svc-clean-input"
                />
              </div>

              {/* Row 3: Business Type / Team Size / Practice Area */}
              <div className="svc-clean-select-wrap svc-clean-full">
                {isWebDev ? (
                  <select
                    id="svc-businessType"
                    name="businessType"
                    value={formData.businessType}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className="svc-clean-input svc-clean-select"
                  >
                    <option value="Clinic / Healthcare">Clinic / Healthcare</option>
                    <option value="Café / Restaurant">Café / Restaurant</option>
                    <option value="Salon / Spa">Salon / Spa</option>
                    <option value="Coaching / Institute">Coaching / Education</option>
                    <option value="Boutique / Fashion">Boutique / Retail</option>
                    <option value="Gym / Fitness">Gym / Fitness</option>
                    <option value="CA / Legal / Consultant">CA / Legal / Advisory</option>
                    <option value="Real Estate">Real Estate</option>
                    <option value="Interior Studio">Interior / Architect</option>
                    <option value="Tech / Startup">Tech / Startup</option>
                    <option value="Other Business">Other Business</option>
                  </select>
                ) : isPayroll ? (
                  <select
                    id="svc-businessType"
                    name="businessType"
                    value={formData.businessType}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className="svc-clean-input svc-clean-select"
                  >
                    <option value="Upto 10 Employees">Upto 10 Employees</option>
                    <option value="More than 10 Employees">More than 10 Employees</option>
                  </select>
                ) : (
                  <select
                    id="svc-businessType"
                    name="businessType"
                    aria-label={`Select ${activeService} service`}
                    value={formData.businessType}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className="svc-clean-input svc-clean-select"
                  >
                    {pageServiceOptions.map((optionLabel) => (
                      <option key={optionLabel} value={optionLabel}>
                        {optionLabel}
                      </option>
                    ))}
                  </select>
                )}
                <span className="svc-clean-arrow" aria-hidden="true">▾</span>
              </div>

              {/* Row 4: Interested plan (optional) */}
              {plans.length > 0 && (
                <div className="svc-clean-full">
                  <span className="svc-plan-picker__label">Interested in (optional)</span>
                  <div className="svc-plan-picker" role="radiogroup" aria-label="Interested plan">
                    {[...plans, { id: '', name: 'Not sure', notSure: true }].map((plan) => (
                      <button
                        key={plan.id || 'not-sure'}
                        type="button"
                        role="radio"
                        aria-checked={formData.planId === plan.id}
                        className={`svc-plan-picker__opt${formData.planId === plan.id ? ' is-active' : ''}`}
                        onClick={() => setFormData((prev) => ({ ...prev, planId: plan.id }))}
                      >
                        {plan.isPopular && <span className="svc-plan-picker__flag">Popular</span>}
                        <span className="svc-plan-picker__name">{plan.name}</span>
                        <span className="svc-plan-picker__price">
                          {plan.notSure ? 'We advise' : plan.startingAt ? `From ${getPlanPriceLabel(plan)}` : 'Custom'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Row 5: User Query / Requirements */}
              <textarea
                id="svc-requirement"
                name="requirement"
                rows={3}
                maxLength={2000}
                required
                placeholder={
                  isWebDev
                    ? 'What would you like to query? (e.g. 5 pages, logo ready, need bookings) *'
                    : isPayroll
                    ? 'What would you like to query? (e.g. 8 staff, salary cycle on 1st) *'
                    : 'Describe your query, scope, team size, or timeline *'
                }
                value={formData.requirement}
                onChange={handleChange}
                onBlur={handleBlur}
                className="svc-clean-input svc-clean-textarea svc-clean-full"
              />

              {/* Submit CTA */}
              <button type="submit" disabled={status.loading} className="svc-clean-btn">
                {status.loading ? (
                  <span className="svc-clean-loading">
                    <span className="svc-form-spinner"></span> Submitting Query...
                  </span>
                ) : (
                  'Request a Free Callback ›'
                )}
              </button>

              {/* What happens after submitting: 3-step journey */}
              <ol className="svc-form-steps" aria-label="What happens next">
                <li style={{ '--s': 0 }}>
                  <span className="svc-form-steps__icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
                  </span>
                  <strong>Share query</strong>
                  <small>Takes 30 sec</small>
                </li>
                <li style={{ '--s': 1 }}>
                  <span className="svc-form-steps__icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" /></svg>
                  </span>
                  <strong>Expert call</strong>
                  <small>within 24h</small>
                </li>
                <li style={{ '--s': 2 }}>
                  <span className="svc-form-steps__icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>
                  </span>
                  <strong>Your plan</strong>
                  <small>ETA &amp; quote</small>
                </li>
              </ol>

              <p className="svc-consult-note">
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
                <span>Confidential enquiry · No upfront fee · Clear scope, timeline &amp; quote shared on the call.</span>
              </p>

              {/* Direct WhatsApp Fast-Track */}
              <a
                className="svc-wa-btn"
                href={`https://wa.me/919818224995?text=${encodeURIComponent(
                  `Hi Reddington Global, I have a query about ${activeService}${interestedPlan ? ` (interested in the ${interestedPlan.name} plan)` : ''}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="svc-wa-btn__dot" aria-hidden="true"></span>
                <span className="svc-wa-btn__text">
                  <strong>Prefer WhatsApp?</strong>
                  <small>Chat now · +91 98182 24995</small>
                </span>
                <span className="svc-wa-btn__arrow" aria-hidden="true">→</span>
              </a>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
