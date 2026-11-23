#!/usr/bin/env node

/**
 * Reddington Global — Daily 10:00 AM IST Cron Scheduler Daemon
 *
 * Runs as a persistent companion service alongside Next.js under PM2:
 * pm2 start scripts/cron-scheduler.js --name "reddington-cron"
 *
 * Automatically triggers the daily 24-hour leads report every day at exactly 10:00 AM IST (Asia/Kolkata),
 * the sales, leads & traffic performance report every Monday and Thursday at 10:30 AM IST,
 * and a one-time booking reminder email to unpaid leads (checked every 15 minutes).
 */

const fs = require('fs');
const path = require('path');

// Manually load .env.local
const envPath = path.resolve(__dirname, '../.env.local');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
      const idx = trimmed.indexOf('=');
      const key = trimmed.substring(0, idx).trim();
      const val = trimmed.substring(idx + 1).trim().replace(/^["']|["']$/g, '');
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  });
}

let isRunning = false;
let lastRunDate = '';

async function triggerDailyReport() {
  if (isRunning) return;
  isRunning = true;
  console.log(`\n======================================================`);
  console.log(`[${new Date().toISOString()}] 🚀 Triggering Scheduled 10:00 AM IST Report...`);
  console.log(`======================================================`);

  try {
    const { generateDailyLeadsReport } = await import('../lib/reports/dailyLeadsReport.js');
    const result = await generateDailyLeadsReport({ sendEmail: true });

    console.log(`✅ [${new Date().toISOString()}] Daily Leads Report Completed Successfully:`);
    console.log(`- Total Leads: ${result.leadCount}`);
    console.log(`- Paid Bookings: ${result.metrics.paid} (₹${result.metrics.revenue})`);
    console.log(`- Left in Form: ${result.metrics.abandoned}`);
    console.log(`- Failed Payments: ${result.metrics.failed}`);
    console.log(`- Recipients: ${result.recipients.join(', ')}`);
    console.log(`- Email Status:`, result.emailResult);
  } catch (err) {
    console.error(`❌ [${new Date().toISOString()}] Error in scheduled report:`, err);
  } finally {
    isRunning = false;
  }
}

// Performance report days (0 = Sunday). Each report covers the full days since the previous one:
// Monday covers Thursday–Sunday (4 days), Thursday covers Monday–Wednesday (3 days).
const PERFORMANCE_REPORT_WEEKDAYS = [1, 4];
let lastPerformanceRunDate = '';

async function triggerPerformanceReport(weekday) {
  const idx = PERFORMANCE_REPORT_WEEKDAYS.indexOf(weekday);
  const prevWeekday = PERFORMANCE_REPORT_WEEKDAYS[(idx - 1 + PERFORMANCE_REPORT_WEEKDAYS.length) % PERFORMANCE_REPORT_WEEKDAYS.length];
  const days = (weekday - prevWeekday + 7) % 7 || 7;

  console.log(`[${new Date().toISOString()}] 📈 Triggering performance report (last ${days} days)...`);
  try {
    const { generatePerformanceReport } = await import('../lib/reports/performanceReport.js');
    const result = await generatePerformanceReport({ days, sendEmail: true });
    console.log(`✅ Performance report for ${result.period.label}:`, result.sales);
    console.log('- Traffic:', result.traffic, '- Search:', result.search);
    console.log('- Email Status:', result.emailResult);
  } catch (err) {
    console.error(`❌ [${new Date().toISOString()}] Error in performance report:`, err);
  }
}

// Booking reminders: one email to leads who stopped without paying (see lib/lead-followup.js)
const REMINDER_INTERVAL_MS = 15 * 60 * 1000;
let lastReminderRun = 0;
let remindersRunning = false;

async function triggerBookingReminders() {
  if (remindersRunning) return;
  remindersRunning = true;
  try {
    const { sendDueBookingReminders } = await import('../lib/lead-followup.js');
    const result = await sendDueBookingReminders();
    if (result.checked) {
      console.log(`[${new Date().toISOString()}] 📧 Booking reminders: ${result.sent} sent, skipped:`, result.skipped);
    }
  } catch (err) {
    console.error(`❌ [${new Date().toISOString()}] Error sending booking reminders:`, err);
  } finally {
    remindersRunning = false;
  }
}

function checkSchedule() {
  if (Date.now() - lastReminderRun >= REMINDER_INTERVAL_MS) {
    lastReminderRun = Date.now();
    triggerBookingReminders();
  }

  // Get current Indian Standard Time (IST)
  const istFormatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = istFormatter.formatToParts(new Date());
  const map = {};
  parts.forEach((p) => {
    map[p.type] = p.value;
  });

  const todayStr = `${map.year}-${map.month}-${map.day}`;
  const hour = parseInt(map.hour, 10);
  const minute = parseInt(map.minute, 10);

  // Trigger at 10:00 AM IST
  if (hour === 10 && minute === 0 && lastRunDate !== todayStr) {
    lastRunDate = todayStr;
    triggerDailyReport();
  }

  // Trigger the performance report at 10:30 AM IST on report days
  const weekday = new Date(`${todayStr}T00:00:00Z`).getUTCDay();
  if (PERFORMANCE_REPORT_WEEKDAYS.includes(weekday) && hour === 10 && minute === 30 && lastPerformanceRunDate !== todayStr) {
    lastPerformanceRunDate = todayStr;
    triggerPerformanceReport(weekday);
  }
}

console.log('------------------------------------------------------------');
console.log('🕒 Reddington Global Lead Report Cron Daemon Initialized');
console.log('⏰ Scheduled to run daily at 10:00 AM IST (Asia/Kolkata)');
console.log('📈 Performance report: Monday & Thursday at 10:30 AM IST');
console.log('📧 Booking reminders to unpaid leads: checked every 15 minutes');
console.log('👥 Recipients: Jyotsana Bora, Vishal Bora, sales@reddingtonglobal.com');
console.log('------------------------------------------------------------');

// Check every 25 seconds for the 10:00 AM IST mark
setInterval(checkSchedule, 25000);
checkSchedule();
