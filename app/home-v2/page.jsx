import ReactDOM from 'react-dom';
import './revamp.css';
import RevampHeader from '../../components/revamp/RevampHeader';

export const metadata = {
  title: 'Homepage Revamp Preview',
  description:
    'Parallel UI revamp preview for Reddington Global Consultancy — BPO Due Diligence, Software Development, and Bookkeeping & Accounting.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function HomeV2Page() {
  ReactDOM.preload('/assets/img/hero-poster.webp', { as: 'image', fetchPriority: 'high' });

  return (
    <div className="rg-v2-scope">
      <RevampHeader />

      <main className="rg-v2-main">
        {/* Section 2 Placeholder: Hero Video + Action Strip */}
        <section className="rg-v2-section" id="top-v2">
          <div className="rg-v2-container">
            <div className="rg-v2-stage-card">
              <span className="rg-v2-stage-eyebrow">Section 2 · Next Up</span>
              <h1 className="rg-v2-stage-title">
                Hero Promotional Video &amp; Action Strip
              </h1>
              <p className="rg-v2-stage-desc">
                Header is live on <code>/home-v2</code> with Apple-style frosted glass tokens (`#293865`, `#843054`, `#8BCCB9`, `#C4FFE6`). Ready to build Section 2 (Promotional video + Our Services / Book a Call strip) next.
              </p>
            </div>
          </div>
        </section>

        {/* Section 3 Placeholder: Services Carousel + Animated Avatar Preview */}
        <section className="rg-v2-section" id="services-v2">
          <div className="rg-v2-container">
            <div className="rg-v2-stage-card">
              <span className="rg-v2-stage-eyebrow">Section 3 · Planned</span>
              <h2 className="rg-v2-stage-title">
                Interactive Service Carousel &amp; Avatar Audio-Visual Stage
              </h2>
              <p className="rg-v2-stage-desc">
                Desktop hover/click and mobile tap/scroll-snap service switcher paired with animated service avatars and audio controls.
              </p>
            </div>
          </div>
        </section>

        {/* Section 4 & 5 Placeholder: Clients Marquee + 2-Col Contact */}
        <section className="rg-v2-section" id="contact-v2">
          <div className="rg-v2-container">
            <div className="rg-v2-stage-grid-2">
              <div className="rg-v2-stage-card">
                <span className="rg-v2-stage-eyebrow">Section 5 · Left</span>
                <h2 className="rg-v2-stage-title">Book a Call Form</h2>
                <p className="rg-v2-stage-desc">
                  Preserves `CustomServiceSelect`, `lead-draft` auto-save, and Razorpay ₹99 consultation checkout.
                </p>
              </div>
              <div className="rg-v2-stage-card">
                <span className="rg-v2-stage-eyebrow">Section 5 · Right</span>
                <h2 className="rg-v2-stage-title">Get in Touch &amp; Address</h2>
                <p className="rg-v2-stage-desc">
                  Direct email, phone (`trackContactClick`), and Gurgaon corporate headquarters details.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
