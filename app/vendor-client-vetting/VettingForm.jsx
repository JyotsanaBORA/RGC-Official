'use client';
import React, { useState, useRef, useEffect } from 'react';
import { trackLeadSubmission, trackMetaEvent, trackLinkedInConversion } from '../../lib/analytics/events';
import { getAttributionData } from '../../lib/analytics/attribution';
import { getOrCreateSessionId, clearSessionId } from '../../lib/draft-client';

const VETTING_LEAD_STORAGE_KEY = 'rg_vetting_lead_id';

export default function VettingForm() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedLeadId, setSubmittedLeadId] = useState('');
  const leadIdRef = useRef(null);
  const [formData, setFormData] = useState({
    name: '',
    companyName: '',
    email: '',
    phone: '',
    role: 'Client',
    project: '',
    contactTime: '',
  });

  useEffect(() => {
    leadIdRef.current = getOrCreateSessionId(VETTING_LEAD_STORAGE_KEY, 'lead');
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');

    const leadId = leadIdRef.current || getOrCreateSessionId(VETTING_LEAD_STORAGE_KEY, 'lead');
    const payload = {
      leadId,
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      company: formData.companyName,
      service: 'Vendor & Client Vetting',
      selectedPackage: `Vendor & Client Vetting (${formData.role})`,
      packageId: 'vetting-callback',
      attribution: getAttributionData(),
      failureReason: `Callback requested via Vendor & Client Vetting (${formData.role})`,
      notes: {
        message: `Role: ${formData.role}\nPreferred Time: ${formData.contactTime || 'Any'}\nProject:\n${formData.project}`,
        lead_source: 'rgc_vetting_page',
        form_source: 'vetting_page',
        lead_stage: 'contact_callback_submitted',
      },
    };

    try {
      const res = await fetch('/api/lead-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSubmitting(false);
        setSubmitError(json.error || 'Could not submit your vetting enquiry. Please try again.');
        return;
      }

      const confirmedLeadId = json.leadId || leadId;
      trackLeadSubmission({
        form_name: 'vetting_enquiry',
        service_requested: `Vendor & Client Vetting - ${formData.role}`,
        company: formData.companyName,
        linkedinConversionKey: 'vettingLead',
      });
      trackMetaEvent('Schedule', {
        content_name: `Vendor & Client Vetting - ${formData.role}`,
        lead_id: confirmedLeadId,
      });
      trackLinkedInConversion('vettingSchedule');
      clearSessionId(VETTING_LEAD_STORAGE_KEY);
      leadIdRef.current = null;
      setSubmittedLeadId(confirmedLeadId);
      setSubmitting(false);
      setSubmitted(true);
    } catch {
      setSubmitting(false);
      setSubmitError('Network error. Please retry or call +91 98182 24995.');
    }
  };

  const mailtoHref = `mailto:sales@reddingtonglobal.com?subject=${encodeURIComponent(
    `Vetting Enquiry (${formData.role}): ${formData.companyName}`
  )}&body=${encodeURIComponent(
    `Name: ${formData.name}\nCompany: ${formData.companyName}\nEmail: ${formData.email}\nPhone: ${formData.phone}\nI am a: ${formData.role}\nPreferred Contact Time: ${formData.contactTime}\n\nAbout the Project:\n${formData.project}`
  )}`;

  return (
    <div className="vetting-form-container" id="partner-form">
      <div className="ct-form-header">
        <p className="ct-form-header__eyebrow">Vetting Enquiry</p>
        <h3 className="ct-form-header__title">Request a Call</h3>
        <p className="ct-form-header__sub">
          Your details stay confidential. We reply within one business day.
        </p>
        <div className="ct-form-header__rule" aria-hidden="true"></div>
      </div>

      {submitted ? (
        <div className="vetting-success-state">
          <div className="vetting-success-icon" aria-hidden="true">✓</div>
          <h4 className="vetting-success-title">Enquiry Received</h4>
          <p className="vetting-success-desc">
            Thank you. Our team has logged your request{submittedLeadId ? ` (${submittedLeadId})` : ''} and will call you within one business day.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <a href={mailtoHref} className="btn btn--ghost btn--sm">
              Open in Email App →
            </a>
            <button
              type="button"
              className="btn btn--gold btn--sm vetting-success-btn"
              onClick={() => {
                leadIdRef.current = getOrCreateSessionId(VETTING_LEAD_STORAGE_KEY, 'lead');
                setSubmittedLeadId('');
                setFormData({
                  name: '',
                  companyName: '',
                  email: '',
                  phone: '',
                  role: 'Client',
                  project: '',
                  contactTime: '',
                });
                setSubmitted(false);
              }}
            >
              Submit Another Enquiry
            </button>
          </div>
        </div>
      ) : (
        <form className="ct-form" onSubmit={handleSubmit}>
          {submitError && (
            <div className="rg-v2-form__error" role="alert" style={{ marginBottom: '12px' }}>
              <strong>Submission Alert:</strong> {submitError}
            </div>
          )}
          <div className="ct-form__row">
            <div className="ff">
              <input id="vtName" name="name" type="text" placeholder=" " required value={formData.name} onChange={handleChange} />
              <label htmlFor="vtName">Name *</label>
              <span className="ff__bar"></span>
            </div>

            <div className="ff">
              <input id="vtCompany" name="companyName" type="text" placeholder=" " required value={formData.companyName} onChange={handleChange} />
              <label htmlFor="vtCompany">Company *</label>
              <span className="ff__bar"></span>
            </div>
          </div>

          <div className="ct-form__row">
            <div className="ff">
              <input id="vtEmail" name="email" type="email" placeholder=" " required value={formData.email} onChange={handleChange} />
              <label htmlFor="vtEmail">Email *</label>
              <span className="ff__bar"></span>
            </div>

            <div className="ff">
              <input id="vtPhone" name="phone" type="tel" placeholder=" " required value={formData.phone} onChange={handleChange} />
              <label htmlFor="vtPhone">Phone *</label>
              <span className="ff__bar"></span>
            </div>
          </div>

          <div className="ct-form__row">
            <div className="ff ct-form__select-wrap">
              <select id="vtRole" name="role" value={formData.role} onChange={handleChange}>
                <option value="Client">Client</option>
                <option value="Vendor">Vendor</option>
                <option value="Both">Both</option>
              </select>
              <label htmlFor="vtRole">I am a</label>
              <span className="ff__bar"></span>
            </div>

            <div className="ff">
              <input id="vtTime" name="contactTime" type="text" placeholder=" " value={formData.contactTime} onChange={handleChange} />
              <label htmlFor="vtTime">Preferred Contact Time</label>
              <span className="ff__bar"></span>
            </div>
          </div>

          <div className="ff ff--textarea">
            <textarea id="vtProject" name="project" rows={4} placeholder=" " required value={formData.project} onChange={handleChange} />
            <label htmlFor="vtProject">Tell us about the project *</label>
            <span className="ff__bar"></span>
          </div>

          <div style={{ display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap', marginTop: '10px' }}>
            <button type="submit" disabled={submitting} className="btn btn--gold">
              {submitting ? 'Submitting Enquiry...' : 'Request a Call →'}
            </button>
            <a href="tel:+919818224995" className="btn btn--ghost btn--sm">
              Call +91 98182 24995
            </a>
          </div>
        </form>
      )}
    </div>
  );
}
