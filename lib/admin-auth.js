import crypto from 'crypto';

export const ADMIN_USER = process.env.ADMIN_USER || 'admin';
export const ADMIN_PASS = process.env.ADMIN_PASS || 'admin@reddington2026';
const SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || 'rgc-admin-super-secret-key-2026';

export function computeAdminAuthToken(username = ADMIN_USER) {
  return crypto.createHmac('sha256', SESSION_SECRET).update(`${username}-rgc-auth`).digest('hex');
}

export function verifyAdminAuth(req) {
  const token = req.cookies?.get?.('rgc_admin_token')?.value;
  if (!token) return false;
  return token === computeAdminAuthToken(ADMIN_USER);
}
