import { connectDB } from './mongodb.js';
import Order from '../models/Order.js';
import { sendBookingReminderEmail } from './email.js';
import {
  isLandingPageLead,
  isHomepageCallback,
  isServiceCallback,
  isContactCallback,
  isCallbackRequest,
} from './lead-status.js';

/**
 * Follow-up emails to abandoned form drafts. Each person (matched by email or phone across all
 * their records) gets at most ONE reminder 1 hour after they stopped without submitting.
 */

const HOUR_MS = 60 * 60 * 1000;
// Wait this long after the lead's last activity before reminding
const REMINDER_DELAY_MS = 1 * HOUR_MS;
// Only remind recent leads, so older leads are never emailed out of the blue
const REMINDER_MAX_AGE_MS = 6 * HOUR_MS;
// Call statuses that mean the team has not reached them yet; anything else means a person is handling it
const UNHANDLED_CALL_STATUSES = ['pending', 'no_answer'];

const emailOf = (o) => (o.customerEmail || o.email || o.customer?.email || '').trim();
const phoneOf = (o) => (o.customerPhone || o.customer?.phone || '').replace(/\D/g, '').slice(-10);
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Every record made by the same person as `order`, matched by email (any case) or the last 10 phone digits. */
async function personOrders(order) {
  const email = emailOf(order);
  const phone = phoneOf(order);
  const or = [];
  if (email) {
    const re = new RegExp(`^${escapeRegex(email)}$`, 'i');
    or.push({ customerEmail: re }, { email: re }, { 'customer.email': re });
  }
  if (phone.length === 10) {
    // Stored numbers may contain spaces, dashes or +91, so allow anything between the digits
    const re = new RegExp(`${phone.split('').join('\\D*')}\\D*$`);
    or.push({ customerPhone: re }, { 'customer.phone': re });
  }
  return or.length ? Order.find({ $or: or }).lean() : [order];
}

const wasEmailed = (o) => o.rejectionSent || o.reminderSentAt;

/**
 * Returns a skip reason string if `order` is already a submitted callback (or ad lead), else null.
 */
export function getCallbackSkipReason(order) {
  if (isLandingPageLead(order)) return 'ad landing page';
  if (isHomepageCallback(order)) return 'homepage callback';
  if (isServiceCallback(order)) return 'service callback';
  if (isContactCallback(order)) return 'contact callback';
  if (isCallbackRequest(order)) return 'callback request';
  return null;
}

/**
 * Send the one-time reminder to leads that stopped without submitting at least 1 hour ago.
 * Safe to run often: each record is checked once, and each person is emailed at most once.
 */
export async function sendDueBookingReminders({ now = new Date() } = {}) {
  const db = await connectDB();
  if (!db) return { checked: 0, sent: 0, skipped: {} };

  const due = await Order.find({
    status: { $in: ['abandoned', 'created'] },
    createdAt: { $gte: new Date(now - REMINDER_MAX_AGE_MS) },
    updatedAt: { $lte: new Date(now - REMINDER_DELAY_MS) },
    reminderCheckedAt: null,
  })
    .sort({ createdAt: 1 })
    .lean();

  const result = { checked: 0, sent: 0, skipped: {} };
  const skip = (reason) => {
    result.skipped[reason] = (result.skipped[reason] || 0) + 1;
  };

  for (const order of due) {
    // Claim the record so a second scheduler run never processes it again
    const claimed = await Order.findOneAndUpdate(
      { _id: order._id, reminderCheckedAt: null },
      { $set: { reminderCheckedAt: now } },
      { timestamps: false }
    );
    if (!claimed) continue;
    result.checked += 1;

    const skipReason = getCallbackSkipReason(order);
    if (skipReason) {
      skip(skipReason);
      continue;
    }

    const email = emailOf(order);
    if (!email) {
      skip('no email');
      continue;
    }

    const orders = await personOrders(order);
    if (orders.some((o) => o.status === 'paid' || isCallbackRequest(o))) {
      skip('already submitted');
    } else if (orders.some((o) => wasEmailed(o))) {
      skip('already emailed');
    } else if (orders.some((o) => !UNHANDLED_CALL_STATUSES.includes(o.callStatus || 'pending'))) {
      skip('team is handling');
    } else {
      await Order.updateOne({ _id: order._id }, { $set: { reminderSentAt: now } }, { timestamps: false });
      const res = await sendBookingReminderEmail({
        order,
        customer: { name: order.customerName || order.customer?.name, email },
      });
      if (res.success) {
        result.sent += 1;
      } else {
        // Leave no record of a reminder that never arrived; the record stays checked, so it is not retried
        await Order.updateOne({ _id: order._id }, { $unset: { reminderSentAt: 1 } }, { timestamps: false });
        skip('send failed');
      }
    }
  }

  return result;
}
