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
