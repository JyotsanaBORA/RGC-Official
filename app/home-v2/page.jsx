import ReactDOM from 'react-dom';
import './revamp.css';
import RevampGridBackdrop from '../../components/revamp/RevampGridBackdrop';
import RevampHeader from '../../components/revamp/RevampHeader';
import RevampHero from '../../components/revamp/RevampHero';
import RevampClientMarquee from '../../components/revamp/RevampClientMarquee';
import RevampContactSection from '../../components/revamp/RevampContactSection';
import RevampFaq from '../../components/revamp/RevampFaq';
import RevampFooter from '../../components/revamp/RevampFooter';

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
      <RevampGridBackdrop />
      <RevampHeader />

      <main className="rg-v2-main">
        {/* Section 2: Full-bleed Split Hero (Advertising Hook + Promotional Video + Transparent Action Strip) */}
        <RevampHero />

        {/* Section 3 Placeholder: Services Carousel + Animated Avatar Preview (Scheduled last) */}
        <section className="rg-v2-section" id="services-v2">
          <div className="rg-v2-container">
            <div className="rg-v2-stage-card">
              <span className="rg-v2-stage-eyebrow">Section 3 · Deferred Until Last</span>
              <h2 className="rg-v2-stage-title">
                Interactive Service Carousel &amp; Avatar Audio-Visual Stage
              </h2>
              <p className="rg-v2-stage-desc">
                Desktop hover/click and mobile tap/scroll-snap service switcher paired with animated service avatars and audio controls.
              </p>
            </div>
          </div>
        </section>

        {/* Social Trust: Clients Logo Marquee */}
        <RevampClientMarquee />

        {/* Section 4: Wireframe 2-Col Book a Call Form (Left) + Get in Touch & Address (Right) */}
        <RevampContactSection />

        {/* FAQ Section */}
        <RevampFaq />
      </main>

      <RevampFooter />
    </div>
  );
}
