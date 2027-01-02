'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import './Header.css';

const SERVICE_GROUPS = [
  {
    title: 'BPO Due Diligence',
    items: [
      { label: 'BPO Vendor Due Diligence', href: '/services/bpo-vendor-due-diligence' },
      { label: 'SLA & Compliance Audits', href: '/services/bpo-sla-compliance-audits' },
      { label: 'Client & Buyer Vetting', href: '/services/bpo-client-vetting' },
      { label: 'Floor & Workforce Verification', href: '/services/bpo-floor-workforce-verification' },
      { label: 'Contract & Risk Safeguards', href: '/services/bpo-contract-risk-safeguards' },
    ],
  },
  {
    title: 'Software & IT Solutions',
    items: [
      { label: 'Web Development', href: '/services/web-development' },
      { label: 'AI & SaaS Solutions', href: '/services/saas-digital-solutions' },
      { label: 'HR Technology & Digital HR', href: '/services/hr-technology-digital-transformation' },
      { label: 'Digital Marketing & Growth', href: '/services/digital-marketing' },
      { label: 'APIs, Cloud & Integrations', href: '/services/saas-digital-solutions#capabilities' },
    ],
  },
  {
    title: 'Bookkeeping & Payroll',
    items: [
      { label: 'Bookkeeping & Accounts', href: '/services/bookkeeping-accountancy' },
      { label: 'Payroll Package', href: '/services/payroll-compensation' },
      { label: 'Payroll Outsourcing', href: '/services/payroll-management-outsourcing' },
      { label: 'Statutory & Labour Law', href: '/services/statutory-compliance-labour-law' },
      { label: 'Tax & Reporting (MIS)', href: '/services/bookkeeping-accountancy#capabilities' },
    ],
  },
  {
    title: 'HR Advisory, Ops & Staffing',
    items: [
      { label: 'HR Consulting & Advisory', href: '/services/hr-consulting-advisory' },
      { label: 'Human Resource Outsourcing', href: '/services/human-resource-outsourcing' },
      { label: 'Recruitment Outsourcing (RPO)', href: '/services/recruitment-process-outsourcing' },
      { label: 'Staffing & Workforce Mgmt', href: '/services/staffing-workforce-management' },
      { label: 'Learning & Development', href: '/services/learning-development-management' },
    ],
  },
];

const PRIMARY_LINKS = [
  { label: 'Who We Are', href: '/about' },
  { label: 'Our Edge', href: '/process' },
  { label: 'Team', href: '/team' },
  { label: 'Careers', href: '/careers' },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [theme, setTheme] = useState('light');

  const headerRef = useRef(null);
  const servicesRef = useRef(null);

  useEffect(() => {
    const currentTheme =
      document.documentElement.getAttribute('data-theme') ||
      localStorage.getItem('rgc-theme') ||
      'light';
    setTheme(currentTheme);
    document.documentElement.setAttribute('data-theme', currentTheme);
    document.body.setAttribute('data-theme', currentTheme);
    if (currentTheme === 'dark') {
      document.documentElement.classList.add('dark-theme');
      document.body.classList.add('dark-theme');
    } else {
      document.documentElement.classList.remove('dark-theme');
      document.body.classList.remove('dark-theme');
    }
  }, []);

  useEffect(() => {
    let rafId = null;
    let lastScrolled = null;

    const update = () => {
      rafId = null;
      const next = window.scrollY > 18;
      if (lastScrolled !== next) {
        lastScrolled = next;
        setScrolled(next);
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setServicesOpen(false);
        setMobileOpen(false);
      }
    };
    const onPointerDown = (e) => {
      // Close desktop Services dropdown if clicking outside Services button & its popover
      if (servicesRef.current && !servicesRef.current.contains(e.target)) {
        setServicesOpen(false);
      }
      // Close mobile dropdown if clicking outside the header
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    document.body.setAttribute('data-theme', nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark-theme');
      document.body.classList.add('dark-theme');
    } else {
      document.documentElement.classList.remove('dark-theme');
      document.body.classList.remove('dark-theme');
    }
    try {
      localStorage.setItem('rgc-theme', nextTheme);
    } catch (_) {}
  };

  const handleBookCallClick = () => {
    setMobileOpen(false);
    setServicesOpen(false);
  };

  return (
    <header
      ref={headerRef}
      className={`rg-v2-header-wrap ${scrolled ? 'is-scrolled' : ''}`}
    >
      <div className="rg-v2-container">
        <div className="rg-v2-header">
          {/* Brand Logo + Title (kept visible across Desktop, Tablet, Mobile) */}
          <Link href="/" className="rg-v2-brand" aria-label="Reddington Global Consultancy home">
            <span className="rg-v2-brand__badge">
              <img
                src="/assets/img/trial-logo-nav.webp"
                alt="Reddington Global"
                className="rg-v2-brand__logo"
                width="260"
                height="158"
              />
            </span>
            <span className="rg-v2-brand__text">
              <span className="rg-v2-brand__name">REDDINGTON GLOBAL</span>
              <span className="rg-v2-brand__sub">CONSULTANCY</span>
            </span>
          </Link>

          {/* Desktop Inline Navigation (>= 1024px) */}
          <nav className="rg-v2-nav" aria-label="Primary Navigation">
            <div className="rg-v2-nav__item" ref={servicesRef}>
              <button
                type="button"
                className="rg-v2-nav__link"
                aria-expanded={servicesOpen}
                aria-haspopup="true"
                onClick={() => setServicesOpen((prev) => !prev)}
              >
                <span>Services</span>
                <svg
                  className="rg-v2-nav__chevron"
                  viewBox="0 0 16 16"
                  width="13"
                  height="13"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              {servicesOpen && (
                <div
                  className="rg-v2-popover"
                  role="region"
                  aria-label="Services Menu"
                >
                  <div className="rg-v2-popover__grid">
                    {SERVICE_GROUPS.map((group) => (
                      <div key={group.title} className="rg-v2-popover__col">
                        <div className="rg-v2-popover__cat">{group.title}</div>
                        <ul className="rg-v2-popover__list">
                          {group.items.map((svc) => (
                            <li key={svc.label}>
                              <Link
                                href={svc.href}
                                className="rg-v2-popover__link"
                                onClick={() => setServicesOpen(false)}
                              >
                                <span>{svc.label}</span>
                                <span aria-hidden="true">→</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {PRIMARY_LINKS.map((item) => (
              <Link key={item.href} href={item.href} className="rg-v2-nav__link">
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Header Actions: Book a Call (text on >=420px, phone SVG on <420px) + Theme Toggle + Hamburger */}
          <div className="rg-v2-header__actions">
            <Link
              href="/#contact"
              className="rg-v2-btn rg-v2-btn--primary rg-v2-btn--header-cta"
              aria-label="Book a Call"
              title="Book a Call"
              onClick={handleBookCallClick}
            >
              <svg
                className="rg-v2-btn__phone-icon"
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <span className="rg-v2-btn__label">Book a Call</span>
            </Link>

            <button
              type="button"
              className="rg-v2-theme-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            >
              {theme === 'light' ? (
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
              )}
            </button>

            <button
              type="button"
              className={`rg-v2-hamburger ${mobileOpen ? 'is-open' : ''}`}
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="rgV2MobileMenu"
            >
              <span className="rg-v2-hamburger__bars" aria-hidden="true">
                <span></span>
                <span></span>
                <span></span>
              </span>
            </button>
          </div>
        </div>

        {/* Tablet & Mobile Dropdown Menu (< 1024px) */}
        {mobileOpen && (
          <div
            id="rgV2MobileMenu"
            className="rg-v2-mobile-menu"
            role="navigation"
            aria-label="Mobile Navigation"
          >
            <div className="rg-v2-mobile-menu__list">
              <button
                type="button"
                className="rg-v2-mobile-menu__link"
                aria-expanded={mobileServicesOpen}
                onClick={() => setMobileServicesOpen((prev) => !prev)}
              >
                <span>Services</span>
                <span>{mobileServicesOpen ? '−' : '+'}</span>
              </button>

              {mobileServicesOpen && (
                <div className="rg-v2-mobile-menu__sub">
                  <Link
                    href="/#services"
                    className="rg-v2-mobile-menu__sublink"
                    onClick={() => setMobileOpen(false)}
                  >
                    Explore All Practice Areas
                  </Link>
                  {SERVICE_GROUPS.map((group) => (
                    <div key={group.title} className="rg-v2-mobile-menu__group">
                      <div className="rg-v2-mobile-menu__cat">{group.title}</div>
                      {group.items.map((svc) => (
                        <Link
                          key={svc.href + svc.label}
                          href={svc.href}
                          className="rg-v2-mobile-menu__sublink"
                          onClick={() => setMobileOpen(false)}
                        >
                          {svc.label}
                        </Link>
                      ))}
                    </div>
                  ))}
                </div>
              )}

              {PRIMARY_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rg-v2-mobile-menu__link"
                  onClick={() => setMobileOpen(false)}
                >
                  <span>{item.label}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              ))}
            </div>

            <div className="rg-v2-mobile-menu__foot">
              <Link
                href="/contact"
                className="rg-v2-btn rg-v2-btn--glass"
                onClick={() => setMobileOpen(false)}
              >
                Contact Portal
              </Link>
              <Link
                href="/#contact"
                className="rg-v2-btn rg-v2-btn--primary"
                onClick={handleBookCallClick}
              >
                Book a Call
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
