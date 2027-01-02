import ReactDOM from 'react-dom';
import '../home.css';
import GridBackdrop from '../../components/GridBackdrop';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import ClientScripts from '../../components/ClientScripts';
import MotionTeam from '../../components/MotionTeam';

export const metadata = {
  title: 'Our Team',
  description: 'Meet the leadership team at Reddington Global — experienced operators driving performance, compliance, and operational excellence.',
};

export default function TeamPage() {
  ReactDOM.preload('/assets/img/who-we-are-hero.webp', { as: 'image', fetchPriority: 'high' });
  return (
    <div className="rg-v2-scope">
      <GridBackdrop />
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <linearGradient id="gradGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F28A5B" />
            <stop offset="55%" stopColor="#E66A32" />
            <stop offset="100%" stopColor="#CC5621" />
          </linearGradient>
        </defs>
      </svg>

      <div className="progress" id="progressBar" aria-hidden="true"></div>
      <Header />

      <main>
        <section className="svc-hero">
          <div className="svc-hero__bg" style={{ backgroundImage: 'url(/assets/img/who-we-are-hero.webp)' }}></div>
          <div className="svc-hero__overlay"></div>
          <div className="container svc-hero__content">
            <p className="eyebrow">Leadership</p>
            <h1 className="svc-hero__title">Meet the <span className="gold-italic">team.</span></h1>
            <p className="svc-hero__tagline">Experienced operators driving performance, compliance, and operational excellence across every engagement.</p>
          </div>
        </section>

        <section className="section team" id="team">
          <div className="container">
            <MotionTeam />
          </div>
        </section>
      </main>

      <Footer />
      <button className="totop" id="toTop" aria-label="Back to top">↑</button>
      <ClientScripts />
    </div>
  );
}
