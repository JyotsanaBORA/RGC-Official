import ReactDOM from 'react-dom';
import './home.css';
import GridBackdrop from '../components/GridBackdrop';
import Header from '../components/Header';
import Hero from '../components/Hero';
import ServiceShowcase from '../components/ServiceShowcase';
import ClientMarquee from '../components/ClientMarquee';
import ContactSection from '../components/ContactSection';
import Faq from '../components/Faq';
import Footer from '../components/Footer';

export default function Home() {
  ReactDOM.preload('/assets/img/hero-poster.webp', { as: 'image', fetchPriority: 'high' });
  ReactDOM.preload('/assets/img/VISHAL SIR.webp', { as: 'image', fetchPriority: 'auto' });

  return (
    <div className="rg-v2-scope">
      <GridBackdrop />
      <Header />

      <main className="rg-v2-main">
        {/* Section 2: Full-bleed Split Hero (Advertising Hook + Promotional Video + Transparent Action Strip) */}
        <Hero />

        {/* Section 3: Interactive Scroll-Stacked Service Cards & Animated Avatar Audio-Visual Showcase */}
        <ServiceShowcase />

        {/* Social Trust: Clients Logo Marquee */}
        <ClientMarquee />

        {/* Section 4: Wireframe 2-Col Book a Call Form (Left) + Get in Touch & Address (Right) */}
        <ContactSection />

        {/* FAQ Section */}
        <Faq />
      </main>

      <Footer />
    </div>
  );
}
