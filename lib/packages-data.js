/**
 * Reddington Global — Service Plans Registry
 *
 * Consultation-first model: no service is sold at a fixed price on the website.
 * Each service shows tailored plans ("Custom quote") and add-on
 * services. Users submit a free consultation/query and our team
 * recommends a plan, scope, ETA and quotes the final price.
 */

// ═══════════════════════════════════════════════════════════════════
// INDICATIVE PLANS PER SERVICE (display only, never charged on the site)
// ═══════════════════════════════════════════════════════════════════
export const SERVICE_PLANS = {
  'web-development': {
    plans: [
      {
        id: 'web-basic',
        name: 'Basic',
        startingAt: null,
        unit: '',
        badge: 'Fastest Launch',
        bestFor: 'Your first website: shop, clinic or freelancer',
        specs: [
          { label: 'Launch', value: '10d' },
          { label: 'Pages', value: '5' },
          { label: 'APIs', value: '—' },
          { label: 'Support', value: '30d' },
        ],
        highlights: [
          'Up to 5 pages (Home, About, Services, Gallery, Contact)',
          'Mobile-friendly, clean layout',
          'WhatsApp chat button + one-tap click-to-call',
          'Lead enquiry form straight to your inbox',
          'SSL security & social media links',
          '10–15 sec promo video for your website, with voiceover & music',
        ],
      },
      {
        id: 'web-standard',
        name: 'Standard',
        startingAt: null,
        unit: '',
        badge: 'Most Popular',
        isPopular: true,
        bestFor: 'Growing businesses that want more leads',
        specs: [
          { label: 'Launch', value: '15d' },
          { label: 'Pages', value: '10' },
          { label: 'APIs', value: '1' },
          { label: 'Support', value: '60d' },
        ],
        highlights: [
          'Everything in Basic, plus:',
          'Custom design matched to your brand',
          'Blog + easy editor to update your own content',
          'Auto-reply emails + leads copied to Google Sheets',
          'API integration (e.g. Google Sheets, email marketing)',
          'SEO for key pages + Google Business Profile & Analytics',
          '30 sec promo video + Instagram reel version, with voiceover & music',
        ],
      },
      {
        id: 'web-premium',
        name: 'Premium',
        startingAt: null,
        unit: '',
        badge: 'Payments & APIs',
        bestFor: 'Take payments, bookings or connect your tools',
        specs: [
          { label: 'Launch', value: '21d' },
          { label: 'Pages', value: '20' },
          { label: 'APIs', value: '3' },
          { label: 'Support', value: '90d' },
        ],
        highlights: [
          'Everything in Standard, plus:',
          'Online store or larger multi-page site',
          'API integrations: online payments, WhatsApp Business alerts, bookings, CRM (Zoho / HubSpot)',
          'Admin panel + leads dashboard',
          'Full-site SEO, schema markup & speed optimisation',
          'Google Ads & Meta Pixel conversion tracking',
          '60 sec promo video + Instagram reel versions, with voiceover & music',
        ],
      },
    ],
    addons: ['Extra pages', 'Additional API integrations', 'Copywriting & content', 'Logo & brand kit', 'Multi-language support', 'Annual maintenance'],
  },

  'payroll-compensation': {
    plans: [
      {
        id: 'payroll-starter',
        name: 'Payroll Package',
        startingAt: null,
        unit: '/month',
        badge: 'Up to 10 Employees',
        isPopular: true,
        bestFor: 'Complete monthly payroll for teams of up to 10 employees',
        specs: [
          { label: 'Team', value: 'Upto 10' },
          { label: 'Cycle', value: 'Monthly' },
          { label: 'Accuracy', value: '100%' },
          { label: 'Penalties', value: 'Zero' },
        ],
        highlights: [
          'Workforce Compensation: efficient compensation management',
          'Wage Calculation: accurate wages & payroll calculations',
          'Tax Deduction: proper TDS deduction & processing',
          'Statutory Compliance: PF, ESIC & PT aligned with statutory requirements',
        ],
      },
    ],
    addons: ['Form 16 generation', 'Full & final settlements', 'Reimbursement processing', 'HRMS / attendance integration'],
  },

  'bookkeeping-accountancy': {
    plans: [
      {
        id: 'books-starter',
        name: 'Starter',
        startingAt: null,
        unit: '/month',
        badge: 'Up to 50 Transactions',
        isPopular: true,
        bestFor: 'Small businesses & early-stage startups',
        highlights: [
          'Monthly bookkeeping & ledger management',
          'Bank reconciliation',
          'GST return filing support',
          'Monthly P&L statement',
        ],
      },
      {
        id: 'books-growth',
        name: 'Growth',
        startingAt: null,
        unit: '/month',
        badge: 'Higher Volumes',
        bestFor: 'Growing businesses with more transactions',
        highlights: [
          'Everything in Starter, plus:',
          'TDS compliance & returns',
          'Accounts payable & receivable tracking',
          'Monthly management accounts (MIS)',
        ],
      },
      {
        id: 'books-enterprise',
        name: 'Enterprise',
        startingAt: null,
        unit: '/month',
        badge: 'Full Finance Desk',
        bestFor: 'Companies needing audit-ready finance ops',
        highlights: [
          'Everything in Growth, plus:',
          'Statutory filings & corporate returns',
          'Audit support & regulatory compliance',
          'Dedicated accountant',
        ],
      },
    ],
    addons: ['GST e-invoicing setup', 'Year-end audit support', 'Payroll & Form 16', 'Accounting software migration'],
  },

  'bpo-vendor-due-diligence': {
    plans: [
      { id: 'vdd-single', name: 'Single Vendor Check', startingAt: null, badge: 'Fast Track', bestFor: 'Verifying one shortlisted BPO partner', highlights: ['Corporate registry & ownership proof', 'Financial stability & runway check', 'Scored risk verdict in 3–5 days'] },
      { id: 'vdd-compare', name: 'Multi-Vendor Benchmark', startingAt: null, badge: 'Most Popular', isPopular: true, bestFor: 'Comparing 2–5 competing BPO RFPs', highlights: ['Everything in Single Check, plus:', 'Side-by-side scorecard comparison', 'Independent past-client references', 'Negotiation leverage brief'] },
      { id: 'vdd-enterprise', name: 'Enterprise Retainer', startingAt: null, badge: 'Full Governance', bestFor: 'Multi-hub or regulated outsourcing', highlights: ['Everything in Benchmark, plus:', 'Leadership & key-person review', 'On-site floor + SLA audit integration', 'Dedicated vetting advisor'] },
    ],
    addons: ['Past-client reference interviews', 'On-site campus inspection', 'MSA & SLA risk review', 'Post-launch 90-day check-in'],
  },

  'bpo-sla-compliance-audits': {
    plans: [
      { id: 'sla-cert', name: 'Certification Check', startingAt: null, badge: 'Rapid Audit', bestFor: 'Validating ISO 27001 / SOC 2 claims', highlights: ['Registrar & scope verification', 'Data privacy policy check', 'Remediation summary'] },
      { id: 'sla-full', name: 'Security & Telemetry Audit', startingAt: null, badge: 'Most Popular', isPopular: true, bestFor: 'Auditing active or new BPO floors', highlights: ['Everything in Certification Check, plus:', 'Clean-desk & endpoint security review', 'Dialer CDR & CRM log reconciliation', 'Conditional sign-off checklist'] },
      { id: 'sla-ongoing', name: 'Quarterly Governance', startingAt: null, badge: 'Continuous', bestFor: 'Regulated fintech, health & SaaS queues', highlights: ['Everything in Full Audit, plus:', 'Quarterly unannounced spot-checks', 'BCP / failover testing', 'Executive audit defense pack'] },
    ],
    addons: ['GDPR / HIPAA gap review', 'Raw CDR telemetry audit', 'Clean-desk verification', 'Vendor remediation tracking'],
  },

  'bpo-client-vetting': {
    plans: [
      { id: 'bcv-express', name: 'Express Buyer Check', startingAt: null, badge: '48–72 Hrs', bestFor: 'Checking one new overseas prospect', highlights: ['Entity & signatory verification', 'Funding & credit red-flag check', 'Clear go / caution / stop verdict'] },
      { id: 'bcv-campaign', name: 'Buyer + Campaign Check', startingAt: null, badge: 'Most Popular', isPopular: true, bestFor: 'Before hiring seats for a new client', highlights: ['Everything in Express Check, plus:', 'Lead-flow & KPI feasibility review', 'Prior vendor payment checks', 'Deposit & milestone term advice'] },
      { id: 'bcv-twosided', name: 'Two-Sided Verified Pack', startingAt: null, badge: 'Deal Accelerator', bestFor: 'Winning larger enterprise RFPs', highlights: ['Everything in Buyer + Campaign, plus:', 'Independent BPO Readiness Profile', 'Faster enterprise client sign-off', 'Ongoing milestone protection'] },
    ],
    addons: ['Broker / intermediary detection', 'Advance payment structuring', 'Cross-border registry check', 'Quarterly client health check'],
  },

  'bpo-floor-workforce-verification': {
    plans: [
      { id: 'fwv-virtual', name: 'Virtual Floor Audit', startingAt: null, badge: 'Remote', bestFor: 'Quick verification of offshore seats', highlights: ['Live video floor & dialer walkthrough', 'Named agent roster verification', 'Blind QA call/ticket sampling'] },
      { id: 'fwv-onsite', name: 'On-Site Inspection', startingAt: null, badge: 'Most Popular', isPopular: true, bestFor: 'Physical verification before go-live', highlights: ['Everything in Virtual Audit, plus:', 'Physical campus & workstation count', 'Attendance & attrition log audit', 'Supervisor span-of-control check'] },
      { id: 'fwv-managed', name: 'Ongoing Floor Assurance', startingAt: null, badge: 'Multi-Quarter', bestFor: 'Preventing post-launch seat sharing', highlights: ['Everything in On-Site Inspection, plus:', 'Unannounced periodic spot audits', 'Subcontracting detection', 'Monthly QA calibration checks'] },
    ],
    addons: ['Payroll & headcount reconciliation', 'Blind QA call scoring', 'Training & nesting audit', 'Subcontractor screening'],
  },

  'bpo-contract-risk-safeguards': {
    plans: [
      { id: 'crs-brief', name: 'Red-Flag MSA Review', startingAt: null, badge: '48-Hr Brief', bestFor: 'Spotting risky clauses before signing', highlights: ['Lock-in & auto-renewal check', 'Liability & data ownership flags', 'Plain-language risk summary'] },
      { id: 'crs-pilot', name: 'Pilot & SLA Structuring', startingAt: null, badge: 'Most Popular', isPopular: true, bestFor: 'Setting safe 30–60 day pilot gates', highlights: ['Everything in Red-Flag Review, plus:', 'Measurable SLA & credit matrix', 'Milestone payment & exit clauses', 'SOP & IP protection checklist'] },
      { id: 'crs-lifecycle', name: 'Full Vetting + Safeguards', startingAt: null, badge: 'End-to-End', bestFor: 'Complete pre-sign & 90-day governance', highlights: ['Everything in Pilot Structuring, plus:', 'Vendor due diligence integration', '30/60/90-day post-launch check-ins', 'Dedicated advisory support'] },
    ],
    addons: ['SLA credit schedule design', 'Transition-out clause guide', '30/60/90-day health check', 'Dispute prevention advisory'],
  },

  'bpo-sales': {
    plans: [
      { id: 'sales-starter', name: 'Starter', startingAt: null, badge: 'Pilot Team', bestFor: 'Testing outbound or inbound sales', highlights: ['Inbound lead qualification (SDR)', 'Daily call & activity reports', 'CRM updates on every lead'] },
      { id: 'sales-growth', name: 'Growth', startingAt: null, badge: 'Most Popular', isPopular: true, bestFor: 'Scaling a qualified pipeline', highlights: ['Everything in Starter, plus:', 'Outbound prospecting (BDR)', 'Omnichannel sales cadences', 'Weekly pipeline reviews'] },
      { id: 'sales-enterprise', name: 'Enterprise', startingAt: null, badge: 'Full Sales Desk', bestFor: 'Dedicated sales floor at scale', highlights: ['Everything in Growth, plus:', 'Inside sales & deal closing', 'Win-back & renewal desk', 'Dedicated team lead & QA'] },
    ],
    addons: ['CRM setup & hygiene', 'Sales script development', 'Multilingual agents', 'Call recording & QA audits'],
  },

  'bpo-backoffice': {
    plans: [
      { id: 'backoffice-starter', name: 'Starter', startingAt: null, badge: 'Pilot Process', bestFor: 'One defined back-office process', highlights: ['Data entry & transaction processing', 'Daily accuracy reports', 'Defined turnaround SLAs'] },
      { id: 'backoffice-growth', name: 'Growth', startingAt: null, badge: 'Most Popular', isPopular: true, bestFor: 'Multiple workflows & higher volumes', highlights: ['Everything in Starter, plus:', 'KYC & compliance verification', 'Document digitization & OCR', 'Account reconciliation support'] },
      { id: 'backoffice-enterprise', name: 'Enterprise', startingAt: null, badge: '24/7 Operations', bestFor: 'Round-the-clock data operations', highlights: ['Everything in Growth, plus:', '24/7/365 floor coverage', 'Workflow automation & scripting', 'Dedicated operations manager'] },
    ],
    addons: ['Catalog & master data management', 'RPA automation', 'Custom reporting dashboards', 'Process documentation (SOPs)'],
  },

  'bpo-customer-service': {
    plans: [
      { id: 'cx-starter', name: 'Starter', startingAt: null, badge: 'Business Hours', bestFor: 'Email & chat support for growing brands', highlights: ['Email & live chat support', 'Business-hours coverage', 'Knowledge-base driven resolution'] },
      { id: 'cx-growth', name: 'Growth', startingAt: null, badge: 'Most Popular', isPopular: true, bestFor: 'Omnichannel support with voice', highlights: ['Everything in Starter, plus:', 'Voice support', 'Tier-1 technical helpdesk', 'Weekly CSAT & QA reports'] },
      { id: 'cx-enterprise', name: 'Enterprise', startingAt: null, badge: '24/7 Omnichannel', bestFor: 'Global, always-on customer care', highlights: ['Everything in Growth, plus:', '24/7 multilingual coverage', 'Tier-2 escalations & retention desk', 'Voice analytics & QA coaching'] },
    ],
    addons: ['WhatsApp Business support', 'Social media response', 'Multilingual agents', 'Helpdesk tool setup (Zendesk / Freshdesk)'],
  },

  'saas-digital-solutions': {
    plans: [
      { id: 'saas-starter', name: 'Starter', startingAt: null, badge: 'Automation', bestFor: 'Automate one workflow or process', highlights: ['AI workflow automation', 'Integration with your existing tools', 'Deployment & handover'] },
      { id: 'saas-growth', name: 'Growth', startingAt: null, badge: 'Most Popular', isPopular: true, bestFor: 'Custom app or AI product MVP', highlights: ['Everything in Starter, plus:', 'Custom SaaS app or dashboard', 'AI / LLM features', '2-week agile sprints'] },
      { id: 'saas-enterprise', name: 'Enterprise', startingAt: null, badge: 'Platform Build', bestFor: 'Scalable platforms & enterprise AI', highlights: ['Everything in Growth, plus:', 'Custom LLM solutions', 'Cloud, MLOps & DevOps', 'Security & compliance readiness'] },
    ],
    addons: ['Payment gateway & billing automation', 'Cloud hosting management', 'Annual maintenance', 'AI chatbot / agent'],
  },

  'performance-management-consultancy': {
    plans: [
      { id: 'perf-starter', name: 'Audit', startingAt: null, badge: 'Diagnosis', bestFor: 'Find bottlenecks on your floor', highlights: ['Floor efficiency & SLA audit', 'QA sampling review', 'Findings & action report'] },
      { id: 'perf-growth', name: 'Implementation', startingAt: null, badge: 'Most Popular', isPopular: true, bestFor: 'Fix and systemise performance', highlights: ['Everything in Audit, plus:', 'Performance management system setup', 'QA frameworks & scorecards', 'Coaching cadences'] },
      { id: 'perf-enterprise', name: 'Managed', startingAt: null, badge: 'Ongoing', bestFor: 'Continuous performance governance', highlights: ['Everything in Implementation, plus:', 'Real-time floor telemetry & leaderboards', 'Monthly performance reviews', 'Dedicated performance consultant'] },
    ],
    addons: ['Script adherence audits', 'Trainer-the-trainer programs', 'Custom dashboards', 'SLA audit defense'],
  },

  'digital-marketing': {
    plans: [
      { id: 'dm-starter', name: 'Starter', startingAt: null, badge: 'One Channel', bestFor: 'Start paid ads on one platform', highlights: ['Meta or Google Ads management', 'Campaign setup & creatives guidance', 'Monthly performance report'] },
      { id: 'dm-growth', name: 'Growth', startingAt: null, badge: 'Most Popular', isPopular: true, bestFor: 'Multi-channel lead generation', highlights: ['Everything in Starter, plus:', 'Meta + Google Ads', 'Conversion tracking (GA4, Pixel)', 'Landing page CRO'] },
      { id: 'dm-enterprise', name: 'Enterprise', startingAt: null, badge: 'Full Funnel', bestFor: 'Full-funnel growth & SEO', highlights: ['Everything in Growth, plus:', 'Technical & on-page SEO', 'LinkedIn B2B ABM', 'Attribution dashboards & weekly reviews'] },
    ],
    addons: ['Ad creatives & video', 'Landing page design', 'Server-side tracking (CAPI)', 'Social media management'],
  },

  'recruitment-hiring': {
    plans: [
      { id: 'hire-starter', name: 'Single Hire', startingAt: null, badge: 'One Role', bestFor: 'Fill one open position', highlights: ['Sourcing & screening', 'Vetted shortlist', 'Interview coordination'] },
      { id: 'hire-growth', name: 'Team Hiring', startingAt: null, badge: 'Most Popular', isPopular: true, bestFor: 'Multiple roles across teams', highlights: ['Everything in Single Hire, plus:', 'Multiple concurrent roles', 'Multi-tier technical vetting', 'Offer & joining follow-up'] },
      { id: 'hire-enterprise', name: 'Hiring Partner', startingAt: null, badge: 'Ongoing', bestFor: 'Continuous or executive hiring', highlights: ['Everything in Team Hiring, plus:', 'Executive & specialised search', 'Contract & project staffing', 'Dedicated recruiter'] },
    ],
    addons: ['Background verification', 'Salary benchmarking', 'Employer branding', 'Contract staffing'],
  },

  'hr-consulting-advisory': {
    plans: [
      { id: 'hr-adv-audit', name: 'HR Audit & Policy Kit', startingAt: null, badge: 'Foundation', bestFor: 'Growing companies formalizing HR basics', highlights: ['HR Audit & Process Evaluation', 'HR Policy Development & Handbook', 'Organisation Structure & Job Design'] },
      { id: 'hr-adv-setup', name: 'Department Setup & PMS', startingAt: null, badge: 'Most Popular', isPopular: true, bestFor: 'Scaling teams building structured people ops', highlights: ['Everything in Foundation, plus:', 'HR Department Setup & SOPs', 'Compensation & Benefits Structuring', 'Performance Management Systems'] },
      { id: 'hr-adv-retainer', name: 'Strategic HR Transformation', startingAt: null, badge: 'Advisory Retainer', bestFor: 'Multi-team organizations & CXO leadership', highlights: ['Everything in Setup & PMS, plus:', 'Employee Engagement & Retention Programs', 'Workforce Planning & Budgeting', 'Ongoing Management Advisory'] },
    ],
    addons: ['POSH policy & committee setup', 'Job evaluation & grading', 'Engagement pulse surveys', 'Quarterly HR health audits'],
  },

  'human-resource-outsourcing': {
    plans: [
      { id: 'hro-shared', name: 'HR Shared Services', startingAt: null, badge: 'Essential Ops', bestFor: 'Delegated HR letters, files & helpdesk', highlights: ['Employee Records & Documentation', 'Onboarding & Offboarding checklists', 'HR Helpdesk & Query Management'] },
      { id: 'hro-virtual', name: 'Virtual HR Department', startingAt: null, badge: 'Most Popular', isPopular: true, bestFor: 'Full day-to-day remote HR management', highlights: ['Everything in Shared Services, plus:', 'Leave & Attendance Management', 'Employee Grievance Management', 'Monthly HR MIS & Reporting'] },
      { id: 'hro-enterprise', name: 'Managed HRO Operations', startingAt: null, badge: 'Dedicated Pod', bestFor: 'Multi-location enterprises outsourcing full HRO', highlights: ['Everything in Virtual HR, plus:', 'End-to-End Employee Lifecycle Ops', 'HR Department Management Lead', 'Dedicated shared-services SLA desk'] },
    ],
    addons: ['Employee confirmation audits', 'Multi-site attendance coordination', 'Background check workflow', 'Policy adoption briefings'],
  },

  'learning-development-management': {
    plans: [
      { id: 'ld-assessment', name: 'Skill Audit & KRA Map', startingAt: null, badge: 'Diagnostic', bestFor: 'Identifying team skill gaps and role metrics', highlights: ['Training Needs Assessment', 'KPI & KRA Development', 'Competency Mapping Matrix'] },
      { id: 'ld-programs', name: 'Managed Training & L&D', startingAt: null, badge: 'Most Popular', isPopular: true, bestFor: 'Ongoing technical, soft-skill & manager training', highlights: ['Everything in Diagnostic, plus:', 'Managerial & Supervisory Training', 'Soft Skills & Behavioural Cohorts', 'Performance Appraisal Management'] },
      { id: 'ld-academy', name: 'Leadership & Succession', startingAt: null, badge: 'Enterprise L&D', bestFor: 'Building internal leadership bench strength', highlights: ['Everything in Managed L&D, plus:', 'Leadership Development Programs', 'Employee Development Planning (IDPs)', 'Succession Planning & Governance'] },
    ],
    addons: ['Pre/post skill assessments', 'LMS course tracking', 'Department workshop facilitation', 'Annual appraisal calibration'],
  },

  'recruitment-process-outsourcing': {
    plans: [
      { id: 'rpo-project', name: 'Project RPO', startingAt: null, badge: 'Focused Surge', bestFor: 'Time-bound hiring bursts across 5–25 roles', highlights: ['Role calibration & sourcing strategy', 'Candidate Sourcing & Screening', 'Interview Management & Coordination'] },
      { id: 'rpo-embedded', name: 'Embedded Recruiter Pod', startingAt: null, badge: 'Most Popular', isPopular: true, bestFor: 'Continuous IT, Non-IT or BPO hiring engines', highlights: ['Everything in Project RPO, plus:', 'Dedicated Recruitment Team Deployment', 'IT, Non-IT & Contact Centre tracks', 'Weekly Recruitment Analytics & MIS'] },
      { id: 'rpo-enterprise', name: 'Full-Cycle Enterprise RPO', startingAt: null, badge: 'End-to-End', bestFor: 'Multi-location volume + leadership hiring', highlights: ['Everything in Embedded Pod, plus:', 'Bulk & Volume Hiring drives', 'Executive Search & Mid-Level tracks', 'Full Recruitment Ops governance'] },
    ],
    addons: ['Campus & walk-in hiring drives', 'Voice/accent screening tests', 'Offer-to-joining engagement', 'Custom ATS funnel reporting'],
  },

  'staffing-workforce-management': {
    plans: [
      { id: 'staff-flex', name: 'Temporary & Project', startingAt: null, badge: 'Agile Supply', bestFor: 'Seasonal peaks & milestone project teams', highlights: ['Temporary & Project-Based Staffing', 'Pre-verified credential screening', 'Fast mobilization timelines'] },
      { id: 'staff-contract', name: 'Managed Contract Workforce', startingAt: null, badge: 'Most Popular', isPopular: true, bestFor: 'Ongoing IT, Non-IT & operational augmentation', highlights: ['Everything in Agile Supply, plus:', 'IT & Non-IT Contract Staffing', 'Workforce Augmentation & Rosters', 'Contract Workforce Administration'] },
      { id: 'staff-enterprise', name: 'Bulk & Vendor Governance', startingAt: null, badge: 'Enterprise Scale', bestFor: 'Multi-site manpower & sub-vendor oversight', highlights: ['Everything in Managed Contract, plus:', 'Bulk Manpower Deployment', 'Manpower Planning & Allocation', 'Vendor & Contractor Coordination'] },
    ],
    addons: ['Background & KYC verification', 'Shift roster planning', 'Multi-vendor timesheet reconciliation', 'Replacement SLA protection'],
  },

  'payroll-management-outsourcing': {
    plans: [
      { id: 'pay-core', name: 'Core Payroll Run', startingAt: null, badge: 'Monthly Cycle', bestFor: 'Growing companies moving off manual Excel', highlights: ['Monthly Salary Processing & Payslips', 'Attendance & Leave Integration', 'TDS & Salary Tax Coordination'] },
      { id: 'pay-managed', name: 'Managed Payroll & F&F', startingAt: null, badge: 'Most Popular', isPopular: true, bestFor: 'Teams with incentives, overtime & exits', highlights: ['Everything in Core Payroll, plus:', 'CTC Structure & Variable Incentives', 'Overtime, Arrears & Reimbursements', 'Full & Final Settlement Management'] },
      { id: 'pay-multi', name: 'Multi-Location Enterprise', startingAt: null, badge: 'Multi-State', bestFor: 'Pan-India offices with complex cost centres', highlights: ['Everything in Managed Payroll, plus:', 'Multi-Location Payroll Management', 'Payroll Variance Reconciliation', 'Department Cost-Centre & JV MIS'] },
    ],
    addons: ['Form 12BB investment proof verification', 'Bonus & arrear lump-sum runs', 'Payroll audit reconciliation', 'Employee payroll query desk'],
  },

  'statutory-compliance-labour-law': {
    plans: [
      { id: 'comp-monthly', name: 'Monthly Statutory Filings', startingAt: null, badge: 'EPF / ESIC / PT', bestFor: 'Punctual monthly challans & statutory deductions', highlights: ['EPF & ESIC Monthly ECR Filings', 'PT & Labour Welfare Fund Returns', 'TDS Coordination & Calendar Alerts'] },
      { id: 'comp-establishment', name: 'Establishment & Registers', startingAt: null, badge: 'Most Popular', isPopular: true, bestFor: 'Multi-branch compliance & CLRA governance', highlights: ['Everything in Monthly Filings, plus:', 'Shops & Establishments Registrations', 'Contract Labour (CLRA) Compliance', 'Statutory Registers & Wage Audits'] },
      { id: 'comp-advisory', name: 'Audit & Labour Codes Shield', startingAt: null, badge: 'Full Governance', bestFor: 'Zero-surprise inspection & contractor oversight', highlights: ['Everything in Establishment, plus:', 'Bonus, Gratuity & Maternity Audits', 'Labour Licence & Renewal Assistance', 'Labour Codes Compliance Advisory'] },
    ],
    addons: ['Legacy inspection notice review', 'Contractor vendor audit packs', 'New branch S&E registrations', 'Quarterly statutory gap check'],
  },

  'hr-technology-digital-transformation': {
    plans: [
      { id: 'hrtech-audit', name: 'Stack Consulting & Data Prep', startingAt: null, badge: 'Blueprint', bestFor: 'Cleaning employee records & picking HR tools', highlights: ['HR Technology Consulting', 'HR Data Management & Migration', 'Digital Workflow Blueprint'] },
      { id: 'hrtech-rollout', name: 'HRMS / ATS & ESS Rollout', startingAt: null, badge: 'Most Popular', isPopular: true, bestFor: 'Paperless onboarding, leave & self-service', highlights: ['Everything in Blueprint, plus:', 'HRMS & ATS Implementation', 'Digital Onboarding & ESS Portal', 'Attendance & Leave Automation'] },
      { id: 'hrtech-integrated', name: 'Automated People Ecosystem', startingAt: null, badge: 'Custom & Scale', bestFor: 'Full payroll APIs, analytics & ongoing support', highlights: ['Everything in Rollout, plus:', 'Payroll System Integration', 'HR Analytics & Executive Dashboards', 'Workflow Automation & Support SLA'] },
    ],
    addons: ['Biometric device feed integration', 'Slack / Teams approval workflows', 'Custom executive headcount BI views', 'Annual HRMS admin support'],
  },
};

// ═══════════════════════════════════════════════════════════════════
// Helpers
// ═══════════════════════════════════════════════════════════════════

/**
 * Display label for an indicative plan price
 */
export function getPlanPriceLabel() {
  return 'Custom quote';
}

/**
 * Resolve a service slug (or alias / title) to its plans + add-ons
 */
export function getServicePlans(serviceSlugOrTitle) {
  if (!serviceSlugOrTitle) return null;
  const normalized = serviceSlugOrTitle.toLowerCase().trim();
  if (SERVICE_PLANS[normalized]) return SERVICE_PLANS[normalized];
  if (normalized.startsWith('web-dev') || normalized.includes('website development')) return SERVICE_PLANS['web-development'];
  if (normalized.includes('payroll')) return SERVICE_PLANS['payroll-compensation'];
  if (normalized.includes('bookkeeping')) return SERVICE_PLANS['bookkeeping-accountancy'];
  return null;
}
