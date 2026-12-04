/**
 * Reddington Global — Service Architecture
 * Categorized into 3 Core Verticals:
 *  1. Vendor Vetting for BPO (BPO Vendor Due Diligence, SLA & Compliance Audits, Client & Buyer Vetting, Floor & Workforce Verification, Contract & Risk Safeguards)
 *  2. Software Development & IT Solutions (SaaS Solutions, Web Development, Digital Marketing & Growth)
 *  3. Bookkeeping & Accounting (Bookkeeping & Accounts, Payroll & Compensation)
 */

export const SERVICE_CATEGORIES = [
  {
    id: 'bpo-vendor-vetting',
    name: 'BPO Due Diligence',
    shortName: 'BPO Due Diligence',
    tagline: 'Two-Sided BPO Due Diligence, Floor Audits & Risk Scoring',
    description:
      'Independent, evidence-based vendor and client vetting for BPO partnerships across India, the US, Canada, and UAE. We verify BPO operational capacity, ISO/SOC compliance, workforce reality, buyer funding, and SLA contract safeguards before you sign.',
    capabilities: [
      'Vendor Due Diligence',
      'SLA & Compliance Audits',
      'Client & Buyer Vetting',
      'Floor & Workforce Checks',
      'Contract & Risk Safeguards',
    ],
  },
  {
    id: 'software-development',
    name: 'Software Development & IT Solutions',
    shortName: 'Software & IT Solutions',
    tagline: 'AI, Web Engineering, Custom APIs, Cloud & Integrations',
    description:
      'Scalable cloud-native digital ecosystems, high-conversion Web & SaaS applications, enterprise AI & automation workflows, custom REST/GraphQL API fabrics, and DevOps cloud hosting.',
    capabilities: [
      'Web Development',
      'AI & Automation',
      'SaaS & Applications',
      'APIs & Integrations',
      'Cloud',
    ],
  },
  {
    id: 'accounting-finance',
    name: 'Bookkeeping & Accounting',
    shortName: 'Bookkeeping & Accounting',
    tagline: 'Audit-Ready Ledgers, Reconciliation, Tax & Financial Reporting',
    description:
      'Pristine financial transparency and zero regulatory penalties. Day-to-day general ledgers, multi-account reconciliations, statutory tax compliance (GST & TDS), and punctual monthly executive reporting.',
    capabilities: [
      'Bookkeeping',
      'Payroll',
      'Reconciliation',
      'Tax Support',
      'Reporting',
    ],
  },
];

export const SERVICES = [
  // ═══════════════════════════════════════════════════════════════════
  // 1. VENDOR VETTING FOR BPO
  // ═══════════════════════════════════════════════════════════════════
  {
    slug: 'bpo-vendor-due-diligence',
    aliases: ['vendor-vetting-bpo', 'bpo-due-diligence', 'vendor-due-diligence'],
    category: 'bpo-vendor-vetting',
    categoryName: 'BPO Due Diligence',
    title: 'BPO Vendor Due Diligence',
    shortTitle: 'Vendor Due Diligence',
    eyebrow: 'BPO Vetting · Legal, Financial & Delivery Verification',
    image: '/assets/img/svc-compliance-opt.webp',
    tagline: 'Independent verification of BPO partners—legal registration, financials, seat capacity, and past client delivery—before you outsource.',
    overview:
      'Outsourcing customer support, sales, or back-office operations to an unverified BPO exposes your brand to sudden walkouts, missed SLAs, and data leaks. We conduct thorough, evidence-backed due diligence on prospective BPO vendors across India, the US, Canada, and Dubai so you shortlist only proven operators.',
    stats: [
      { metric: '360°', label: 'Evidence-Based Risk Score' },
      { metric: '3–5 Days', label: 'Standard Vetting Turnaround' },
      { metric: '4 Markets', label: 'India · US · Canada · UAE' },
    ],
    challengeVsSolution: {
      challenge: 'BPO agencies overpromising seat capacity, hiding shell entities, fabricating client logos, or masking financial instability behind polished pitch decks.',
      solution: 'Direct registry checks, financial health review, unscripted reference interviews with past clients, and side-by-side vendor scorecards.',
      impact: 'Confident BPO partner selection, elimination of bad-fit onboarding failures, and stronger commercial leverage before signing.',
    },
    offerings: [
      { num: '01', title: 'Corporate Registry & Ownership Verification', desc: 'Confirm legal incorporation, GST/EIN/trade license status, beneficial owners, and active litigation or regulatory flags.' },
      { num: '02', title: 'Financial Health & Runway Assessment', desc: 'Review revenue stability, payroll continuity risk, creditor exposure, and ability to sustain multi-month ramp cycles.' },
      { num: '03', title: 'Past Client Reference Verification', desc: 'Independent outreach to current and former clients to verify actual FCR, CSAT, AHT, and attrition performance.' },
      { num: '04', title: 'Side-by-Side BPO Vendor Benchmarking', desc: 'Compare 2 to 5 shortlisted BPO vendors across capability, pricing transparency, attrition, and security controls.' },
      { num: '05', title: 'Key-Person & Leadership Dependency Review', desc: 'Assess tenure and depth of floor directors, QA leads, and operations managers running your account day to day.' },
      { num: '06', title: 'Clear Scored Verdict Report', desc: 'Receive a concise executive verdict—Verified, Verified with Conditions, or Not Recommended—backed by source proof.' },
    ],
    slas: [
      { metric: '3–5 Days', label: 'Vetting Report Delivery', detail: 'Decision-ready vendor scorecard delivered before contract sign-off.' },
      { metric: '100%', label: 'Independent & Unbiased', detail: 'Zero referral fees or commissions accepted from any BPO vendor.' },
      { metric: 'NDA', label: 'Confidential by Default', detail: 'Sensitive company and deal records protected under strict NDA.' },
    ],
    faqs: [
      {
        q: 'Why hire Reddington Global instead of relying on a BPO vendor’s own references?',
        a: 'Vendors naturally provide cherry-picked references. We combine registry filings, compliance proof, infrastructure verification, and independent reference checks to surface hidden red flags before you migrate live customer queues.',
      },
      {
        q: 'Can you compare multiple shortlisted BPO vendors side by side?',
        a: 'Yes. We frequently evaluate 2 to 5 competing BPO proposals on the same scoring rubric so your leadership team can see true operational depth—not just the lowest hourly rate.',
      },
      {
        q: 'Which geographies do you cover for BPO vendor vetting?',
        a: 'We vet BPOs and outsourcing buyers across India (Gurugram, Noida, Bengaluru, Pune, Hyderabad, Mohali), the United States, Canada, and Dubai (UAE).',
      },
      {
        q: 'What is covered in the ₹99 BPO Vetting Consultation?',
        a: 'We review the BPO process you plan to outsource (or the partner you are evaluating), recommend the right vetting scope, and confirm exact timelines and pricing in writing before any work begins.',
      },
    ],
  },
  {
    slug: 'bpo-sla-compliance-audits',
    aliases: ['bpo-compliance-audit', 'sla-compliance-audits'],
    category: 'bpo-vendor-vetting',
    categoryName: 'BPO Due Diligence',
    title: 'BPO SLA & Compliance Audits',
    shortTitle: 'SLA & Compliance Audits',
    eyebrow: 'BPO Vetting · Security, ISO/SOC & Dialer Governance',
    image: '/assets/img/svc-performance-opt.webp',
    tagline: 'Audit ISO 27001, SOC 2, GDPR/HIPAA readiness, clean-desk controls, and SLA telemetry of your BPO partner.',
    overview:
      'In voice, chat, fintech, healthcare, and back-office outsourcing, a single data breach or unverified compliance certificate can halt your entire operation. We audit your BPO partner’s security posture, certifications, telephony/CRM permissions, and SLA reporting integrity.',
    stats: [
      { metric: '100%', label: 'Certification Source Checks' },
      { metric: 'Zero-Trust', label: 'Endpoint & Clean-Desk Audit' },
      { metric: 'Real-Time', label: 'SLA Telemetry Validation' },
    ],
    challengeVsSolution: {
      challenge: 'Expired ISO certificates, shared agent logins, personal phones on the floor, and inflated SLA reports that hide dropped calls or delayed tickets.',
      solution: 'Hands-on audit of security certifications, network segmentation, clean-desk enforcement, dialer CDR logs, and QA calibration records.',
      impact: 'Audit-ready outsourcing governance, reduced regulatory exposure, and accurate visibility into true vendor SLA performance.',
    },
    offerings: [
      { num: '01', title: 'ISO 27001, SOC 2 & PCI-DSS Verification', desc: 'Authenticate scope, validity dates, and issuing registrar of every security and privacy certificate claimed by the vendor.' },
      { num: '02', title: 'Clean-Desk & Endpoint Security Inspection', desc: 'Verify USB lockdowns, screen-capture restrictions, VPN/VDI enforcement, and physical floor access controls.' },
      { num: '03', title: 'Dialer & Ticketing Telemetry Audit', desc: 'Cross-check raw call detail records (CDR), abandonment rates, and CRM ticket logs against monthly vendor SLA invoices.' },
      { num: '04', title: 'Data Privacy & Cross-Border Readiness', desc: 'Evaluate GDPR, HIPAA, DPDP (India), and NDA adherence across customer PII handling and call recording storage.' },
      { num: '05', title: 'Business Continuity & Disaster Recovery Check', desc: 'Test backup ISP redundancy, power UPS/DG capacity, and work-from-home failover protocols.' },
      { num: '06', title: 'Remediation Checklist & Conditional Sign-Off', desc: 'Provide specific technical and policy fixes required before granting production access to your CRM or customer data.' },
    ],
    slas: [
      { metric: '36-Point', label: 'Security & SLA Checklist', detail: 'Structured verification across physical, technical, and reporting controls.' },
      { metric: 'Raw Log', label: 'Telemetry Reconciliation', detail: 'Spot-checking vendor SLA claims directly against raw system exports.' },
      { metric: 'Quarterly', label: 'Ongoing Re-Audit Option', detail: 'Periodic compliance spot-checks after launch to prevent drift.' },
    ],
    faqs: [
      {
        q: 'Do you check whether a BPO’s ISO 27001 or SOC 2 certificate actually covers our process?',
        a: 'Yes. Many BPOs show a certificate limited to an unrelated office or legacy team. We verify scope, site address, validity window, and registrar authenticity.',
      },
      {
        q: 'Can you audit an existing BPO vendor we are already working with?',
        a: 'Yes. Clients frequently engage us when SLA reports look good on paper while end-customer CSAT or conversion drops—we reconcile raw dialer/CRM logs against billed performance.',
      },
      {
        q: 'What is discussed during the ₹99 Compliance Audit Consultation?',
        a: 'We review your industry compliance requirements (fintech, healthcare, SaaS, e-commerce), the BPO’s current setup, and outline a tailored security & SLA audit plan.',
      },
    ],
  },
  {
    slug: 'bpo-client-vetting',
    aliases: ['client-vetting-bpo', 'bpo-buyer-vetting'],
    category: 'bpo-vendor-vetting',
    categoryName: 'BPO Due Diligence',
    title: 'BPO Client & Buyer Vetting',
    shortTitle: 'Client & Buyer Vetting',
    eyebrow: 'BPO Vetting · Protect Your Floor From Bad-Fit Buyers',
    image: '/assets/img/svc-sales-opt.webp',
    tagline: 'Verify prospective outsourcing buyers for funding, payment history, scope clarity, and realistic SLAs before hiring agents.',
    overview:
      'BPO centers often lose lakhs hiring and training dedicated seats for overseas clients whose campaigns stall, refuse to pay invoices, or shift KPIs mid-month. We vet prospective buyers on your behalf—checking corporate legitimacy, funding, payment track record, and campaign viability—before you commit floor capacity.',
    stats: [
      { metric: 'Zero', label: 'Unpaid Seat Surprises' },
      { metric: '2-Sided', label: 'Buyer & Campaign Readiness' },
      { metric: '48–72h', label: 'Express Buyer Check' },
    ],
    challengeVsSolution: {
      challenge: 'Opaque overseas brokers, unfunded startups promising 50-seat ramps, unclear dialer/lead supply, and slow or disputed cross-border invoice payments.',
      solution: 'Independent legal, credit, leadership, and past-vendor reference checks on the buying company plus campaign feasibility review.',
      impact: 'Protected operating margins, reliable monthly invoicing, and stronger seat utilization across your BPO floor.',
    },
    offerings: [
      { num: '01', title: 'Buyer Legal Entity & Signatory Check', desc: 'Verify registered company status in the US, UK, Canada, UAE, or India and confirm contract signatory authority.' },
      { num: '02', title: 'Funding, Credit & Payment Behaviour', desc: 'Assess financial backing, prior vendor payment track record, and red flags for delayed or disputed retainers.' },
      { num: '03', title: 'Campaign & Lead-Flow Realism Review', desc: 'Validate whether promised call/ticket volumes, target CPAs, and ramp schedules are operationally realistic.' },
      { num: '04', title: 'Broker vs. Direct Client Verification', desc: 'Identify undisclosed intermediaries or sub-contracting chains that inflate risk and squeeze margins.' },
      { num: '05', title: 'Advance Deposit & Milestone Structuring', desc: 'Recommend safe seat deposits, bi-weekly billing triggers, and minimum seat-lock clauses before onboarding.' },
      { num: '06', title: 'Independent BPO Readiness Seal', desc: 'Optionally pair buyer vetting with your own verified BPO profile to close larger enterprise buyers faster.' },
    ],
    slas: [
      { metric: '48–72h', label: 'Fast Buyer Turnaround', detail: 'Verify overseas prospects before locking agents or signing seat leases.' },
      { metric: '4 Regions', label: 'Cross-Border Coverage', detail: 'Checks across US, Canada, UAE, UK, and Indian corporate registries.' },
      { metric: '100%', label: 'Discreet Inquiry', detail: 'Background & registry checks completed confidentially without tipping off prospects prematurely.' },
    ],
    faqs: [
      {
        q: 'Why should a BPO center vet an overseas client before launching a campaign?',
        a: 'Training and seating a dedicated team requires upfront payroll, telecom, and management investment. Vetting the buyer’s entity, funding, and prior vendor behaviour prevents costly unpaid retainers and sudden campaign cancellations.',
      },
      {
        q: 'Can you spot fake or middleman BPO RFP brokers?',
        a: 'Yes. We verify whether the entity issuing the RFP is the actual end-client with budget authority or an undisclosed intermediary reselling leads without guaranteed payment.',
      },
      {
        q: 'How do we start a Buyer Check?',
        a: 'Book a ₹99 consultation and share the prospective buyer’s company name, domain, and proposed seat/billing structure. We confirm scope and turnaround immediately.',
      },
    ],
  },
  {
    slug: 'bpo-floor-workforce-verification',
    aliases: ['floor-workforce-verification', 'bpo-floor-audit'],
    category: 'bpo-vendor-vetting',
    categoryName: 'BPO Due Diligence',
    title: 'Floor & Workforce Verification',
    shortTitle: 'Floor & Workforce Checks',
    eyebrow: 'BPO Vetting · Live Operations, Attrition & QA Inspection',
    image: '/assets/img/svc-customercare-opt.webp',
    tagline: 'On-site and live virtual inspections of BPO delivery floors, real agent headcount, QA calibration, and attrition rates.',
    overview:
      'Many outsourcing buyers only discover after launch that a "50-seat dedicated floor" is actually 12 shared freelancers working without QA supervision. We verify the physical or hybrid delivery floor, agent headcount, shift coverage, supervisor ratios, and live call/ticket quality.',
    stats: [
      { metric: 'On-Site', label: 'Physical & Virtual Inspections' },
      { metric: 'Real-Time', label: 'Headcount & Shift Audits' },
      { metric: 'QA Score', label: 'Live Call & Ticket Sampling' },
    ],
    challengeVsSolution: {
      challenge: 'Ghost seats, undisclosed subcontracting, high unrecorded agent churn, and uncalibrated QA teams passing poor interactions.',
      solution: 'Unannounced or scheduled floor walkthroughs, payroll/attendance cross-checks, supervisor ratio verification, and blind QA call sampling.',
      impact: 'Verified agent capacity, predictable shift coverage, and consistent customer experience quality.',
    },
    offerings: [
      { num: '01', title: 'Physical Campus & Seat Capacity Inspection', desc: 'Verify real workstations, acoustic booths, redundant power/internet, and biometric floor access in India & partner hubs.' },
      { num: '02', title: 'Headcount & Dedicated-Seat Verification', desc: 'Confirm named agents assigned to your queue are not double-billed across competing client campaigns.' },
      { num: '03', title: 'Attrition & Attendance Trend Audit', desc: 'Review 6-month agent tenure, monthly churn logs, and backup bench strength to prevent sudden coverage drops.' },
      { num: '04', title: 'Supervisor-to-Agent Ratio & Training Review', desc: 'Inspect onboarding curricula, nesting protocols, and team-lead span of control on live shifts.' },
      { num: '05', title: 'Blind QA Call & Ticket Sampling', desc: 'Evaluate real recorded calls, chat transcripts, and email resolutions against your brand voice and accuracy bar.' },
      { num: '06', title: 'Subcontracting & Remote-Agent Detection', desc: 'Confirm work is executed strictly from approved locations rather than unauthorized third-party sub-vendors.' },
    ],
    slas: [
      { metric: '48 Hrs', label: 'Site Inspection Report', detail: 'Photo/evidence-backed floor findings delivered within 48 hours of visit.' },
      { metric: '15:1', label: 'Target Span-of-Control Check', detail: 'Benchmarking supervisor and QA coverage against enterprise standards.' },
      { metric: '100%', label: 'Unbiased Field Audits', detail: 'Executed directly by seasoned BPO operations auditors.' },
    ],
    faqs: [
      {
        q: 'Can Reddington Global physically inspect a BPO office in Gurugram, Noida, or other Indian hubs?',
        a: 'Yes. Our operations team conducts physical campus inspections in Delhi-NCR and coordinates verified field audits across major Indian BPO hubs as well as live virtual telemetry walkthroughs globally.',
      },
      {
        q: 'How do you detect if a vendor is secretly sharing dedicated agents across clients?',
        a: 'We cross-reference shift rosters, dialer login timestamps, workstation assignments, and live floor observations during your contracted shift hours.',
      },
      {
        q: 'What does the ₹99 Floor Audit Discovery call cover?',
        a: 'We review the vendor’s location, contracted seat count, and shift structure, and provide a tailored physical/virtual verification checklist and quote.',
      },
    ],
  },
  {
    slug: 'bpo-contract-risk-safeguards',
    aliases: ['contract-risk-safeguards', 'bpo-msa-sla-safeguards'],
    category: 'bpo-vendor-vetting',
    categoryName: 'BPO Due Diligence',
    title: 'Contract & Risk Safeguards',
    shortTitle: 'Contract & Risk Safeguards',
    eyebrow: 'BPO Vetting · MSA Terms, SLA Remedies & Exit Protection',
    image: '/assets/img/svc-backoffice-opt.webp',
    tagline: 'Commercial MSA/SLA risk structuring, milestone payment safeguards, and post-launch vendor governance.',
    overview:
      'Even after picking a solid BPO partner, one-sided MSAs—missing SLA credits, rigid lock-ins, vague IP/data ownership, or zero transition-out clauses—leave you trapped if performance slips. We translate our vetting findings into practical contract safeguards and ongoing milestone checks.',
    stats: [
      { metric: '100%', label: 'Evidence-Backed Safeguards' },
      { metric: 'Zero Lock-In', label: 'Clean Exit & Transition Clauses' },
      { metric: 'Ongoing', label: 'Milestone Health Check-Ins' },
    ],
    challengeVsSolution: {
      challenge: 'Vendor-drafted MSAs with 12-month non-cancellable lock-ins, unmeasured SLAs, weak data-breach liability, and costly transition disputes.',
      solution: 'Clear SLA penalty/credit schedules, pilot-before-scale milestones, data/SOP ownership clauses, and independent post-launch check-ins.',
      impact: 'Balanced outsourcing agreements, lower switching risk, and sustained vendor accountability after go-live.',
    },
    offerings: [
      { num: '01', title: 'BPO MSA & SOW Risk Review', desc: 'Flag hidden auto-renewals, rigid seat minimums, vague scope boundaries, and missing termination-for-convenience terms.' },
      { num: '02', title: 'Measurable SLA & Credit Architecture', desc: 'Define clear FCR, AHT, QA score, and uptime thresholds tied to holdbacks or service credits.' },
      { num: '03', title: 'Pilot Ramp & Milestone Payment Gates', desc: 'Structure 30-to-60 day pilot checkpoints so seat expansion unlocks only after verified KPI delivery.' },
      { num: '04', title: 'Data, Dialer & SOP Ownership Protection', desc: 'Ensure call recordings, CRM scripts, and trained knowledge bases remain 100% your intellectual property.' },
      { num: '05', title: 'Clean Exit & Transition-Out Clauses', desc: 'Protect continuity with mandatory knowledge-transfer windows and zero data hostage risk if you switch partners.' },
      { num: '06', title: 'Post-Launch Milestone Check-Ins', desc: 'Optional 30/60/90-day independent check-ins to verify your BPO stays aligned after the initial honeymoon period.' },
    ],
    slas: [
      { metric: '48 Hrs', label: 'Red-Flag Clause Brief', detail: 'Plain-language summary of commercial risks in any BPO MSA/SOW.' },
      { metric: '30/60/90d', label: 'Post-Go-Live Checkpoints', detail: 'Structured milestone verification after your BPO team launches.' },
      { metric: 'Balanced', label: 'Client & Vendor Fair Terms', detail: 'Practical safeguards built for healthy long-term partnerships.' },
    ],
    faqs: [
      {
        q: 'Is this formal legal representation?',
        a: 'No—we provide commercial, operational, and SLA risk advisory based on BPO industry standards, highlighting practical clauses and safeguards for your legal counsel to finalize.',
      },
      {
        q: 'Can you structure a safe pilot program before we commit to a 1-year BPO contract?',
        a: 'Yes. We design milestone-gated 30–60 day pilot terms with clear graduation KPIs so you only scale seat count once performance is proven.',
      },
      {
        q: 'How do we get started?',
        a: 'Book a ₹99 consultation to share your draft BPO proposal or SOW, and we will map out the immediate commercial safeguards and vetting plan.',
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════
  // 2. CONSULTANCY SERVICES
  // ═══════════════════════════════════════════════════════════════════
  {
    slug: 'saas-digital-solutions',
    aliases: ['ai', 'ai-services', 'ai-solutions', 'saas', 'saas-services', 'it-services', 'it', 'software-development', 'software-it-solutions', 'applications', 'cloud'],
    category: 'software-development',
    categoryName: 'Software Development & IT Solutions',
    title: 'AI, SaaS & Digital Solutions',
    shortTitle: 'AI & SaaS Solutions',
    eyebrow: 'Consultancy · Enterprise AI, Cloud & SaaS Systems',
    image: '/assets/img/svc-saas-opt.webp',
    tagline: 'Enterprise AI engineering, custom LLM solutions, full-stack SaaS applications, and intelligent cloud automation built for scale.',
    overview:
      'We architect, build, and deploy enterprise AI solutions and scalable cloud-native digital ecosystems. From custom LLMs, autonomous agents, and AI workflow automation to modern SaaS platforms, REST/GraphQL API fabrics, and high-performance cloud infrastructure, we eliminate technical silos and automate complex operational overhead to drive sustainable enterprise velocity.',
    stats: [
      { metric: '99.95%', label: 'Target System Uptime' },
      { metric: '2-Week', label: 'Agile Delivery Sprints' },
      { metric: 'SOC-2 / PCI', label: 'Security & Compliance' },
    ],
    challengeVsSolution: {
      challenge: 'Manual operational processes, disjointed SaaS tools, legacy software debt, and difficulty deploying production-grade AI safely.',
      solution: 'Enterprise AI architectures combined with modern cloud microservices, fine-tuned agent workflows, and bi-directional API pipelines.',
      impact: 'Automated business operations, sub-second intelligence, and enterprise-grade software performance with measurable ROI.',
    },
    offerings: [
      { num: '01', title: 'Enterprise AI & Custom LLM Solutions', desc: 'Custom AI models, specialized LLM agents, Retrieval-Augmented Generation (RAG), and proprietary knowledge bases integrated directly into your business stack.' },
      { num: '02', title: 'Intelligent AI Workflow Automation & RPA', desc: 'End-to-end operational automation using intelligent bots to process multi-modal documents, extract data, and execute cross-platform tasks autonomously.' },
      { num: '03', title: 'Modern SaaS Applications & Dashboards', desc: 'Full-stack enterprise applications built with secure multi-tenant architectures, real-time analytics, and role-based permissions.' },
      { num: '04', title: 'Custom REST & GraphQL API Integration', desc: 'Bi-directional pipelines connecting AI agents, internal databases, CRMs, and external cloud infrastructure.' },
      { num: '05', title: 'Global Payment Gateways & Billing Automation', desc: 'Frictionless checkout integrations with Stripe, Razorpay, UPI, PayPal, and automated recurring billing engines.' },
      { num: '06', title: 'Cloud Hosting, MLOps & DevOps (AWS / Azure / GCP)', desc: 'Secure cloud hosting, GPU inference optimization, Docker containerization, CI/CD automated deployments, and continuous SLA monitoring.' },
    ],
    slas: [
      { metric: '99.95%', label: 'Infrastructure & AI Uptime', detail: 'High-availability multi-region cloud deployment.' },
      { metric: '< 2 Hrs', label: 'Critical Incident Response', detail: 'Dedicated Level-3 engineering escalation protocols.' },
      { metric: '100%', label: 'Code Review & Automated CI/CD', detail: 'Zero unreviewed code deployed to production environments.' },
    ],
    faqs: [
      {
        q: 'How do you deploy enterprise AI models and custom LLMs without data leakage?',
        a: 'We engineer secure enterprise AI architectures using private VPC deployments (AWS Bedrock, Azure OpenAI) with zero-data-retention agreements. Your proprietary corporate data and customer prompts are never used to train public foundation models.',
      },
      {
        q: 'Who owns the intellectual property (IP) and source code of custom software?',
        a: 'You retain 100% full intellectual property and source code ownership from day one. All repositories, Docker containers, database schemas, and documentation are transferred directly to your organization.',
      },
      {
        q: 'What technology stacks and cloud frameworks do your engineering pods use?',
        a: 'We specialize in Next.js (App Router, Server Components), React, TypeScript, Node.js, Python (FastAPI, LangChain, LlamaIndex), PostgreSQL, Redis, Docker, and enterprise cloud infrastructure on AWS, GCP, and Azure.',
      },
      {
        q: 'How are development sprints structured and tracked?',
        a: 'We operate in disciplined 2-week Agile sprints with sprint planning, bi-weekly live demo sessions, automated CI/CD staging environments, and real-time sprint burn-down tracking in Jira or Linear.',
      },
      {
        q: 'Do you provide ongoing DevOps, security patching, and Level-3 incident response?',
        a: 'Yes. We offer continuous SLA-backed maintenance contracts covering 24/7 infrastructure monitoring, automated database backups, security dependency patching, and sub-2-hour critical incident response guarantees.',
      },
      {
        q: 'What is evaluated during the ₹99 AI & SaaS Architecture Consultation?',
        a: 'A Principal Cloud & AI Architect reviews your technical stack, database design, API bottlenecks, and automation feasibility, providing a concrete system architecture diagram and development roadmap.',
      },
    ],
  },
  {
    slug: 'web-development',
    aliases: ['web-dev', 'website-development', 'full-stack-web', 'frontend-development', 'web-engineering', 'react-development', 'nextjs-development', 'web-saas', 'apis', 'api-integrations'],
    category: 'software-development',
    categoryName: 'Software Development & IT Solutions',
    title: 'Website Development',
    shortTitle: 'Web Development',
    eyebrow: 'Developer Service · Website For Your Business',
    image: '/assets/img/svc-saas-opt.webp',
    tagline: 'Mobile-ready business websites and API integrations built by dedicated developers. Plans starting @ ₹4,999, live in as little as 10 days*.',
    overview:
      'Stop struggling with templates you outgrow and monthly fees to site builders. Plans start @ ₹4,999 for a 5-page business site, with Standard and Premium plans for brand-matched designs, lead automation, online payments, bookings, CRM and WhatsApp API integrations. Book a ₹99 consultation and we recommend the right plan, timeline and quote for your business.',
    stats: [
      { metric: '₹4,999', label: 'Plans Starting @' },
      { metric: '10 Days*', label: 'Fastest Idea to Live Site' },
      { metric: '₹99', label: 'Expert Consultation' },
    ],
    challengeVsSolution: {
      challenge: 'Clunky templates you outgrow, expensive monthly subscription fees to site builders, broken mobile layouts, and slow loading times that lose customer inquiries.',
      solution: 'Custom engineered by real developers, with plans that grow with you: from a 5-page site to payments, bookings and CRM integrations, with zero monthly fees to us.',
      impact: 'A professional, lightning-fast digital storefront that builds trust when customers Google you before calling.',
    },
    offerings: [
      { num: '01', title: 'Up to 5 Custom Pages', desc: 'Home, About, Services, Gallery, and Contact pages custom structured for your business.' },
      { num: '02', title: 'Mobile-Friendly Design', desc: 'Looks sharp, responsive, and pixel-perfect on every smartphone, tablet, and desktop.' },
      { num: '03', title: 'WhatsApp Chat & Click-to-Call', desc: 'Floating WhatsApp lead button plus one-tap click-to-call for immediate customer enquiries.' },
      { num: '04', title: 'Lead Enquiry Form', desc: 'Custom contact and inquiry capture form delivering leads straight to your email inbox.' },
      { num: '05', title: 'Google Maps Location', desc: 'Interactive Google Maps embed so local customers find your storefront or clinic easily.' },
      { num: '06', title: 'Basic SEO Setup', desc: 'Meta tags, sitemap, and search engine submission so your business is indexed on Google Search.' },
      { num: '07', title: 'SSL Security Padlock', desc: 'Secure HTTPS protocol setup providing instant browser trust and data protection.' },
      { num: '08', title: 'Social Media Links', desc: 'Direct links connecting your website to Instagram, Facebook, LinkedIn, and YouTube.' },
      { num: '09', title: 'APIs & Integrations', desc: 'Razorpay payments, WhatsApp Business alerts, appointment booking, Google Sheets and CRM (Zoho / HubSpot) connections, scoped during your consultation.' },
      { num: '10', title: 'Revisions & Free Support', desc: 'Revision rounds before launch and free developer support after launch, based on your plan.' },
    ],
    slas: [
      { metric: 'From 10 Days', label: 'Committed Launch Timeline', detail: 'Your exact launch date is confirmed on the consultation and counted from receiving your content.' },
      { metric: '100%', label: 'Mobile-Responsive QA', detail: 'Pixel-perfect rendering across iOS, Android, and desktop viewports.' },
      { metric: 'Free', label: 'Post-Launch Developer Support', detail: 'Free fixes and updates after your site goes live, with the support period set by your plan.' },
    ],
    faqs: [
      {
        q: 'Why should we choose a developer-built website over DIY site builders?',
        a: 'With DIY site builders, you get generic templates you quickly outgrow, bloated code, slow speeds, and ongoing monthly subscription fees forever. We give you custom code, 100% ownership, zero monthly platform fees, and dedicated developer support.',
      },
      {
        q: 'How fast can our website go live?',
        a: 'Simple sites can go live in as little as 10 days. Larger sites with stores or integrations take longer. Your exact timeline (ETA) is confirmed on your ₹99 consultation, counted from when you share your content.',
      },
      {
        q: 'Are there any monthly fees or hidden renewal charges to Reddington Global?',
        a: 'No. There are no monthly fees to us. You only pay for your domain and hosting (which we help configure under your own direct account so you have 100% control and ownership).',
      },
      {
        q: 'Can customers easily reach me on WhatsApp from the website?',
        a: 'Yes. Every website includes an integrated floating WhatsApp chat button and one-tap click-to-call, allowing visitors to contact you with a single tap on their smartphone.',
      },
      {
        q: 'How do you handle revisions and content changes?',
        a: 'Every plan includes revision rounds on a live preview link before launch, plus free developer support after launch for small fixes. The number of revisions and support period depend on your plan, confirmed on your consultation.',
      },
      {
        q: 'What is included in the Basic Website plan (starting @ ₹4,999)?',
        a: 'You get a complete, mobile-ready website live in 10 days: up to 5 pages (Home, About, Services, Gallery, Contact), WhatsApp chat button & one-tap call, lead enquiry form, SSL security certificate, social media links, a 10–15 second promotional video for your website with voiceover and music, revisions, and free post-launch support. No monthly fees to us. Your final quote is confirmed on the consultation.',
      },
      {
        q: 'What is the difference between the Basic, Standard and Premium plans?',
        a: 'Basic (starting @ ₹4,999) is a 5-page starter site. Standard (starting @ ₹9,999) adds more pages, custom brand design, a blog you can edit, lead automation and an API integration. Premium (starting @ ₹19,999) adds an online store or larger site, payments, bookings, CRM integrations and an admin panel. Every plan includes a promotional video with voiceover and music: 10–15 seconds on Basic, 30 seconds plus an Instagram reel version on Standard, and 60 seconds plus reel versions on Premium, each with up to 2 revisions and delivered with your website. Prices are starting points plus GST; your exact plan and quote are confirmed on your ₹99 consultation.',
      },
      {
        q: 'Which API integrations can you add to my website?',
        a: 'Common integrations include Razorpay payment gateway, WhatsApp Business API lead alerts, appointment booking, Google Sheets, email marketing tools, and CRMs such as Zoho and HubSpot. Which integrations you need, and their cost, are scoped during your consultation.',
      },
    ],
  },
  {
    slug: 'bookkeeping-accountancy',
    aliases: ['bookkeeping', 'accounting', 'accounting-finance', 'bookkeeping-accounting', 'reconciliation', 'tax-support', 'reporting'],
    category: 'accounting-finance',
    categoryName: 'Bookkeeping & Accounting',
    title: 'Bookkeeping & Accountancy',
    shortTitle: 'Bookkeeping & Accounts',
    eyebrow: 'Consultancy · Financial Governance & Tax',
    image: '/assets/img/svc-accounting-opt.webp',
    tagline: 'Audit-ready financial bookkeeping, statutory tax compliance, and executive reporting.',
    overview:
      'Maintain pristine financial transparency and rigorous statutory tax compliance. Our chartered consultants and accountancy specialists handle day-to-day data entry, general ledgers, statutory tax filings (GST & TDS India), and monthly executive financial reporting packs to keep your enterprise audit-ready at all times.',
    stats: [
      { metric: '100%', label: 'Statutory Filing Accuracy' },
      { metric: 'Punctual', label: 'Monthly Books Closing' },
      { metric: '100%', label: 'On-Time Statutory Compliance' },
    ],
    challengeVsSolution: {
      challenge: 'Disorganized receipts, delayed monthly statements, surprise tax liabilities, and painful year-end audit scrambles.',
      solution: 'Structured bookkeeping cadences, continuous bank reconciliations, and proactive statutory tax filings handled by domain experts.',
      impact: 'Clear leadership visibility into unit economics, total compliance peace of mind, and painless external financial audits.',
    },
    offerings: [
      { num: '01', title: 'Daily Data Entry & Financial Ledger Management', desc: 'Categorization of sales, purchases, bank feeds, expenses, and asset registers with zero reconciliation backlog.' },
      { num: '02', title: 'Statutory Tax Filing & Corporate Returns', desc: 'Timely preparation and electronic submission of statutory corporate income tax filings and advance tax computation.' },
      { num: '03', title: 'GST Compliance (India) & E-Invoicing', desc: 'Filing of GSTR-1, GSTR-3B, annual GSTR-9 returns, Input Tax Credit (ITC) reconciliation, and compliant e-way billing.' },
      { num: '04', title: 'Payroll & TDS Compliance (India) · Form 16', desc: 'Salary tax withholdings, monthly TDS deposits, quarterly filing of Form 24Q/26Q, and Form 16/16A certificate generation.' },
      { num: '05', title: 'Regulatory Compliance & Audit Defense', desc: 'Full preparation of audit files, schedule verifications, and professional representation before statutory auditors.' },
      { num: '06', title: 'Monthly Management Accounts (MIS)', desc: 'Punctual month-end reporting: P&L statements, balance sheets, cash flow models, and burn rate forecasts.' },
    ],
    slas: [
      { metric: 'Punctual', label: 'Books Closing SLA', detail: 'Complete management accounts delivered on schedule each month.' },
      { metric: '100%', label: 'Statutory Deadlines Met', detail: 'Consistent on-time filing across GST, TDS, and corporate tax.' },
      { metric: 'Dual-Key', label: 'Financial Security Controls', detail: 'Multi-layer approval workflows for all sensitive ledger reconciliations.' },
    ],
    faqs: [
      {
        q: 'Which accounting software and ERP platforms do your chartered accountants support?',
        a: 'Our accounting teams are certified across Tally Prime, QuickBooks Online, Zoho Books, Xero, and enterprise ERPs like SAP Business One and NetSuite, working natively in your existing chart of accounts.',
      },
      {
        q: 'Do you provide end-to-end Payroll & Compensation alongside Bookkeeping?',
        a: 'Yes. Reddington Global provides a dedicated Payroll & Compensation Service (/services/payroll-compensation) covering attendance sync, accurate wage calculations, statutory tax deductions (PF/ESIC/PT/TDS), and final net salary balance sheets with plans starting @ ₹4,999/month.',
      },
      {
        q: 'How do you ensure zero statutory compliance penalties for GST and TDS in India?',
        a: 'We maintain automated statutory filing calendars with dual-entry verification. We handle monthly GSTR-1, GSTR-3B, quarterly TDS Form 24Q/26Q filings, and Input Tax Credit (ITC) reconciliation with GSTR-2B ahead of cutoff dates.',
      },
      {
        q: 'What is your monthly books closure schedule and turnaround for MIS reports?',
        a: 'We close monthly financial ledgers punctually within agreed timelines (typically by the 5th or 7th of the following month), delivering executive MIS packages including P&L, Balance Sheet, Cash Flow, and Burn Rate models.',
      },
      {
        q: 'How are our sensitive financial records and banking credentials safeguarded?',
        a: 'We utilize dual-key access controls and read-only banking feeds for transaction reconciliation. We operate on a verified data and balance computation basis, and all client financial records are strictly protected in AES-256 encrypted vaults.',
      },
      {
        q: 'Do you assist during external audits and statutory tax authority assessments?',
        a: 'Yes. We prepare complete audit defense documentation, verify reconciliation schedules, compile sample vouchers, and liaise directly with your statutory auditors or tax authorities to resolve queries smoothly.',
      },
      {
        q: 'What is analyzed during the ₹99 Financial & Bookkeeping Consultation?',
        a: 'A Senior Chartered Accountant reviews your current general ledger health, un-reconciled bank balances, statutory compliance status (GST/TDS), and delivers actionable recommendations to streamline your financial operations.',
      },
    ],
  },
  {
    slug: 'payroll-compensation',
    aliases: ['payroll', 'payroll-services', 'payroll-compliance'],
    category: 'accounting-finance',
    categoryName: 'Bookkeeping & Accounting',
    title: 'Payroll & Compensation Management',
    shortTitle: 'Payroll & Compensation',
    eyebrow: 'Payroll Services · Plans Starting @ ₹4,999/month',
    tagline: 'Simplify your payroll, power your workforce. Accurate payroll data, wage calculations, tax deductions, and net salary balance statements.',
    overview:
      'We specialize in providing verified payroll data, accurate wage calculations, statutory tax deductions, and final net salary balance statements. From workforce compensation structures to monthly PF, ESIC, Professional Tax (PT), and TDS withholding, our payroll desk provides clean, audit-ready payroll sheets and balance reports so your finance team can execute flawless payouts without compliance penalties.',
    stats: [
      { metric: '₹4,999', label: 'Plans Starting @ (per month)' },
      { metric: '100%', label: 'Calculation Accuracy' },
      { metric: 'Zero', label: 'Statutory Penalties' },
    ],
    challengeVsSolution: {
      challenge: 'Manual wage calculation errors, complex statutory tax withholdings (PF/ESIC/PT/TDS), overtime disputes, and mismatched month-end salary balance numbers.',
      solution: 'Precision payroll data processing, automated wage & allowance computation, calibrated statutory deductions, and audit-ready net pay balance statements.',
      impact: 'Flawless payroll calculations, pristine balance records, zero labor law penalties, and peace of mind for founders and HR managers.',
    },
    offerings: [
      { num: '01', title: 'Workforce Compensation', desc: 'Efficient compensation management: pay structures, allowances and incentives for every employee.' },
      { num: '02', title: 'Wage Calculation', desc: 'Accurate wages and payroll calculations, including attendance, overtime and leave deductions.' },
      { num: '03', title: 'Tax Deduction', desc: 'Proper monthly TDS deduction and processing under the Old or New tax regime.' },
      { num: '04', title: 'Statutory Compliance', desc: 'Payroll aligned with statutory requirements: Provident Fund (PF), ESIC and Professional Tax (PT).' },
    ],
    slas: [
      { metric: '100%', label: 'Calculation Accuracy SLA', detail: 'Zero-error wage calculations with multi-layer chartered accountant verification.' },
      { metric: 'Punctual', label: 'Monthly Balance Cutoff', detail: 'Final payroll data and balance statements delivered punctually ahead of pay date.' },
      { metric: 'AES-256', label: 'Data Encryption Vault', detail: 'Strict confidentiality and encryption on all employee salary and tax records.' },
    ],
    faqs: [
      {
        q: 'What is included in the Payroll Package?',
        a: 'The Payroll Package (starting @ ₹4,999/month + GST, for teams of up to 10 employees) covers workforce compensation, wage calculation, tax deduction and statutory compliance. It includes wage calculations, overtime/leave tracking, PF/ESIC/PT deductions, TDS withholding, employee payslips, and a final net salary balance statement ready for banking payout.',
      },
      {
        q: 'What exactly does Reddington Global provide for payroll?',
        a: 'We provide complete payroll data, wage calculations, statutory tax deductions, and final salary balance statements. We calculate all gross-to-net earnings, deductions, and tax withholdings with 100% accuracy and provide your finance team with audit-ready payout balance sheets.',
      },
      {
        q: 'How does statutory compliance (PF, ESIC, PT, TDS) work under this service?',
        a: 'We calculate exact statutory deduction amounts, prepare electronic return challans (ECRs) for PF/ESIC, compute state-specific Professional Tax (PT), and generate quarterly TDS statements (Form 24Q) and annual Form 16 certificates.',
      },
      {
        q: 'How is the price for the Payroll service decided?',
        a: 'The Payroll Package starts @ ₹4,999/month + GST for teams of up to 10 employees. Book a ₹99 consultation: we review your headcount, pay structure and compliance needs, then confirm your plan, start date and final quote.',
      },
      {
        q: 'How do we share monthly employee attendance and timesheet data?',
        a: 'You can share monthly attendance, biometric logs, or leave summaries simply via WhatsApp, email, or your preferred HRMS format. Our payroll desk processes your data and delivers final balance statements within 24 to 48 hours.',
      },
      {
        q: 'How do employees receive their monthly payslips?',
        a: 'We generate password-protected digital payslips for each employee showing complete wage calculations, statutory deductions, tax withholdings, and net salary balances on payday.',
      },
    ],
  },
  // Remaining services continue below: Software Development & Accounting
  {
    slug: 'digital-marketing',
    aliases: ['marketing', 'performance-marketing', 'digital-marketing-services'],
    category: 'software-development',
    categoryName: 'Software Development & IT Solutions',
    title: 'Digital Marketing & Growth',
    shortTitle: 'Digital Marketing',
    eyebrow: 'Consultancy · Paid Media & Performance SEO',
    image: '/assets/img/svc-marketing-opt.webp',
    tagline: 'High-ROI paid advertising, data-driven lead generation, search ranking, and conversion funnels.',
    overview:
      'Drive predictable commercial growth through data-calibrated digital marketing. We build, manage, and optimize enterprise campaigns across Meta Ads, Google Ads, and LinkedIn Ads, paired with strategic on-page SEO and high-converting landing pages engineered to turn traffic into qualified pipeline.',
    stats: [
      { metric: '4.2x', label: 'Average ROAS on Paid Media' },
      { metric: '-38%', label: 'Reduction in Cost Per Lead (CPL)' },
      { metric: '100%', label: 'Attributed Conversion Tracking' },
    ],
    challengeVsSolution: {
      challenge: 'Wasted ad budget, inaccurate conversion reporting, low click-to-lead conversion rates, and stagnant organic search visibility.',
      solution: 'Precision audience targeting, continuous creative A/B testing, unified GTM/GA4 conversion tracking, and high-intent keyword capture.',
      impact: 'Predictable stream of commercial inbound leads, transparent CPA metrics, and compounding digital brand authority.',
    },
    offerings: [
      { num: '01', title: 'Meta Ads Management (Facebook & Instagram)', desc: 'Hyper-targeted lead generation, retargeting sequences, dynamic creative optimization, and custom audience funnels.' },
      { num: '02', title: 'Google Ads & Search Intent Capture', desc: 'High-intent search campaigns, Performance Max (PMax), remarketing display networks, and call-only ads.' },
      { num: '03', title: 'LinkedIn B2B Account-Based Marketing (ABM)', desc: 'Targeted account marketing aimed at verified corporate titles, company sizes, and executive procurement teams.' },
      { num: '04', title: 'Conversion Rate Optimization (CRO)', desc: 'High-speed landing page design, heat-mapping analysis, copywriting, and form friction reduction to maximize conversions.' },
      { num: '05', title: 'Enterprise Technical & On-Page SEO', desc: 'Keyword strategy, Schema markup, site architecture, and authoritative content pipelines that rank on page one.' },
      { num: '06', title: 'Advanced Tracking, GTM & Attribution Dashboards', desc: 'End-to-end Google Tag Manager, GA4 event modeling, Meta Conversions API (CAPI), and live client ROI dashboards.' },
    ],
    slas: [
      { metric: 'Daily', label: 'Bid & Budget Optimization', detail: 'Active bid management to maintain lowest cost-per-lead.' },
      { metric: '100%', label: 'Attribution Tracking', detail: 'Every lead tracked back to its original ad, keyword, and campaign.' },
      { metric: 'Weekly', label: 'Executive Performance Briefing', detail: 'Transparent ROI, spend, and conversion reports.' },
    ],
    faqs: [
      {
        q: 'What minimum ad budget is recommended to achieve profitable ROAS with your team?',
        a: 'While we work with diverse budgets, we typically recommend a minimum monthly media spend of ₹50,000 to ₹1,50,000 ($1,000–$3,000) across Meta or Google Ads to allow machine-learning algorithms to exit the learning phase and optimize conversion efficiency.',
      },
      {
        q: 'How do you ensure accurate tracking with Meta Conversions API (CAPI) and GA4?',
        a: 'We implement server-side tracking via Google Tag Manager (GTM) Server Container and Meta CAPI, bypassing ad-blockers and iOS privacy restrictions to recover up to 25% of un-attributed conversions with 100% event deduplication.',
      },
      {
        q: 'How do you determine the budget split between Google, Meta, and LinkedIn Ads?',
        a: 'We allocate media budget based on buyer intent: Google Search captures high-intent active problem-solvers, Meta Ads drives visual demand generation and retargeting, and LinkedIn ABM targets high-ticket enterprise B2B decision-makers.',
      },
      {
        q: 'Do you create high-converting landing pages and ad creatives in-house?',
        a: 'Yes. Our integrated team handles copy-writing, graphic design, short-form video hooks, and high-speed landing page development (Next.js/React) engineered with friction-free lead capture forms.',
      },
      {
        q: 'How frequently do we receive campaign performance briefings and ROI reports?',
        a: 'You receive access to a 24/7 live Looker Studio / GA4 dashboard, alongside weekly executive video briefings covering spend, cost-per-lead (CPL), ROAS, and upcoming A/B testing hypotheses.',
      },
      {
        q: 'What specific funnel bottlenecks are diagnosed in the ₹99 Marketing Audit?',
        a: 'A Senior Growth Strategist audits your current ad account structure, audience overlap, cost-per-acquisition trends, pixel health, and landing page conversion friction, providing immediate optimization quick-wins.',
      },
    ],
  },
];

// Consultation-first pricing FAQs shared by every service
const PRICING_FAQS = [
  {
    q: 'How is my final price decided?',
    a: 'Every business has a different scope, so we do not sell fixed-price packages online. Plans show a starting price where available. Book a ₹99 consultation and our expert reviews your requirements, recommends the right plan, and confirms the scope, timeline (ETA) and final quote.',
  },
  {
    q: 'Is the ₹99 consultation fee adjusted against my project fee?',
    a: 'No. The ₹99 (GST included) is a prepaid fee for your 1-on-1 consultation, covering scope review, plan recommendation and timeline. Project pricing is quoted separately after the call, with no obligation to proceed.',
  },
];

SERVICES.forEach((s) => {
  s.faqs = [...(s.faqs || []), ...PRICING_FAQS];
});

export function getServiceBySlug(slug) {
  if (!slug) return null;
  const clean = decodeURIComponent(slug).toLowerCase().trim().replace(/[.,/]+$/, '');
  return SERVICES.find((s) => s.slug === clean || s.aliases?.includes(clean)) || null;
}

export function getServicesByCategory(category) {
  if (!category) return [];
  const clean = category.toLowerCase().trim();
  return SERVICES.filter(
    (s) =>
      s.category === clean ||
      ((clean.includes('vetting') || clean.includes('bpo')) && s.category === 'bpo-vendor-vetting') ||
      (clean.includes('software') && s.category === 'software-development') ||
      (clean.includes('accounting') && s.category === 'accounting-finance') ||
      (clean.includes('consultancy') && (s.category === 'software-development' || s.category === 'accounting-finance')) ||
      s.categoryName?.toLowerCase().includes(clean)
  );
}
