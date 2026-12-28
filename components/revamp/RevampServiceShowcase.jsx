'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { trackEvent } from '../../lib/analytics/events';

const SERVICES_SHOWCASE = [
  {
    id: 'bpo-operations',
    index: '01',
    meaningfulTag: 'Two-Sided Vetting · 4 Markets',
    category: 'BPO Operations & Due Diligence',
    title: 'BPO Operations & Two-Sided Vetting',
    tagline:
      'Independent vendor due diligence, live floor inspections, and buyer verification before you commit seats or capital.',
    howWeHelp:
      'We help you eliminate bad-fit outsourcing partnerships and unpaid seat risks. Whether you are hiring a BPO or onboarding a new overseas client, our operations auditors verify legal standing, real floor headcount, ISO/SOC compliance, and SLA telemetry across India, the US, Canada, and UAE.',
    avatar: {
      name: 'Vishal Bora',
      role: 'Founder & BPO Operations Strategist',
      src: '/assets/img/4.jpg',
      alt: 'Vishal Bora, BPO Operations Advisor',
      speech:
        'Hi, I am Vishal. Before you sign an outsourcing contract or staff a new BPO floor, we verify the partner’s real headcount, compliance certificates, financial health, and contract safeguards so your operations scale without surprises.',
    },
    audioSrc: '/assets/voice/Vishal_Sir_BPO_Voice.mp3',
    highlights: [
      'BPO Vendor & Client Due Diligence',
      'Live Floor & Workforce Verification',
      'ISO 27001, SOC 2 & Dialer Telemetry Audits',
      'MSA Terms, Pilot Gates & Exit Safeguards',
    ],
    stats: [
      { metric: '3–5 Days', label: 'Vetting Turnaround' },
      { metric: '4 Markets', label: 'IN · US · CA · UAE' },
      { metric: '100%', label: 'Independent Audits' },
    ],
    ctaLabel: 'Explore BPO Vetting',
    ctaHref: '/vendor-client-vetting',
  },
  {
    id: 'software-saas-ai',
    index: '02',
    meaningfulTag: 'Full-Stack & AI · 100% IP Ownership',
    category: 'Software Development, SaaS & AI',
    title: 'Software Development, SaaS & AI',
    tagline:
      'Custom business websites, scalable enterprise SaaS, private LLM agents, API fabrics, and cloud DevOps engineered for velocity.',
    howWeHelp:
      'We help you replace rigid templates and manual bottlenecks with custom-engineered software. Our pods ship responsive websites, multi-tenant SaaS dashboards, secure AI workflows, payment and CRM integrations, and ROI-tracked digital growth with full IP ownership.',
    avatar: {
      name: 'Aditya',
      role: 'Software, SaaS & AI Lead',
      src: '/assets/img/6.jpg',
      alt: 'Aditya, Software Development and AI Advisor',
      speech:
        'Hi, I am Aditya. We help businesses launch high-converting websites, custom SaaS platforms, and secure AI automation in two-week agile sprints—complete with payment, WhatsApp, and CRM integrations.',
    },
    audioSrc: '/assets/voice/Aditya_Software_&_Saas_Voice.mp3',
    highlights: [
      'Custom Business Websites & Portals',
      'Enterprise AI, RAG & Workflow Automation',
      'Full-Stack SaaS Apps, REST & GraphQL APIs',
      'Cloud DevOps (AWS / Azure / GCP) & SEO',
    ],
    stats: [
      { metric: '10 Days*', label: 'Fastest Site Launch' },
      { metric: '99.95%', label: 'Target Cloud Uptime' },
      { metric: '2-Week', label: 'Agile Sprints' },
    ],
    ctaLabel: 'Explore Software & AI',
    ctaHref: '/services/saas-digital-solutions',
  },
  {
    id: 'bookkeeping-accountancy',
    index: '03',
    meaningfulTag: 'Audit-Ready Ledgers · GST & TDS',
    category: 'Bookkeeping & Accountancy',
    title: 'Bookkeeping, Tax & Payroll',
    tagline:
      'Spotless general ledgers, monthly MIS reporting, GST/TDS compliance, and precision payroll balance statements.',
    howWeHelp:
      'We help founders and finance leaders maintain transparent books with zero statutory penalties. Our chartered specialists manage daily ledgers, bank reconciliations, GST and TDS filings, monthly P&L and cash-flow statements, and accurate payroll calculations across Tally, Zoho Books, and QuickBooks.',
    avatar: {
      name: 'Bindia',
      role: 'Finance & Statutory Compliance Lead',
      src: '/assets/img/8.jpg',
      alt: 'Bindia, Bookkeeping and Accountancy Advisor',
      speech:
        'Hi, I am Bindia. We keep your ledgers reconciled, close your monthly management accounts on time, handle GST and TDS filings, and prepare 100% accurate payroll balance sheets so your business stays audit-ready.',
    },
    audioSrc: '/assets/voice/Bindia_Finance_Voice.mp3',
    highlights: [
      'Daily Ledgers & Bank Reconciliation',
      'GST (GSTR-1/3B/9) & TDS Compliance',
      'End-to-End Payroll & Balance Sheets',
      'Monthly MIS, P&L & Audit Defense',
    ],
    stats: [
      { metric: '100%', label: 'Filing Accuracy' },
      { metric: 'Punctual', label: 'Monthly Books Close' },
      { metric: 'Zero', label: 'Compliance Penalties' },
    ],
    ctaLabel: 'Explore Bookkeeping',
    ctaHref: '/services/bookkeeping-accountancy',
  },
  {
    id: 'hr-consultancy-management',
    index: '04',
    meaningfulTag: 'Talent Strategy · High-Retention Teams',
    category: 'HR Consultancy & Management',
    title: 'HR Consultancy & Workforce Management',
    tagline:
      'Structured talent acquisition, salary benchmarking, HRMS governance, and floor performance frameworks built for retention.',
    howWeHelp:
      'We help organizations hire faster, reduce attrition, and run disciplined people operations. From multi-tier candidate vetting and role architecture to onboarding SOPs, QA coaching cadences, attendance/HRMS sync, and statutory workforce compliance, we build teams that stay and perform.',
    avatar: {
      name: 'Sharda',
      role: 'HR Consultancy & HRO Lead',
      voiceGender: 'male',
      src: '/assets/img/5.jpg',
      alt: 'Sharda, HR Consultancy, Management and HRO Advisor',
      speech:
        'Hi, I am Sharda. Through our HR consultancy and management and HRO services, we help businesses streamline people operations—managing HR policies, HRMS administration, employee lifecycle management, statutory compliance, and performance frameworks so your teams stay aligned and productive.',
    },
    audioSrc: null,
    highlights: [
      'End-to-End Sourcing & Multi-Tier Vetting',
      'Compensation Benchmarking & Pay Structure',
      'Performance Scorecards & Coaching Cadences',
      'Onboarding SOPs, HRMS & Compliance Setup',
    ],
    stats: [
      { metric: '3–7 Days', label: 'Pod Mobilization' },
      { metric: 'Multi-Tier', label: 'Candidate Screening' },
      { metric: '360°', label: 'HR & SLA Governance' },
    ],
    ctaLabel: 'Book HR Consultation',
    ctaHref: '#contact-v2',
  },
  {
    id: 'hrtech-platforms',
    index: '05',
    meaningfulTag: 'Founder Vision · Hire-to-F&F HRTech',
    category: 'HRTech & Digital People Ops',
    title: 'HRTech: Hire-to-Exit Automation',
    tagline:
      'Managing the complete employee lifecycle with technology—from digital hiring workflows to structured exits and full & final settlements.',
    howWeHelp:
      'Led by founder Jyotsana Bora’s operational focus on HRTech—bringing FinTech-grade rigor to people operations—we replace manual spreadsheets with connected HR technology. From candidate hiring portals and paperless onboarding to HRMS tracking, automated exit clearances, and accurate Full & Final closures, every stage runs on systems.',
    avatar: {
      name: 'Jyotsana Bora',
      role: 'Founder, CEO & HRTech Strategist',
      voiceGender: 'female',
      src: '/assets/img/3.jpg',
      alt: 'Jyotsana Bora, Founder and HRTech Advisor',
      speech:
        'Hi, I am Jyotsana Bora, Founder of Reddington Global. Just as FinTech transformed finance, we bring practical HRTech to people operations—managing HR with technology from candidate hiring and digital onboarding through attendance, structured exits, and accurate full and final settlements.',
    },
    audioSrc: null,
    highlights: [
      'ATS Candidate Hiring & Digital Onboarding',
      'HRMS, Attendance & Leave Tech Workflows',
      'Tech-Enabled Workforce & Payroll Sync',
      'Structured Exits & Automated F&F Closures',
    ],
    stats: [
      { metric: 'Hire → F&F', label: 'End-to-End HRTech' },
      { metric: '100%', label: 'Digital Lifecycle Flow' },
      { metric: 'Audit-Ready', label: 'Exit & F&F Records' },
    ],
    ctaLabel: 'Explore HRTech Setup',
    ctaHref: '#contact-v2',
  },
];

export default function RevampServiceShowcase() {
  const sectionRef = useRef(null);
  const audioRef = useRef(null);
  const hasAutoDockedRef = useRef(false);
  const delayTimerRef = useRef(null);
  const lastTrackedIdxRef = useRef(-1);

  const [activeIdx, setActiveIdx] = useState(0);
  const [isSectionActive, setIsSectionActive] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoAudioEnabled, setAutoAudioEnabled] = useState(true);
  const [audioProgress, setAudioProgress] = useState(0);
  const [speechSupported, setSpeechSupported] = useState(false);

  const total = SERVICES_SHOWCASE.length;

  useEffect(() => {
    setSpeechSupported(
      typeof window !== 'undefined' && 'speechSynthesis' in window
    );
  }, []);

  const clearAudioTimer = useCallback(() => {
    if (delayTimerRef.current) {
      clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
  }, []);

  const stopAudio = useCallback(() => {
    clearAudioTimer();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setAudioProgress(0);
  }, [clearAudioTimer]);

  const playServiceAudio = useCallback(
    (serviceIdx) => {
      const svc = SERVICES_SHOWCASE[serviceIdx];
      if (!svc) return;

      stopAudio();

      if (svc.audioSrc && audioRef.current) {
        audioRef.current.src = svc.audioSrc;
        audioRef.current.load();
        audioRef.current
          .play()
          .then(() => {
            setIsPlaying(true);
            trackEvent('service_avatar_audio_play', {
              service: svc.title,
              mode: 'audio_file',
            });
          })
          .catch(() => setIsPlaying(false));
        return;
      }

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(svc.avatar.speech);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;

        const voices = window.speechSynthesis.getVoices();
        const isFemale = svc.avatar.voiceGender === 'female';
        const voicePattern = isFemale
          ? /neerja|samantha|victoria|karen|zira|aria|jenny|susan|hazel|female|natural|google/i
          : /ravi|prabhat|daniel|david|mark|alex|male|natural|google/i;
        const preferred =
          voices.find(
            (v) => /en[-_](IN|GB|US)/i.test(v.lang) && voicePattern.test(v.name)
          ) || voices.find((v) => /^en/i.test(v.lang));
        if (preferred) utterance.voice = preferred;

        const approxDurationMs = Math.max(
          4000,
          svc.avatar.speech.split(' ').length * 380
        );
        const startTime = performance.now();

        let progressTimer = null;
        utterance.onstart = () => {
          setIsPlaying(true);
          progressTimer = window.setInterval(() => {
            const pct = Math.min(
              98,
              ((performance.now() - startTime) / approxDurationMs) * 100
            );
            setAudioProgress(pct);
          }, 120);
        };
        utterance.onend = () => {
          if (progressTimer) clearInterval(progressTimer);
          setAudioProgress(100);
          setIsPlaying(false);
        };
        utterance.onerror = () => {
          if (progressTimer) clearInterval(progressTimer);
          setIsPlaying(false);
          setAudioProgress(0);
        };

        window.speechSynthesis.speak(utterance);
        trackEvent('service_avatar_audio_play', {
          service: svc.title,
          mode: 'speech_synthesis',
        });
      }
    },
    [stopAudio]
  );

  const togglePlayPause = () => {
    if (isPlaying) {
      setAutoAudioEnabled(false);
      stopAudio();
    } else {
      setAutoAudioEnabled(true);
      playServiceAudio(activeIdx);
    }
  };

  // Bidirectional fade, >70% auto-dock, header hiding when active, and stacked card progress
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    let ticking = false;
    let lastOpacityStr = '';
    let lastActiveClass = null;
    let isAnchorScrolling = false;
    let anchorTimeoutId = null;

    const clearAnchorScroll = () => {
      isAnchorScrolling = false;
      if (anchorTimeoutId !== null) {
        clearTimeout(anchorTimeoutId);
        anchorTimeoutId = null;
      }
      window.removeEventListener('scrollend', clearAnchorScroll);
    };

    // Do not hijack in-page anchor navigation (#top-v2, #contact-v2, etc.) with auto-dock
    const onDocumentClick = (e) => {
      const anchor = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null;
      if (!anchor) return;
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#' || hash === '#services-v2') return;

      clearAnchorScroll();
      isAnchorScrolling = true;
      window.addEventListener('scrollend', clearAnchorScroll, { once: true });
      anchorTimeoutId = window.setTimeout(clearAnchorScroll, 1500);
    };

    const updateFromScroll = () => {
      ticking = false;
      // Read phase: single layout read before any DOM writes (prevents forced reflow)
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const scrollable = rect.height - vh;

      const visibleTop = Math.max(0, rect.top);
      const visibleBottom = Math.min(vh, rect.bottom);
      const visibleHeight = Math.max(0, visibleBottom - visibleTop);
      const viewportCoverage = visibleHeight / vh;

      // Bidirectional fade-in / fade-out (direct style update: zero React re-renders)
      const nextOpacity =
        visibleHeight <= 0
          ? 0.06
          : Math.min(1, Math.max(0.08, viewportCoverage / 0.28));
      const nextOpacityStr = nextOpacity.toFixed(3);

      // Section is considered "active" when pinned at viewport top or covering >= 70%
      const activeNow =
        visibleHeight > 0 &&
        (viewportCoverage >= 0.7 || (rect.top <= 16 && rect.bottom >= vh * 0.55));

      const shouldAutoDock =
        !isAnchorScrolling &&
        visibleHeight > 0 &&
        viewportCoverage >= 0.7 &&
        !hasAutoDockedRef.current &&
        rect.top > 12;

      // Write phase
      if (lastOpacityStr !== nextOpacityStr) {
        lastOpacityStr = nextOpacityStr;
        el.style.opacity = nextOpacityStr;
      }

      if (lastActiveClass !== activeNow) {
        lastActiveClass = activeNow;
        setIsSectionActive(activeNow);
        if (activeNow) {
          document.documentElement.classList.add('rg-v2-showcase-active');
        } else {
          document.documentElement.classList.remove('rg-v2-showcase-active');
        }
      }

      if (visibleHeight <= 0) {
        hasAutoDockedRef.current = false;
        stopAudio();
      } else if (shouldAutoDock) {
        // Bring top of Section 3 cleanly to top of viewport (header hides simultaneously)
        hasAutoDockedRef.current = true;
        window.scrollTo({
          top: window.scrollY + rect.top,
          behavior: 'smooth',
        });
      }

      // Sticky scroll-runway -> active card index (0..total-1)
      if (scrollable <= 0) return;

      const traveled = -rect.top;
      const progress = Math.min(1, Math.max(0, traveled / scrollable));
      const nextIdx = Math.min(total - 1, Math.floor(progress * total));

      setActiveIdx((prev) => (prev === nextIdx ? prev : nextIdx));
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateFromScroll);
      }
    };

    updateFromScroll();
    document.addEventListener('click', onDocumentClick, true);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      clearAnchorScroll();
      document.removeEventListener('click', onDocumentClick, true);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      document.documentElement.classList.remove('rg-v2-showcase-active');
    };
  }, [total, stopAudio]);

  // Auto-audio on by default: start playback 1.5s after entering/switching card while active
  useEffect(() => {
    if (lastTrackedIdxRef.current !== activeIdx) {
      lastTrackedIdxRef.current = activeIdx;
      trackEvent('service_showcase_view', {
        service: SERVICES_SHOWCASE[activeIdx]?.title || '',
        index: activeIdx + 1,
      });
    }

    stopAudio();

    if (!isSectionActive || !autoAudioEnabled) return;

    delayTimerRef.current = window.setTimeout(() => {
      playServiceAudio(activeIdx);
    }, 1500);

    return () => clearAudioTimer();
  }, [activeIdx, isSectionActive, autoAudioEnabled, playServiceAudio, stopAudio, clearAudioTimer]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAudio();
      document.documentElement.classList.remove('rg-v2-showcase-active');
    };
  }, [stopAudio]);

  const scrollToCard = (targetIdx) => {
    const el = sectionRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(total - 1, targetIdx));
    const scrollable = el.offsetHeight - window.innerHeight;
    if (scrollable <= 0) {
      setActiveIdx(clamped);
      return;
    }

    const sectionTop = window.scrollY + el.getBoundingClientRect().top;
    const targetProgress = (clamped + 0.15) / total;
    window.scrollTo({
      top: sectionTop + scrollable * targetProgress,
      behavior: 'smooth',
    });
  };

  return (
    <section
      ref={sectionRef}
      className="rg-v2-showcase"
      id="services-v2"
      aria-label="Interactive Services and Advisor Showcase"
    >
      <audio
        ref={audioRef}
        preload="none"
        onTimeUpdate={(e) => {
          const a = e.currentTarget;
          if (a.duration) setAudioProgress((a.currentTime / a.duration) * 100);
        }}
        onEnded={() => {
          setIsPlaying(false);
          setAudioProgress(100);
        }}
      />

      <div className="rg-v2-showcase__sticky">
        <div className="rg-v2-showcase__bleed">
          {/* Compact Top Heading */}
          <div className="rg-v2-showcase__top">
            <span className="rg-v2-showcase__eyebrow">Our Services &amp; Advisory</span>
            <h2 className="rg-v2-showcase__heading">
              How We Help You <span>Grow &amp; Operate</span>
            </h2>
          </div>

          {/* Unified Stacked Deck: Each Card Contains Both Avatar (Left/Top) & Service Info (Right/Bottom) */}
          <div className="rg-v2-deck" aria-live="polite">
            {SERVICES_SHOWCASE.map((svc, idx) => {
              const depth = activeIdx - idx;
              let stateClass = 'is-upcoming';
              if (idx === activeIdx) stateClass = 'is-current';
              else if (idx < activeIdx) stateClass = 'is-stacked';

              const isCardPlaying = idx === activeIdx && isPlaying;

              return (
                <article
                  key={svc.id}
                  className={`rg-v2-unified-card rg-v2-unified-card--${svc.id} ${stateClass}`}
                  style={{
                    zIndex: idx + 1,
                    '--stack-depth': Math.max(0, depth),
                  }}
                  aria-hidden={idx !== activeIdx}
                >
                  {/* LEFT / TOP ZONE: Animated Avatar & Icon Play/Pause Audio */}
                  <div className="rg-v2-unified-card__avatar-col">
                    <div className="rg-v2-avatar-stage">
                      <div className={`rg-v2-avatar-ring ${isCardPlaying ? 'is-speaking' : 'is-idle'}`}>
                        <span className="rg-v2-avatar-ring__pulse" aria-hidden="true"></span>
                        <div className="rg-v2-avatar-frame">
                          <img
                            src={svc.avatar.src}
                            alt={svc.avatar.alt}
                            width="320"
                            height="320"
                            loading={idx === 0 ? 'eager' : 'lazy'}
                            className="rg-v2-avatar-img"
                          />
                        </div>
                      </div>

                      <div className="rg-v2-avatar-meta">
                        <span className="rg-v2-avatar-badge">{svc.meaningfulTag}</span>
                        <h3 className="rg-v2-avatar-name">{svc.avatar.name}</h3>
                        <p className="rg-v2-avatar-role">{svc.avatar.role}</p>
                      </div>
                    </div>

                    <div className="rg-v2-avatar-quote">
                      <p className="rg-v2-avatar-quote__text">
                        &ldquo;{svc.avatar.speech}&rdquo;
                      </p>

                      <div className="rg-v2-audio-bar">
                        <button
                          type="button"
                          className={`rg-v2-icon-audio-btn ${isCardPlaying ? 'is-playing' : ''}`}
                          onClick={togglePlayPause}
                          disabled={!svc.audioSrc && !speechSupported}
                          aria-label={isCardPlaying ? 'Pause advisor audio' : 'Play advisor audio'}
                          title={isCardPlaying ? 'Pause audio' : 'Play audio'}
                        >
                          {isCardPlaying ? (
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                              <rect x="6" y="5" width="4" height="14" rx="1" />
                              <rect x="14" y="5" width="4" height="14" rx="1" />
                            </svg>
                          ) : (
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                              <polygon points="7 4 20 12 7 20 7 4" />
                            </svg>
                          )}
                        </button>

                        <div className={`rg-v2-waveform ${isCardPlaying ? 'is-active' : ''}`} aria-hidden="true">
                          <span></span>
                          <span></span>
                          <span></span>
                          <span></span>
                          <span></span>
                          <span></span>
                          <span></span>
                        </div>

                        <span className="rg-v2-audio-status">
                          {isCardPlaying ? 'Speaking...' : autoAudioEnabled ? 'Auto-voice ready' : 'Paused'}
                        </span>
                      </div>

                      <div className="rg-v2-audio-progress" aria-hidden="true">
                        <div
                          className="rg-v2-audio-progress__fill"
                          style={{ width: idx === activeIdx ? `${audioProgress}%` : '0%' }}
                        ></div>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT / BOTTOM ZONE: Service Information & Action */}
                  <div className="rg-v2-unified-card__info-col">
                    <div className="rg-v2-svc-card__head">
                      <span className="rg-v2-svc-card__index">{svc.index} / 0{total}</span>
                      <span className="rg-v2-svc-card__cat">{svc.category}</span>
                    </div>

                    <h3 className="rg-v2-svc-card__title">{svc.title}</h3>
                    <p className="rg-v2-svc-card__tagline">{svc.tagline}</p>

                    <div className="rg-v2-svc-card__help">
                      <span className="rg-v2-svc-card__help-label">How we help your business</span>
                      <p className="rg-v2-svc-card__help-copy">{svc.howWeHelp}</p>
                    </div>

                    <ul className="rg-v2-svc-card__list">
                      {svc.highlights.map((item) => (
                        <li key={item}>
                          <span className="rg-v2-svc-card__check" aria-hidden="true">
                            <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="3 8.5 6.5 12 13 4" />
                            </svg>
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="rg-v2-svc-card__foot">
                      <div className="rg-v2-svc-card__stats">
                        {svc.stats.map((st) => (
                          <div key={st.label} className="rg-v2-svc-card__stat">
                            <strong>{st.metric}</strong>
                            <span>{st.label}</span>
                          </div>
                        ))}
                      </div>

                      <div className="rg-v2-svc-card__actions">
                        {svc.ctaHref.startsWith('#') ? (
                          <a href={svc.ctaHref} className="rg-v2-btn rg-v2-btn--primary">
                            {svc.ctaLabel} →
                          </a>
                        ) : (
                          <Link href={svc.ctaHref} className="rg-v2-btn rg-v2-btn--primary">
                            {svc.ctaLabel} →
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Bottom Step Controls */}
          <div className="rg-v2-deck__controls">
            <button
              type="button"
              className="rg-v2-deck__step-btn"
              disabled={activeIdx === 0}
              onClick={() => scrollToCard(activeIdx - 1)}
            >
              ← Previous
            </button>
            <span className="rg-v2-deck__hint">
              {activeIdx < total - 1
                ? `Service ${activeIdx + 1} of ${total} · Scroll to stack next`
                : 'All 4 services viewed · Continue scrolling'}
            </span>
            <button
              type="button"
              className="rg-v2-deck__step-btn"
              disabled={activeIdx === total - 1}
              onClick={() => scrollToCard(activeIdx + 1)}
            >
              Next →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
