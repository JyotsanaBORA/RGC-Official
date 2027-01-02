import { CALLBACK_STAGES } from './lead-status.js';

export const isCallbackStage = (stage) => CALLBACK_STAGES.includes(stage);

/**
 * Normalizes a lead draft / callback submission body for MongoDB storage.
 * Consultation enquiries are free and do not carry pricing/costing fields.
 */
export function buildLeadDraftUpdate(body = {}) {
  const customerPhone = String(body.phone || body.customerPhone || '').trim();
  const customerEmail = String(body.email || body.customerEmail || '').trim().toLowerCase();
  const customerName = String(body.name || body.customerName || '').trim();
  const customerCompany = String(body.company || body.customerCompany || '').trim();
  const service = body.service || 'Strategic Business Consultancy';
  const selectedPackage = body.selectedPackage || body.package || 'Consultation Query';
  const packageId = body.packageId || '';
  const interestedPlan = String(body.interestedPlan || body.notes?.interested_plan || '').slice(0, 120);

  const attr = body.attribution || {};
  const attribution = {
    source: attr.source || body.notes?.utm_source || 'direct',
    medium: attr.medium || body.notes?.utm_medium || 'none',
    campaign: attr.campaign || body.notes?.utm_campaign || 'none',
    content: attr.content || body.notes?.utm_content || '',
    term: attr.term || body.notes?.utm_term || '',
    fbclid: attr.fbclid || body.notes?.fbclid || '',
    gclid: attr.gclid || body.notes?.gclid || '',
    landingPage: attr.landingPage || body.notes?.landing_page || '/',
    referrer: attr.referrer || '',
  };

  return {
    hasValidPhone: customerPhone.replace(/\D/g, '').length >= 7,
    hasValidEmail: customerEmail.includes('@') && customerEmail.includes('.'),
    customerEmail,
    customerPhone,
    service,
    updatePayload: {
      email: customerEmail,
      customerName,
      customerEmail,
      customerPhone,
      customerCompany,
      selectedPackage,
      packageId,
      interestedPlan,
      service,
      customer: {
        name: customerName,
        email: customerEmail,
        phone: customerPhone,
        company: customerCompany,
      },
      notes: {
        ...(body.notes || {}),
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        company: customerCompany,
        selected_package: selectedPackage,
        interested_plan: interestedPlan,
        lead_stage: body.notes?.lead_stage || 'abandoned_in_form',
      },
      attribution,
      status: 'abandoned',
      failureReason: body.failureReason || 'Left in enquiry form before submitting',
    },
  };
}
