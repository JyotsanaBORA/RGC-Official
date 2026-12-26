import { connectDB } from './mongodb.js';
import Order from '../models/Order.js';
import { sendBookingReminderEmail } from './email.js';
import { isLandingPageLead, isHomepageCallback } from './lead-status.js';

/**
 * Follow-up emails to unpaid leads. Each person (matched by email or phone across all their
 * bookings) gets at most ONE: either the instant "payment incomplete" notice when a payment
 * fails, or a booking reminder 1 hour after they stopped without paying.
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

/** Every booking made by the same person as `order`, matched by email (any case) or the last 10 phone digits. */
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
 * True when this person already got a follow-up email on another booking,
 * so the "payment incomplete" notice for `order` should be skipped.
 */
export async function personAlreadyEmailed(order) {
  const orders = await personOrders(order);
  return orders.some((o) => o.orderId !== order.orderId && wasEmailed(o));
}

/**
 * Mark the "payment incomplete" notice for this booking as sent and return true,
 * unless it was already sent or the person already got a follow-up email on another booking.
 */
export async function claimRejectionNotice(orderId) {
  const order = await Order.findOneAndUpdate(
    { orderId, rejectionSent: { $ne: true } },
    { $set: { rejectionSent: true } },
    { returnDocument: 'after' }
  ).lean();
  return Boolean(order) && !(await personAlreadyEmailed(order));
}

/**
 * Send the booking reminder to leads that stopped without paying at least 1 hour ago.
 * Safe to run often: each booking is checked once, and each person is emailed at most once.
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
    // Claim the booking so a second scheduler run never processes it again
    const claimed = await Order.findOneAndUpdate(
      { _id: order._id, reminderCheckedAt: null },
      { $set: { reminderCheckedAt: now } },
      { timestamps: false }
    );
    if (!claimed) continue;
    result.checked += 1;

    // Ad landing pages offer a free callback, not the ₹99 booking this email is about
    if (isLandingPageLead(order)) {
      skip('ad landing page');
      continue;
    }

    // Revamped homepage callbacks also offer a free callback without ₹99 payment
    if (isHomepageCallback(order)) {
      skip('homepage callback');
      continue;
    }

    const email = emailOf(order);
    if (!email) {
      skip('no email');
      continue;
    }

    const orders = await personOrders(order);
    if (orders.some((o) => o.status === 'paid')) {
      skip('already paid');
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
        // Leave no record of a reminder that never arrived; the booking stays checked, so it is not retried
        await Order.updateOne({ _id: order._id }, { $unset: { reminderSentAt: 1 } }, { timestamps: false });
        skip('send failed');
      }
    }
  }

  return result;
}
