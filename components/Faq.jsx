'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { trackMetaCustom, trackEvent, trackLinkedInConversion } from '../lib/analytics/events';

const DEFAULT_FAQS = [
  {
    q: 'What does Reddington Global cover as a one-stop business partner?',
    a: 'We operate across three integrated practices: Software Development & IT Solutions (custom web platforms, AI workflows, SaaS, APIs, and cloud), Bookkeeping & Accounting (ledgers, payroll, GST/TDS compliance, and MIS reporting), and independent BPO Due Diligence across India, the US, Canada, and the UAE.',
  },
  {
    q: 'What happens during the 1-on-1 Strategic Consultation?',
    a: 'You meet directly with a senior practice advisor at Reddington Global. We review your technical, financial, or operational requirements, identify bottlenecks, and recommend a concrete scope, delivery timeline, and transparent quote with zero obligation to proceed.',
  },
  {
    q: 'How quickly can a project or dedicated team be mobilized?',
    a: 'Bookkeeping, payroll, and standard operational engagements typically onboard within 3 to 7 business days. Website, SaaS, and custom software builds kick off with architecture scoping and agile sprint milestones within days of sign-off.',
  },
  {
    q: 'How do you handle data security, NDAs, and regulatory compliance?',
    a: 'Every client engagement is protected under a mutual Non-Disclosure Agreement (NDA). Our teams follow strict role-based access controls, audit-ready accounting and statutory compliance processes, and encrypted cross-border collaboration.',
  },
  {
    q: 'Can we start with one service and expand into others later?',
    a: 'Yes. Many clients start with a single website build, monthly bookkeeping desk, or BPO vendor audit and later layer on AI automation, payroll management, or digital growth without switching vendors.',
  },
  {
    q: 'Do I have to pay anything to book a consultation call?',
    a: 'No. Your 1-on-1 strategic consultation is completely free. Submit a callback request with your requirements and a senior advisor will reach out within one business day with a recommended scope, timeline, and transparent quote.',
  },
];

export default function Faq({ faqs = DEFAULT_FAQS }) {
  const [openIdx, setOpenIdx] = useState(0);
  const sectionRef = useRef(null);
  const gridRef = useRef(null);

  const visibleFaqs = (faqs || DEFAULT_FAQS).slice(0, 3);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    const gridEl = gridRef.current;
    if (!sectionEl || !gridEl) return undefined;

    let rafId = null;
    let isNearViewport = false;
    let lastProgress = '';

    const updateFaqViewportState = () => {
      rafId = null;
      const vh = window.innerHeight || 1;
      const rect = sectionEl.getBoundingClientRect();
      const visibleHeight = Math.max(0, Math.min(vh, rect.bottom) - Math.max(0, rect.top));
      const baseHeight = Math.max(1, Math.min(vh, rect.height));
      const coverage = visibleHeight / baseHeight;
      const rawProgress = Math.min(1, Math.max(0, (coverage - 0.05) / 0.70));
      const eased = rawProgress * rawProgress * (3 - 2 * rawProgress);
      const nextProgress = eased.toFixed(4);
      if (lastProgress !== nextProgress) {
        lastProgress = nextProgress;
        gridEl.style.setProperty('--rg-faq-p', nextProgress);
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateFaqViewportState);
      }
    };

    const toggleListeners = (active) => {
      if (active === isNearViewport) return;
      isNearViewport = active;
      if (active) {
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });
        updateFaqViewportState();
      } else {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (lastProgress !== '0.0000') {
          lastProgress = '0.0000';
          gridEl.style.setProperty('--rg-faq-p', '0.0000');
        }
      }
    };

    updateFaqViewportState();

    let io;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          if (entries[0]) toggleListeners(entries[0].isIntersecting);
        },
        { rootMargin: '260px 0px' }
      );
      io.observe(sectionEl);
    } else {
      toggleListeners(true);
    }

    return () => {
      if (io) io.disconnect();
      toggleListeners(false);
    };
  }, []);

  const toggle = (idx) => {
    const isOpening = openIdx !== idx;
    setOpenIdx(isOpening ? idx : -1);

    if (isOpening && visibleFaqs[idx]) {
      trackMetaCustom('FaqQuestionViewed', {
        question: visibleFaqs[idx].q,
        service: 'Homepage Revamp',
      });
      trackLinkedInConversion('faqQuestionViewed');
      trackEvent('faq_interaction', {
        question: visibleFaqs[idx].q,
        service: 'Homepage Revamp',
      });
    }
  };

  return (
    <section
      ref={sectionRef}
      className="rg-v2-section rg-v2-faq"
      id="faq"
      aria-label="Frequently Asked Questions"
    >
      <div className="rg-v2-container">
        <div ref={gridRef} className="rg-v2-faq__grid">
          <div className="rg-v2-faq__intro">
            <span className="rg-v2-contact__eyebrow-line">Common Questions</span>
            <h2 className="rg-v2-faq__title">
              Everything you need to know before{' '}
              <span className="rg-v2-hero__accent">getting started.</span>
            </h2>
            <p className="rg-v2-faq__sub">
              Clear answers on onboarding speed, pricing structure, compliance, and how our engineering, finance, and vetting teams work together.
            </p>
            <div className="rg-v2-faq__cta-row">
              <Link href="/faq" className="rg-v2-btn rg-v2-btn--primary">
                View All FAQs →
              </Link>
            </div>
          </div>

          <div className="rg-v2-faq__list">
            {visibleFaqs.map((item, idx) => {
              const isOpen = openIdx === idx;
              const panelId = `rg-v2-faq-panel-${idx}`;
              const btnId = `rg-v2-faq-btn-${idx}`;

              return (
                <div key={item.q} className={`rg-v2-faq__item ${isOpen ? 'is-open' : ''}`}>
                  <button
                    id={btnId}
                    type="button"
                    className="rg-v2-faq__trigger"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggle(idx)}
                  >
                    <span className="rg-v2-faq__q">{item.q}</span>
                    <span className="rg-v2-faq__icon" aria-hidden="true">
                      <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <path d="M3 8h10" strokeLinecap="round" />
                        {!isOpen && <path d="M8 3v10" strokeLinecap="round" />}
                      </svg>
                    </span>
                  </button>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    className="rg-v2-faq__collapse"
                  >
                    <div className="rg-v2-faq__collapse-inner">
                      <p className="rg-v2-faq__a">{item.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
