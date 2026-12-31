import ReactDOM from 'react-dom';
import '../home.css';
import GridBackdrop from '../../components/GridBackdrop';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import ClientScripts from '../../components/ClientScripts';

export const metadata = {
  title: 'Projects',
  description: 'Execution stories from real operations — see how our teams collaborate, deploy, and scale delivery environments.',
};

export default function ProjectsPage() {
  ReactDOM.preload('/assets/img/svc-bpo-opt.webp', { as: 'image', fetchPriority: 'high' });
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
          <div className="svc-hero__bg" style={{ backgroundImage: 'url(/assets/img/svc-bpo-opt.webp)' }}></div>
          <div className="svc-hero__overlay"></div>
          <div className="container svc-hero__content">
            <p className="eyebrow">Projects</p>
            <h1 className="svc-hero__title">Execution stories from <span className="gold-italic">real operations.</span></h1>
            <p className="svc-hero__tagline">A snapshot of how our teams collaborate, deploy, and scale delivery environments for client-facing operations.</p>
          </div>
        </section>

        <section className="section projects" id="projects">
          <div className="container">
            <div className="projects__grid reveal">
              <article className="project-card">
                <img src="/assets/img/svc-bpo-opt.webp" alt="24/7 Enterprise BPO Operations Floor" loading="lazy" />
                <div className="project-card__body">
                  <h3>24/7 Operations Command</h3>
                  <p>Real-time queue monitoring, floor supervision, and KPI tracking calibrated for high-volume enterprise SLAs.</p>
                </div>
              </article>
              <article className="project-card">
                <img src="/assets/img/svc-saas-opt.webp" alt="Cloud Architecture & Digital Solutions" loading="lazy" />
                <div className="project-card__body">
                  <h3>Cloud Systems & SaaS Delivery</h3>
                  <p>Full-stack web engineering, resilient REST/GraphQL API fabrics, and microservices automated for high concurrency.</p>
                </div>
              </article>
              <article className="project-card">
                <img src="/assets/img/svc-compliance-opt.webp" alt="Operational Compliance & Audit Governance" loading="lazy" />
                <div className="project-card__body">
                  <h3>Regulatory & Statutory Governance</h3>
                  <p>Multi-jurisdiction tax and ledger reconciliation frameworks ensuring audit-ready statutory compliance.</p>
                </div>
              </article>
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
