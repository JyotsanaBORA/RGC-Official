import SiteNav from '../../components/SiteNav';
import SiteFooter from '../../components/SiteFooter';
import ClientScripts from '../../components/ClientScripts';
import ServiceFaqAccordion from '../../components/ServiceFaqAccordion';
import BpoPartnerForm from './BpoPartnerForm';

export const metadata = {
  title: 'Vendor & Client Vetting, Due Diligence Consultancy',
  description:
    'Two-sided vetting for businesses in India, the US, Canada and Dubai. We verify vendors and clients before you sign, reducing risk and disputes.',
  keywords:
    'vendor due diligence, vendor vetting, client vetting, supplier verification, third-party risk assessment, business partner verification, procurement risk consultancy, BPO due diligence',
  openGraph: {
    title: 'Vendor & Client Vetting — Reddington Global',
    description:
      'Good partnerships start with proof, not promises. We vet both sides of every deal so you start work with confidence.',
    type: 'website',
    images: [{ url: '/assets/img/rgc-logo-opt.png', width: 800, height: 456, alt: 'Reddington Global' }],
  },
};

const approach = [
  {
    icon: '🏢',
    title: 'For clients',
    desc: 'Know that the vendor can actually do the job, is legally sound and has a record you can verify.',
  },
  {
    icon: '🤝',
    title: 'For vendors',
    desc: 'Know that the client is real, funded, clear about what they want and fair to work with.',
  },
  {
    icon: '⚖️',
    title: 'For everyone',
    desc: 'An independent check that keeps the relationship on facts, not assumptions.',
  },
];

const steps = [
  { step: '01', title: 'Brief', desc: 'Tell us about the project, the parties and what matters most to you.' },
  { step: '02', title: 'Vet', desc: 'We check documents, references, finances, compliance and track record on both sides.' },
  { step: '03', title: 'Report', desc: 'You receive a clear, scored report with strengths, risks and recommended safeguards.' },
  { step: '04', title: 'Match & Align', desc: 'We help both parties agree on scope, terms and expectations before work begins.' },
  { step: '05', title: 'Stay Assured', desc: 'Optional milestone check-ins keep the relationship healthy after kick-off.' },
];

const vendorChecks = [
  'Legal registration and ownership',
  'Financial health and stability',
  'Technical or operational capability',
  'Certifications, licences and compliance',
  'Client references and past delivery',
  'Security and data-handling practices',
  'Capacity and key-person dependency',
];

const clientChecks = [
  'Legal registration and ownership',
  'Funding, budget and payment history',
  'Clarity of requirements and scope',
  'Decision-making authority and process',
  'Vendor references and past dealings',
  'Fair contract and dispute track record',
  'Timeline realism and readiness to start',
];

const outcomes = [
  { color: '#047857', bg: '#ECFDF5', label: '🟢 Verified', desc: 'Meets our standard. Proceed with normal safeguards.' },
  { color: '#B45309', bg: '#FFFBEB', label: '🟡 Verified with conditions', desc: 'Sound overall, with specific risks to manage before or during the engagement.' },
  { color: '#B91C1C', bg: '#FEF2F2', label: '🔴 Not recommended', desc: 'Material concerns found. We explain why and what would change our view.' },
];

const whyUs = [
  { title: 'Working for you', desc: 'We act on behalf of whoever hires us, client or vendor, and check the other side as thoroughly as if it were our own deal.' },
  { title: 'Evidence over opinion', desc: 'Every finding is backed by documents, references or checks we can show you.' },
  { title: 'Clear, usable reports', desc: 'No jargon. You get a decision-ready summary, not a 60-page file.' },
  { title: 'Confidential by default', desc: "Each party's sensitive information stays protected and is shared only as agreed." },
];

const forClients = {
  points: [
    'A verified vendor profile covering legal status, finances, capability and references.',
    'A risk score and a plain-language summary of strengths and concerns.',
    'Side-by-side comparison if you are choosing between several vendors.',
    'Recommended contract safeguards, such as milestones, payment terms and exit clauses.',
    'Help sharpening your own brief, so the vendor can quote accurately and deliver well.',
  ],
  who: [
    'Companies outsourcing a major project or service',
    'Procurement and operations teams onboarding new suppliers',
    'Founders and small businesses without in-house due diligence',
    'Organisations entering new markets or partnerships',
  ],
};

const forVendors = {
  points: [
    'An independent report that shortens the client’s own due diligence and speeds up deals.',
    'Client checks before you commit: funding, scope clarity, payment behaviour and authority to sign.',
    'Early warning on unrealistic timelines, scope creep or payment risk.',
    'Support with fair terms, so you are protected as well as the client.',
  ],
  who: [
    'BPOs, call centers and service providers',
    'Agencies, consultants and contractors',
    'Manufacturers and suppliers',
    'Growing firms that want to compete for larger clients',
  ],
};

const principles = [
  { title: 'Independence', desc: 'We do not take referral fees from vendors or kickbacks from clients.' },
  { title: 'Same standard', desc: 'Every party is checked against the same standard, whoever hires us.' },
  { title: 'Verification', desc: 'We confirm claims with source documents, registries and direct references.' },
  { title: 'Confidentiality', desc: 'Information is used only for the vetting purpose and shared only with consent.' },
  { title: 'Transparency', desc: 'You see how a score was reached and can respond to any finding.' },
];

const faqs = [
  {
    q: 'Why do you vet the client as well as the vendor?',
    a: 'Because projects fail from both directions. Unclear briefs, missing budgets and late payments hurt vendors, and they also hurt clients when the vendor walks away or cuts corners.',
  },
  {
    q: 'Who pays for the vetting?',
    a: 'The party that hires us pays, whether that is the client or the vendor, and we carry out the vetting on their behalf. Our findings are still based on evidence, not on who is paying.',
  },
  {
    q: 'Which countries do you cover?',
    a: 'We vet clients and vendors in India, the United States, Canada and Dubai (UAE), including cross-border deals between these markets.',
  },
  {
    q: 'Do you work for the party that hired you?',
    a: 'Yes. We act on behalf of whoever hires us. Our findings are based on evidence, so you get an honest picture, even when it is not what you hoped to hear.',
  },
  {
    q: 'Will the other party see my information?',
    a: 'Only what you agree to share. Sensitive details stay confidential, and we share conclusions, not raw private data, unless you consent.',
  },
  {
    q: 'What if a party fails the vetting?',
    a: 'We explain the concerns and what would need to change. Many parties can be re-assessed after fixing the issues.',
  },
  {
    q: 'Is this a legal or financial guarantee?',
    a: 'No. Our report is a professional assessment based on the information and checks available at the time. It supports your decision but is not legal advice or a guarantee of performance.',
  },
  {
    q: 'How long does it take and what does it cost?',
    a: 'It depends on the scope and the number of parties. We confirm the timeline and quote in writing after the ₹99 consultation, before any work begins.',
  },
];

const cardStyle = {
  background: '#FFFFFF',
  border: '1px solid rgba(212, 159, 45, 0.22)',
  borderRadius: '16px',
  padding: '26px 22px',
  boxShadow: '0 4px 20px rgba(40, 20, 10, 0.04)',
};

const h3Style = { fontSize: '17px', fontWeight: '750', color: '#140A03', marginBottom: '8px', lineHeight: '1.3' };
const pStyle = { color: '#4A3E36', fontSize: '14.5px', lineHeight: '1.65' };

function CheckList({ items }) {
  return (
    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '10px' }}>
      {items.map((item) => (
        <li key={item} style={{ ...pStyle, display: 'flex', gap: '10px' }}>
          <span style={{ color: '#D49F2D', fontWeight: '800' }}>✓</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function SectionHead({ eyebrow, title, accent, lead }) {
  return (
    <div className="section__head">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="section__title">
        {title} <span className="gold-italic">{accent}</span>
      </h2>
      {lead && <p className="lead">{lead}</p>}
    </div>
  );
}

export default function BpoPartnershipsPage() {
  return (
    <>
      <div className="progress" id="progressBar" aria-hidden="true"></div>
      <SiteNav />

      <main>
        {/* ══════════ HERO ══════════ */}
        <section className="svc-hero">
          <div
            className="svc-hero__bg"
            // Soft blur and slight darkening keep the hero text readable; the scale hides blurred edges
            style={{ backgroundImage: 'url(/assets/img/svc-bpo-opt.webp)', filter: 'blur(4px) brightness(0.8)', transform: 'scale(1.06)' }}
          ></div>
          <div className="svc-hero__veil"></div>
          <div className="container svc-hero__content">
            <p className="eyebrow">Independent · Evidence-Based · Working for You</p>
            <h1 className="svc-hero__title">
              Good partnerships start with <span className="gold-italic">proof, not promises.</span>
            </h1>
            <p className="svc-hero__tagline">
              Reddington Global vets both sides of every deal. We verify vendors for capability, compliance and reliability, and clients for clarity, funding and fair dealing, so you start work with confidence.
            </p>
            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', marginTop: '10px' }}>
              <a href="#for-clients" className="btn btn--gold">
                Get a Client Check
              </a>
              <a href="#for-vendors" className="btn btn--ghost">
                Get Vetted as a Vendor
              </a>
            </div>
          </div>
        </section>

        {/* ══════════ THE PROBLEM ══════════ */}
        <section style={{ background: '#140A03', padding: '48px 0' }}>
          <div className="container" style={{ maxWidth: '860px', textAlign: 'center' }}>
            <h2 style={{ color: '#F6D97E', fontSize: 'clamp(24px, 3vw, 32px)', fontWeight: '800', marginBottom: '14px' }}>
              Most failed projects were doomed before they started.
            </h2>
            <p style={{ color: '#F8EEE8', fontSize: '16px', lineHeight: '1.7', margin: '0 0 10px' }}>
              Clients hire vendors who look great on paper but can&apos;t deliver. Vendors take on clients who change scope, pay late or never had the budget. Both sides lose time, money and reputation.
            </p>
            <p style={{ color: '#F8EEE8', fontSize: '16px', lineHeight: '1.7', margin: 0 }}>
              The cause is the same every time: <strong style={{ color: '#F6D97E' }}>nobody checked the other party properly.</strong>
            </p>
            <p style={{ color: 'rgba(248,238,232,0.75)', fontSize: '14px', letterSpacing: '0.04em', margin: '22px 0 0' }}>
              🌍 We vet clients and vendors in <strong style={{ color: '#F8EEE8' }}>India · United States · Canada · Dubai (UAE)</strong>
            </p>
          </div>
        </section>

        {/* ══════════ OUR APPROACH ══════════ */}
        <section className="section" id="approach" style={{ background: '#FDFBF7' }}>
          <div className="container">
            <SectionHead
              eyebrow="Our Approach"
              title="We vet both sides, so neither side is"
              accent="guessing."
              lead="Most due diligence only looks at the vendor. We look at both, because a deal only works when each party is capable, honest and ready."
            />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '22px', marginTop: '32px' }}>
              {approach.map((item) => (
                <div key={item.title} style={cardStyle}>
                  <div style={{ fontSize: '32px', marginBottom: '14px' }}>{item.icon}</div>
                  <h3 style={h3Style}>{item.title}</h3>
                  <p style={pStyle}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ HOW IT WORKS ══════════ */}
        <section className="section" id="how-it-works" style={{ background: '#F7F3EC' }}>
          <div className="container">
            <SectionHead eyebrow="How It Works" title="Five steps to a" accent="safer start." />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginTop: '36px' }}>
              {steps.map((s) => (
                <div
                  key={s.step}
                  style={{
                    background: '#FFFFFF',
                    borderTop: '3px solid #D49F2D',
                    borderRight: '1px solid rgba(212, 159, 45, 0.2)',
                    borderBottom: '1px solid rgba(212, 159, 45, 0.2)',
                    borderLeft: '1px solid rgba(212, 159, 45, 0.2)',
                    borderRadius: '14px',
                    padding: '22px 18px',
                  }}
                >
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: '800', color: '#D49F2D', letterSpacing: '0.1em' }}>
                    STEP {s.step}
                  </span>
                  <h3 style={{ ...h3Style, margin: '10px 0 8px' }}>{s.title}</h3>
                  <p style={{ ...pStyle, fontSize: '14px' }}>{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ WHAT WE CHECK ══════════ */}
        <section className="section" id="what-we-check" style={{ background: '#FDFBF7' }}>
          <div className="container">
            <SectionHead
              eyebrow="What We Check"
              title="The same standard for"
              accent="both sides."
            />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '22px', marginTop: '32px' }}>
              <div style={cardStyle}>
                <h3 style={{ ...h3Style, fontSize: '19px', marginBottom: '16px' }}>🔍 Vendor vetting</h3>
                <CheckList items={vendorChecks} />
              </div>
              <div style={cardStyle}>
                <h3 style={{ ...h3Style, fontSize: '19px', marginBottom: '16px' }}>🔍 Client vetting</h3>
                <CheckList items={clientChecks} />
              </div>
            </div>
          </div>
        </section>

        {/* ══════════ REPORT OUTCOMES ══════════ */}
        <section className="section" id="report" style={{ background: '#F7F3EC' }}>
          <div className="container">
            <SectionHead
              eyebrow="Report Outcomes"
              title="A clear, scored"
              accent="verdict."
              lead="Every report includes strengths, red and amber flags, and practical steps to reduce risk."
            />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginTop: '32px' }}>
              {outcomes.map((o) => (
                <div key={o.label} style={{ ...cardStyle, background: o.bg, borderColor: o.bg }}>
                  <h3 style={{ fontSize: '19px', fontWeight: '800', color: o.color, marginBottom: '8px' }}>{o.label}</h3>
                  <p style={pStyle}>{o.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ FOR CLIENTS / FOR VENDORS ══════════ */}
        <section className="section" style={{ background: '#FDFBF7' }}>
          <div className="container">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
              <div id="for-clients" style={{ ...cardStyle, padding: '32px 28px', scrollMarginTop: '100px' }}>
                <p className="eyebrow">For Clients</p>
                <h2 style={{ fontSize: '26px', fontWeight: '800', color: '#140A03', margin: '6px 0 8px' }}>
                  Hire the right vendor <span className="gold-italic">the first time.</span>
                </h2>
                <p style={{ ...pStyle, marginBottom: '18px' }}>
                  We verify who you are about to work with, before you commit budget, time and reputation.
                </p>
                <CheckList items={forClients.points} />
                <p style={{ ...pStyle, marginTop: '18px' }}>
                  <strong style={{ color: '#140A03' }}>Why clients also get vetted:</strong> a good vendor only performs well for a client who is clear, funded and reasonable. We help you present a strong brief and a credible commitment, which attracts better vendors and better pricing.
                </p>
                <p style={{ ...pStyle, marginTop: '14px', fontWeight: '700', color: '#140A03' }}>Who it&apos;s for</p>
                <CheckList items={forClients.who} />
                <a href="#apply" className="btn btn--gold" style={{ marginTop: '22px' }}>
                  Request a Vendor Check
                </a>
              </div>

              <div id="for-vendors" style={{ ...cardStyle, padding: '32px 28px', scrollMarginTop: '100px' }}>
                <p className="eyebrow">For Vendors</p>
                <h2 style={{ fontSize: '26px', fontWeight: '800', color: '#140A03', margin: '6px 0 8px' }}>
                  Win trusted clients, <span className="gold-italic">and prove you&apos;re one.</span>
                </h2>
                <p style={{ ...pStyle, marginBottom: '18px' }}>
                  Get independently verified, stand out from competitors and protect your business from risky clients.
                </p>
                <CheckList items={forVendors.points} />
                <p style={{ ...pStyle, marginTop: '18px' }}>
                  <strong style={{ color: '#140A03' }}>Why vendors benefit from client vetting:</strong> unpaid invoices, shifting scope and unclear approvals cost vendors dearly. We tell you who you&apos;re really dealing with before you start work.
                </p>
                <p style={{ ...pStyle, marginTop: '14px', fontWeight: '700', color: '#140A03' }}>Who it&apos;s for</p>
                <CheckList items={forVendors.who} />
                <a href="#apply" className="btn btn--gold" style={{ marginTop: '22px' }}>
                  Apply for Vendor Verification
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════ WHY US + PRINCIPLES ══════════ */}
        <section className="section" id="why-us" style={{ background: '#F7F3EC' }}>
          <div className="container">
            <SectionHead eyebrow="Why Reddington Global" title="Verified on" accent="both sides." />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginTop: '32px' }}>
              {whyUs.map((item) => (
                <div key={item.title} style={cardStyle}>
                  <h3 style={h3Style}>{item.title}</h3>
                  <p style={pStyle}>{item.desc}</p>
                </div>
              ))}
            </div>

            <h3 style={{ ...h3Style, fontSize: '20px', margin: '44px 0 16px' }}>Our principles</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              {principles.map((p, i) => (
                <div key={p.title} style={{ ...cardStyle, padding: '20px 18px' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: '13px', fontWeight: '800', color: '#D49F2D', letterSpacing: '0.1em' }}>
                    0{i + 1}
                  </span>
                  <h4 style={{ fontSize: '16px', fontWeight: '750', color: '#140A03', margin: '6px 0' }}>{p.title}</h4>
                  <p style={{ ...pStyle, fontSize: '13.5px' }}>{p.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ FAQ ══════════ */}
        <section className="section" id="faqs" style={{ background: '#FDFBF7' }}>
          <div className="container">
            <SectionHead eyebrow="FAQ" title="Questions before you" accent="begin." />
            <div className="svc-faq-sec" style={{ marginTop: '28px' }}>
              <ServiceFaqAccordion service={{ title: 'Vendor & Client Vetting', faqs }} />
            </div>
          </div>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'FAQPage',
                mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
              }),
            }}
          />
        </section>

        {/* ══════════ CONTACT ══════════ */}
        <section className="contact-section" id="apply">
          <div className="container ct-grid">
            <div className="ct-info">
              <p className="eyebrow">Before You Sign</p>
              <h2 className="section__title ct-info__title">
                Let&apos;s check before you <span className="gold-italic">commit.</span>
              </h2>
              <p className="ct-info__sub">
                Talk to us about vetting your next vendor, client or partnership. Your details stay confidential, and we reply within one business day.
              </p>

              <div className="ct-channels" style={{ marginTop: '28px' }}>
                <a href="/contact" className="ct-channel">
                  <span className="ct-channel__icon">📅</span>
                  <span className="ct-channel__text">
                    <span className="ct-channel__label">Book a Consultation</span>
                    <span className="ct-channel__value">1-on-1 call @ ₹99</span>
                  </span>
                </a>
                <a href="tel:+919818224995" className="ct-channel">
                  <span className="ct-channel__icon">📞</span>
                  <span className="ct-channel__text">
                    <span className="ct-channel__label">Call Us</span>
                    <span className="ct-channel__value">+91 98182 24995</span>
                  </span>
                </a>
                <a href="mailto:sales@reddingtonglobal.com" className="ct-channel">
                  <span className="ct-channel__icon">✉️</span>
                  <span className="ct-channel__text">
                    <span className="ct-channel__label">Email Us</span>
                    <span className="ct-channel__value">sales@reddingtonglobal.com</span>
                  </span>
                </a>
              </div>
            </div>

            <div className="ct-form-wrap">
              <BpoPartnerForm />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <button className="totop" id="toTop" aria-label="Back to top">↑</button>
      <ClientScripts />
    </>
  );
}
