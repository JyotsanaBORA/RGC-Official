'use client';

import React, { useEffect, useRef, useState } from 'react';

export default function RevampHero({
  videoSrc = '/assets/video/hero_casual_backup.mp4',
  posterSrc = '/assets/img/hero-poster.webp',
}) {
  const heroRef = useRef(null);
  const videoRef = useRef(null);
  const stripActionsRef = useRef(null);
  const userPausedRef = useRef(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  // Pause background promotional video while scrolled below the Hero to free GPU/decoder cycles
  useEffect(() => {
    const heroEl = heroRef.current;
    const video = videoRef.current;
    if (!heroEl || !video || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const videoObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          if (!userPausedRef.current && video.paused) {
            video.play().catch(() => {});
          }
        } else if (!video.paused) {
          video.pause();
        }
      },
      { threshold: 0.05 }
    );

    videoObserver.observe(heroEl);
    return () => videoObserver.disconnect();
  }, []);

  useEffect(() => {
    const target = stripActionsRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        document.documentElement.classList.toggle(
          'rg-v2-hero-actions-visible',
          entry.isIntersecting
        );
      },
      {
        root: null,
        rootMargin: '-76px 0px 0px 0px',
        threshold: 0.1,
      }
    );

    observer.observe(target);

    return () => {
      observer.disconnect();
      document.documentElement.classList.remove('rg-v2-hero-actions-visible');
    };
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPausedRef.current = false;
      video.play().catch(() => {});
      setIsPaused(false);
    } else {
      userPausedRef.current = true;
      video.pause();
      setIsPaused(true);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  return (
    <section ref={heroRef} className="rg-v2-hero" id="top-v2" aria-label="Company Overview and Promotional Video">
      {/* Full-bleed edge-to-edge split hero (no inline padding) */}
      <div className="rg-v2-hero__bleed">
        {/* Side 1: Engaging Advertising Hook */}
        <div className="rg-v2-hero__hook">
          <span className="rg-v2-hero__eyebrow">
            One Partner · Complete Business Infrastructure
          </span>
          <h1 className="rg-v2-hero__title">
            One Stop for Everything Your Business Needs to{' '}
            <span className="rg-v2-hero__accent">Build, Comply &amp; Scale.</span>
          </h1>
          <p className="rg-v2-hero__subtitle">
            From custom software, AI workflows, and high-converting web platforms to audit-ready
            bookkeeping &amp; accountancy, independent BPO due diligence, HR consultancy and
            management, and HRO services—we bring engineering, finance, people operations, and
            governance together under one accountable team.
          </p>

          <div className="rg-v2-hero__pillars" aria-label="Core Practice Pillars">
            <span className="rg-v2-hero__pillar">Software &amp; AI Engineering</span>
            <span className="rg-v2-hero__pillar">Bookkeeping &amp; Accountancy</span>
            <span className="rg-v2-hero__pillar">BPO Due Diligence</span>
            <span className="rg-v2-hero__pillar">HR Consultancy &amp; Management</span>
          </div>
        </div>

        {/* Side 2: Set-height promotional video seamlessly feathered into the hero */}
        <div className="rg-v2-hero__stage">
          <video
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster={posterSrc}
            className="rg-v2-hero__video"
          >
            <source src={videoSrc} type="video/mp4" />
          </video>

          {/* Subtle Apple-glass media controls */}
          <div className="rg-v2-hero__controls" role="group" aria-label="Video playback controls">
            <button
              type="button"
              className="rg-v2-hero__ctrl-btn"
              onClick={togglePlay}
              aria-label={isPaused ? 'Play promotional video' : 'Pause promotional video'}
              title={isPaused ? 'Play video' : 'Pause video'}
            >
              {isPaused ? (
                <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
                  <polygon points="6 4 20 12 6 20 6 4" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
                  <rect x="6" y="4" width="4" height="16" rx="1" />
                  <rect x="14" y="4" width="4" height="16" rx="1" />
                </svg>
              )}
            </button>

            <button
              type="button"
              className="rg-v2-hero__ctrl-btn"
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute promotional video' : 'Mute promotional video'}
              title={isMuted ? 'Unmute audio' : 'Mute audio'}
            >
              {isMuted ? (
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Transparent Action Strip with Title above Buttons */}
      <div className="rg-v2-hero-strip">
        <div className="rg-v2-container">
          <div className="rg-v2-hero-strip__bar">
            <p className="rg-v2-hero-strip__title">
              Ready to explore what we can build and manage for you?
            </p>
            <div className="rg-v2-hero-strip__actions" ref={stripActionsRef}>
              <a href="#services-v2" className="rg-v2-btn rg-v2-btn--glass rg-v2-hero-strip__btn">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="3" width="7" height="7" rx="1.5" />
                  <rect x="3" y="14" width="7" height="7" rx="1.5" />
                  <rect x="14" y="14" width="7" height="7" rx="1.5" />
                </svg>
                <span>Our Services</span>
              </a>

              <a href="#contact-v2" className="rg-v2-btn rg-v2-btn--primary rg-v2-hero-strip__btn">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <span>Book a Call</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
