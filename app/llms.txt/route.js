import { SERVICES } from '../../lib/services-data';

export const dynamic = 'force-static';

const SITE = 'https://www.reddingtonglobal.com';

/**
 * GET /llms.txt
 * Plain-text summary of the business for AI assistants (llmstxt.org format),
 * built from the same service data as the service pages.
 */
export function GET() {
  const services = SERVICES.map((s) => `- [${s.title}](${SITE}/services/${s.slug}): ${s.tagline.replace(/\*/g, '')}`).join('\n');

  const body = `# Reddington Global

> Reddington Global Consultancy Pvt Ltd is a Gurugram, India based firm offering BPO due diligence & vetting, website development, AI & SaaS solutions, bookkeeping & accountancy, payroll & statutory compliance, digital marketing, and HR consultancy & operations for small and mid-sized businesses.

Every engagement starts with a free 1-on-1 consultation. After the call we recommend a tailored plan, timeline (ETA), and custom quote matched to your scope.

## Services

${services}

## Engagement Model

- Website Development: Basic, Standard, and Premium scopes built by dedicated engineers with 100% source code ownership and custom timelines.
- Payroll & Statutory Compliance: Monthly wage calculation, tax deductions (TDS), EPF/ESIC/PT compliance, and net salary balance statements tailored to your headcount.
- Bookkeeping & Accountancy: Monthly ledgers, bank reconciliations, GST/TDS filings, and executive MIS reporting scoped by transaction volume.

## Company

- [About](${SITE}/about)
- [Contact](${SITE}/contact)
- [FAQ](${SITE}/faq)
- [Our Process](${SITE}/process)
- [Privacy Policy](${SITE}/privacy-policy)
- [Terms & Conditions](${SITE}/terms-and-conditions)

## Contact

- Email: sales@reddingtonglobal.com
- Phone / WhatsApp: +91 98182 24995
- Office: Suncity Success Tower, Sector 65, Gurgaon, Haryana 122101, India
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
