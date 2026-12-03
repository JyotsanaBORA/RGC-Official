'use client';
import React, { useState } from 'react';
import { trackLeadSubmission } from '../../lib/analytics/events';

export default function VettingForm() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    companyName: '',
    email: '',
    phone: '',
    role: 'Client',
    project: '',
    contactTime: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    trackLeadSubmission({
      form_name: 'vetting_enquiry',
      service_requested: `Vendor & Client Vetting - ${formData.role}`,
      company: formData.companyName,
      amount: 99,
    });
    const subject = encodeURIComponent(`Vetting Enquiry (${formData.role}): ${formData.companyName}`);
    const body = encodeURIComponent(
      `Name: ${formData.name}\n` +
      `Company: ${formData.companyName}\n` +
      `Email: ${formData.email}\n` +
      `Phone: ${formData.phone}\n` +
      `I am a: ${formData.role}\n` +
      `Preferred Contact Time: ${formData.contactTime}\n\n` +
      `About the Project:\n${formData.project}`
    );
    window.location.href = `mailto:sales@reddingtonglobal.com?subject=${subject}&body=${body}`;
    setSubmitted(true);
  };

  return (
    <div className="vetting-form-container" id="partner-form">
      <div className="ct-form-header">
        <p className="ct-form-header__eyebrow">Vetting Enquiry</p>
        <h3 className="ct-form-header__title">Request a Call</h3>
        <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '14px', marginTop: '6px' }}>
          Your details stay confidential. We reply within one business day.
        </p>
        <div className="ct-form-header__rule" aria-hidden="true"></div>
      </div>

      {submitted ? (
        <div className="vetting-success-state" style={{ textAlign: 'center', padding: '36px 20px' }}>
          <div style={{ fontSize: '42px', marginBottom: '12px' }}>✓</div>
          <h4 style={{ fontSize: '22px', color: '#F6D97E', marginBottom: '8px' }}>Enquiry Received</h4>
          <p style={{ color: 'rgba(255,255,255,0.8)', maxWidth: '440px', margin: '0 auto' }}>
            Thank you. Our team will call you within one business day to understand your project.
          </p>
          <button
            type="button"
            className="btn btn--gold btn--sm"
            style={{ marginTop: '20px' }}
            onClick={() => setSubmitted(false)}
          >
            Submit Another Enquiry
          </button>
        </div>
      ) : (
        <form className="ct-form" onSubmit={handleSubmit}>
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
            <button type="submit" className="btn btn--gold">
              Request a Call →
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
