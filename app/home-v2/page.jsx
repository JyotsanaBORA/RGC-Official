import ReactDOM from 'react-dom';
import './revamp.css';
import RevampGridBackdrop from '../../components/revamp/RevampGridBackdrop';
import RevampHeader from '../../components/revamp/RevampHeader';
import RevampHero from '../../components/revamp/RevampHero';
import RevampServiceShowcase from '../../components/revamp/RevampServiceShowcase';
import RevampClientMarquee from '../../components/revamp/RevampClientMarquee';
import RevampContactSection from '../../components/revamp/RevampContactSection';
import RevampFaq from '../../components/revamp/RevampFaq';
import RevampFooter from '../../components/revamp/RevampFooter';

export const metadata = {
  title: 'Homepage Revamp Preview',
  description:
    'Parallel UI revamp preview for Reddington Global Consultancy — BPO Operations, Software Development, Bookkeeping & Accountancy, and HR Consultancy.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function HomeV2Page() {
  ReactDOM.preload('/assets/img/hero-poster.webp', { as: 'image', fetchPriority: 'high' });
  ReactDOM.preload('/assets/img/4.jpg', { as: 'image', fetchPriority: 'auto' });

  return (
    <div className="rg-v2-scope">
      <RevampGridBackdrop />
      <RevampHeader />

      <main className="rg-v2-main">
        {/* Section 2: Full-bleed Split Hero (Advertising Hook + Promotional Video + Transparent Action Strip) */}
        <RevampHero />

        {/* Section 3: Interactive Scroll-Stacked Service Cards & Animated Avatar Audio-Visual Showcase */}
        <RevampServiceShowcase />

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
