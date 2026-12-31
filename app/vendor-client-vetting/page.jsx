import '../home.css';
import GridBackdrop from '../../components/GridBackdrop';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import ClientScripts from '../../components/ClientScripts';
import ServiceFaqAccordion from '../../components/ServiceFaqAccordion';
import VettingForm from './VettingForm';
import SvgIcon from '../../components/SvgIcon';

export const metadata = {
  title: 'Vendor & Client Vetting, Due Diligence Consultancy',
  description:
    'Two-sided vetting for businesses in India, the US, Canada and Dubai. We verify vendors and clients before you sign, reducing risk and disputes.',
  keywords:
    'vendor due diligence, vendor vetting, client vetting, supplier verification, third-party risk assessment, business partner verification, procurement risk consultancy',
  openGraph: {
    title: 'Vendor & Client Vetting — Reddington Global',
    description:
      'Good partnerships start with proof, not promises. We vet both sides of every deal so you start work with confidence.',
    type: 'website',
    images: [{ url: '/assets/img/trial-logo-opt.png', width: 800, height: 485, alt: 'Reddington Global' }],
  },
};

const approach = [
  {
    icon: 'building',
    title: 'For clients',
    desc: 'Know that the vendor can actually do the job, is legally sound and has a record you can verify.',
  },
  {
    icon: 'handshake',
    title: 'For vendors',
    desc: 'Know that the client is real, funded, clear about what they want and fair to work with.',
  },
  {
    icon: 'scale',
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
  { tone: 'verified', label: 'Verified', desc: 'Meets our standard. Proceed with normal safeguards.' },
  { tone: 'conditional', label: 'Verified with conditions', desc: 'Sound overall, with specific risks to manage before or during the engagement.' },
  { tone: 'declined', label: 'Not recommended', desc: 'Material concerns found. We explain why and what would change our view.' },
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
    'Service providers, agencies and consultants',
    'Manufacturers, suppliers and contractors',
    'BPOs and outsourcing firms',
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
    a: 'It depends on the scope and the number of parties. We confirm the timeline and quote in writing after your consultation, before any work begins.',
  },
];

function CheckList({ items }) {
  return (
    <ul className="vetting-checklist">
      {items.map((item) => (
        <li key={item} className="vetting-checklist__item">
          <span className="vetting-checklist__icon" aria-hidden="true">✓</span>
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

export default function VendorClientVettingPage() {
  return (
    <div className="rg-v2-scope">
      <GridBackdrop />
      <div className="progress" id="progressBar" aria-hidden="true"></div>
      <Header />

      <main>
        {/* ══════════ HERO ══════════ */}
        <section className="svc-hero">
          <div
            className="svc-hero__bg"
            // Soft blur and slight darkening keep the hero text readable; the scale hides blurred edges
            style={{ backgroundImage: 'url(/assets/img/svc-compliance-opt.webp)', filter: 'blur(4px) brightness(0.8)', transform: 'scale(1.06)' }}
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
        <section className="vetting-problem-band">
          <div className="container vetting-problem-band__inner">
            <h2 className="vetting-problem-band__title">
              Most failed projects were doomed before they started.
            </h2>
            <p className="vetting-problem-band__copy">
              Clients hire vendors who look great on paper but can&apos;t deliver. Vendors take on clients who change scope, pay late or never had the budget. Both sides lose time, money and reputation.
            </p>
            <p className="vetting-problem-band__copy vetting-problem-band__copy--last">
              The cause is the same every time: <strong>nobody checked the other party properly.</strong>
            </p>
            <p className="vetting-problem-band__geo">
              <SvgIcon name="globe" size={16} className="vetting-problem-band__geo-icon" /> We vet clients and vendors in <strong>India · United States · Canada · Dubai (UAE)</strong>
            </p>
          </div>
        </section>

        {/* ══════════ OUR APPROACH ══════════ */}
        <section className="section vetting-section" id="approach">
          <div className="container">
            <SectionHead
              eyebrow="Our Approach"
              title="We vet both sides, so neither side is"
              accent="guessing."
              lead="Most due diligence only looks at the vendor. We look at both, because a deal only works when each party is capable, honest and ready."
            />
            <div className="vetting-grid vetting-grid--approach">
              {approach.map((item) => (
                <div key={item.title} className="vetting-card">
                  <div className="vetting-card__icon"><SvgIcon name={item.icon} size={30} /></div>
                  <h3 className="vetting-card__title">{item.title}</h3>
                  <p className="vetting-card__text">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ HOW IT WORKS ══════════ */}
        <section className="section vetting-section vetting-section--alt" id="how-it-works">
          <div className="container">
            <SectionHead eyebrow="How It Works" title="Five steps to a" accent="safer start." />
            <div className="vetting-grid vetting-grid--steps">
              {steps.map((s) => (
                <div key={s.step} className="vetting-card vetting-step-card">
                  <span className="vetting-step-card__num">
                    STEP {s.step}
                  </span>
                  <h3 className="vetting-card__title vetting-step-card__title">{s.title}</h3>
                  <p className="vetting-card__text vetting-card__text--sm">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ WHAT WE CHECK ══════════ */}
        <section className="section vetting-section" id="what-we-check">
          <div className="container">
            <SectionHead
              eyebrow="What We Check"
              title="The same standard for"
              accent="both sides."
            />
            <div className="vetting-grid vetting-grid--two">
              <div className="vetting-card">
                <h3 className="vetting-card__title vetting-card__title--lg">
                  <SvgIcon name="search" size={18} className="vetting-inline-accent" /> Vendor vetting
                </h3>
                <CheckList items={vendorChecks} />
              </div>
              <div className="vetting-card">
                <h3 className="vetting-card__title vetting-card__title--lg">
                  <SvgIcon name="search" size={18} className="vetting-inline-accent" /> Client vetting
                </h3>
                <CheckList items={clientChecks} />
              </div>
            </div>
          </div>
        </section>

        {/* ══════════ REPORT OUTCOMES ══════════ */}
        <section className="section vetting-section vetting-section--alt" id="report">
          <div className="container">
            <SectionHead
              eyebrow="Report Outcomes"
              title="A clear, scored"
              accent="verdict."
              lead="Every report includes strengths, red and amber flags, and practical steps to reduce risk."
            />
            <div className="vetting-grid vetting-grid--outcomes">
              {outcomes.map((o) => (
                <div key={o.label} className={`vetting-card vetting-outcome-card vetting-outcome-card--${o.tone}`}>
                  <h3 className="vetting-outcome-card__title">
                    <SvgIcon name="dot" size={12} /> {o.label}
                  </h3>
                  <p className="vetting-card__text">{o.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ FOR CLIENTS / FOR VENDORS ══════════ */}
        <section className="section vetting-section">
          <div className="container">
            <div className="vetting-grid vetting-grid--two">
              <div id="for-clients" className="vetting-card vetting-card--role">
                <p className="eyebrow">For Clients</p>
                <h2 className="vetting-role-title">
                  Hire the right vendor <span className="gold-italic">the first time.</span>
                </h2>
                <p className="vetting-card__text vetting-mb-18">
                  We verify who you are about to work with, before you commit budget, time and reputation.
                </p>
                <CheckList items={forClients.points} />
                <p className="vetting-card__text vetting-mt-18">
                  <strong className="vetting-card__strong">Why clients also get vetted:</strong> a good vendor only performs well for a client who is clear, funded and reasonable. We help you present a strong brief and a credible commitment, which attracts better vendors and better pricing.
                </p>
                <p className="vetting-card__sublabel">Who it&apos;s for</p>
                <CheckList items={forClients.who} />
                <a href="#apply" className="btn btn--gold vetting-mt-22">
                  Request a Vendor Check
                </a>
              </div>

              <div id="for-vendors" className="vetting-card vetting-card--role">
                <p className="eyebrow">For Vendors</p>
                <h2 className="vetting-role-title">
                  Win trusted clients, <span className="gold-italic">and prove you&apos;re one.</span>
                </h2>
                <p className="vetting-card__text vetting-mb-18">
                  Get independently verified, stand out from competitors and protect your business from risky clients.
                </p>
                <CheckList items={forVendors.points} />
                <p className="vetting-card__text vetting-mt-18">
                  <strong className="vetting-card__strong">Why vendors benefit from client vetting:</strong> unpaid invoices, shifting scope and unclear approvals cost vendors dearly. We tell you who you&apos;re really dealing with before you start work.
                </p>
                <p className="vetting-card__sublabel">Who it&apos;s for</p>
                <CheckList items={forVendors.who} />
                <a href="#apply" className="btn btn--gold vetting-mt-22">
                  Apply for Vendor Verification
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════ WHY US + PRINCIPLES ══════════ */}
        <section className="section vetting-section vetting-section--alt" id="why-us">
          <div className="container">
            <SectionHead eyebrow="Why Reddington Global" title="Verified on" accent="both sides." />
            <div className="vetting-grid vetting-grid--outcomes">
              {whyUs.map((item) => (
                <div key={item.title} className="vetting-card">
                  <h3 className="vetting-card__title">{item.title}</h3>
                  <p className="vetting-card__text">{item.desc}</p>
                </div>
              ))}
            </div>

            <h3 className="vetting-principles-heading">Our principles</h3>
            <div className="vetting-grid vetting-grid--steps">
              {principles.map((p, i) => (
                <div key={p.title} className="vetting-card vetting-card--compact">
                  <span className="vetting-principle-num">
                    0{i + 1}
                  </span>
                  <h4 className="vetting-principle-title">{p.title}</h4>
                  <p className="vetting-card__text vetting-card__text--xs">{p.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ FAQ ══════════ */}
        <section className="section vetting-section" id="faqs">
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
                  <span className="ct-channel__icon"><SvgIcon name="calendar" size={20} /></span>
                  <span className="ct-channel__text">
                    <span className="ct-channel__label">Book a Consultation</span>
                    <span className="ct-channel__value">1-on-1 Free Callback</span>
                  </span>
                </a>
                <a href="tel:+919818224995" className="ct-channel">
                  <span className="ct-channel__icon"><SvgIcon name="phone" size={20} /></span>
                  <span className="ct-channel__text">
                    <span className="ct-channel__label">Call Us</span>
                    <span className="ct-channel__value">+91 98182 24995</span>
                  </span>
                </a>
                <a href="mailto:sales@reddingtonglobal.com" className="ct-channel">
                  <span className="ct-channel__icon"><SvgIcon name="mail" size={20} /></span>
                  <span className="ct-channel__text">
                    <span className="ct-channel__label">Email Us</span>
                    <span className="ct-channel__value">sales@reddingtonglobal.com</span>
                  </span>
                </a>
              </div>
            </div>

            <div className="ct-form-wrap">
              <VettingForm />
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <button className="totop" id="toTop" aria-label="Back to top">↑</button>
      <ClientScripts />
    </div>
  );
}
