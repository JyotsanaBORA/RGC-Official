#!/usr/bin/env node

/**
 * Run the sales, leads & traffic performance report on demand.
 * The cron scheduler sends it automatically every Monday and Thursday.
 *
 *   npm run report                          email the last 3 days to the usual recipients
 *   npm run report -- --days=7              cover the last 7 days instead
 *   npm run report -- --to=you@example.com  send only to these addresses (comma-separated)
 *   npm run report -- --preview=report.html write the email to a file instead of sending it
 */

const fs = require('fs');
const path = require('path');

// Manually load .env.local if running in standalone mode outside Next.js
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

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=');

async function run() {
  const days = Number(arg('days') || 3);
  const preview = arg('preview');
  const to = arg('to')?.split(',').map((s) => s.trim()).filter(Boolean);

  const { generatePerformanceReport } = await import('../lib/reports/performanceReport.js');
  const result = await generatePerformanceReport({ days, sendEmail: !preview, customRecipients: to });

  console.log(`✅ Performance report for ${result.period.label}`);
  console.log('- Sales:', result.sales);
  console.log('- Traffic:', result.traffic);
  console.log('- Search:', result.search);

  if (preview) {
    fs.writeFileSync(preview, result.html);
    console.log(`- Preview written to ${path.resolve(preview)} (not emailed)`);
  } else {
    console.log('- Email:', result.emailResult);
  }
  process.exit(0);
}

run().catch((err) => {
  console.error('❌ Performance report failed:', err);
  process.exit(1);
});
