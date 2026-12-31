/**
 * Shared client helpers for low-noise, exit-safe partial form draft capture.
 */

export function hasDraftContact(phone = '', email = '') {
  const cleanPhone = String(phone || '').replace(/\D/g, '');
  const cleanEmail = String(email || '').trim();
  return cleanPhone.length >= 7 || (cleanEmail.includes('@') && cleanEmail.includes('.'));
}

export function getOrCreateSessionId(storageKey, prefix) {
  const generate = () => `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  if (typeof window === 'undefined') return generate();
  try {
    const existing = window.sessionStorage.getItem(storageKey);
    if (existing) return existing;
    const created = generate();
    window.sessionStorage.setItem(storageKey, created);
    return created;
  } catch {
    return generate();
  }
}

export function setSessionId(storageKey, id) {
  if (typeof window === 'undefined' || !id) return;
  try {
    window.sessionStorage.setItem(storageKey, id);
  } catch {}
}

export function clearSessionId(storageKey) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(storageKey);
  } catch {}
}

export function sendDraftBeacon(url, payload) {
  if (typeof navigator === 'undefined' || !navigator.sendBeacon) return false;
  try {
    return navigator.sendBeacon(url, new Blob([JSON.stringify(payload)], { type: 'application/json' }));
  } catch {
    return false;
  }
}

/**
 * Shared draft-save & callback-submit helper used by enquiry forms to avoid duplicated fetch/beacon state.
 */
export async function submitLeadDraft({
  storageKey,
  leadIdRef,
  lastSavedSnapshotRef,
  snapshot,
  payload,
  isFinalSubmit = false,
  beacon = false,
  defaultError = 'Could not save your request. Please try again.',
}) {
  if (!isFinalSubmit && snapshot === lastSavedSnapshotRef.current) {
    return { ok: true, leadId: leadIdRef.current };
  }

  if (!leadIdRef.current) {
    leadIdRef.current = getOrCreateSessionId(storageKey, 'lead');
  }

  lastSavedSnapshotRef.current = snapshot;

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
        setSessionId(storageKey, json.leadId);
      }
      return { ok: true, leadId: json.leadId || leadIdRef.current };
    }

    lastSavedSnapshotRef.current = '';
    return { ok: false, error: json.error || defaultError };
  } catch {
    lastSavedSnapshotRef.current = '';
    return { ok: false, error: 'Network error. Please retry or reach us via WhatsApp.' };
  }
}
