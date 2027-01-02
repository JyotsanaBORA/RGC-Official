'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const COACH_STORAGE_KEY = 'rgc_hero_audio_coach_seen';

export default function Hero({
  videoSrc = '/assets/video/FINAL%20RGC%20WEBSITE%20VIDEO%203D%20ANIMATION%20(1920X1080).mp4',
  posterSrc = '/assets/img/hero-poster.webp',
}) {
  const heroRef = useRef(null);
  const videoRef = useRef(null);
  const stripActionsRef = useRef(null);
  const muteBtnRef = useRef(null);
  const [isMuted, setIsMuted] = useState(true);
  const [showCoachMark, setShowCoachMark] = useState(false);
  const [spotlightRect, setSpotlightRect] = useState(null);

  // Show coach mark 3 seconds after first homepage load unless already seen/unmuted
  useEffect(() => {
    try {
      if (window.localStorage.getItem(COACH_STORAGE_KEY)) {
        return undefined;
      }
    } catch (_) {}

    const timer = window.setTimeout(() => {
      try {
        if (window.localStorage.getItem(COACH_STORAGE_KEY)) {
          return;
        }
      } catch (_) {}
      setShowCoachMark(true);
    }, 3000);

    return () => window.clearTimeout(timer);
  }, []);

  const dismissCoachMark = () => {
    setShowCoachMark(false);
    setSpotlightRect(null);
    try {
      window.localStorage.setItem(COACH_STORAGE_KEY, '1');
    } catch (_) {}
  };

  // Track exact viewport bounds of the unmute button for the spotlight cutout
  useEffect(() => {
    if (!showCoachMark || !isMuted) {
      setSpotlightRect(null);
      return undefined;
    }

    const updateRect = () => {
      const btn = muteBtnRef.current;
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      if (
        window.scrollY > 120 ||
        r.width <= 0 ||
        r.top < 76 ||
        r.bottom > window.innerHeight - 4
      ) {
        setSpotlightRect(null);
        return;
      }
      setSpotlightRect({
        left: r.left,
        top: r.top,
        right: r.right,
        width: r.width,
        height: r.height,
        vw: window.innerWidth,
        vh: window.innerHeight,
      });
    };

    const rafId = window.requestAnimationFrame(updateRect);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        dismissCoachMark();
      }
    };
    window.addEventListener('resize', updateRect, { passive: true });
    window.addEventListener('scroll', updateRect, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showCoachMark, isMuted]);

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
          if (video.paused) {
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

  // Mute hero video when service cards begin auto-play delay or start playing
  useEffect(() => {
    const onMuteHero = () => {
      const video = videoRef.current;
      if (video) {
        video.muted = true;
      }
      setIsMuted(true);
    };
    window.addEventListener('rg:mute-hero-video', onMuteHero);
    return () => window.removeEventListener('rg:mute-hero-video', onMuteHero);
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

  const toggleMute = () => {
    dismissCoachMark();
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    if (!nextMuted) {
      video.currentTime = 0;
      window.dispatchEvent(new CustomEvent('rg:stop-service-audio'));
    }
    // Prime service showcase <audio> under this trusted click gesture (fixes mobile Safari autoplay)
    window.dispatchEvent(new CustomEvent('rg:unlock-service-audio'));
    video.muted = nextMuted;
    if (video.paused) {
      video.play().catch(() => {});
    }
    setIsMuted(nextMuted);
  };

  return (
    <section ref={heroRef} className="rg-v2-hero" id="top" aria-label="Company Overview and Promotional Video">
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

          {/* Subtle Apple-glass audio control (unmute restarts from beginning) */}
          <div className="rg-v2-hero__controls" role="group" aria-label="Video audio control">
            <button
              ref={muteBtnRef}
              type="button"
              className={`rg-v2-hero__ctrl-btn${showCoachMark && isMuted ? ' has-coach' : ''}`}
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
              <a href="#services" className="rg-v2-btn rg-v2-btn--glass rg-v2-hero-strip__btn">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="3" width="7" height="7" rx="1.5" />
                  <rect x="3" y="14" width="7" height="7" rx="1.5" />
                  <rect x="14" y="14" width="7" height="7" rx="1.5" />
                </svg>
                <span>Our Services</span>
              </a>

              <a href="#contact" className="rg-v2-btn rg-v2-btn--primary rg-v2-hero-strip__btn">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <span>Book a Call</span>
              </a>
            </div>
          </div>
        </div>
      </div>
      {/* Quick-commerce style spotlight coach mark on first load (portaled to body above all stacking contexts) */}
      {showCoachMark &&
        isMuted &&
        spotlightRect &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="rg-v2-spotlight-overlay"
            role="dialog"
            aria-modal="false"
            aria-label="Audio guide prompt"
          >
            <div
              className="rg-v2-spotlight-dismiss"
              onClick={() => {
                dismissCoachMark();
                window.dispatchEvent(new CustomEvent('rg:unlock-service-audio'));
              }}
              aria-hidden="true"
            />

            <button
              type="button"
              className="rg-v2-spotlight-hole"
              onClick={toggleMute}
              aria-label="Unmute video and enable service voice guide"
              style={{
                left: `${spotlightRect.left - 8}px`,
                top: `${spotlightRect.top - 8}px`,
                width: `${spotlightRect.width + 16}px`,
                height: `${spotlightRect.height + 16}px`,
              }}
            />

            <div
              className="rg-v2-spotlight-card"
              style={(() => {
                const cardLeft = Math.min(
                  Math.max(16, spotlightRect.left - 8),
                  Math.max(16, spotlightRect.vw - 316)
                );
                const arrowLeft = Math.max(
                  16,
                  Math.round(spotlightRect.left + spotlightRect.width / 2 - cardLeft - 6)
                );
                return {
                  left: `${cardLeft}px`,
                  top: `${Math.min(
                    spotlightRect.vh - 210,
                    spotlightRect.top + spotlightRect.height + 20
                  )}px`,
                  '--coach-arrow-x': `${arrowLeft}px`,
                };
              })()}
            >
              <div className="rg-v2-spotlight-card__badge">
                <span className="rg-v2-spotlight-card__dot" aria-hidden="true"></span>
                <span>Sound &amp; Voice Guide</span>
              </div>
              <h3 className="rg-v2-spotlight-card__title">Experience with Audio On</h3>
              <p className="rg-v2-spotlight-card__desc">
                Tap unmute to play our hero story with sound and unlock voice walkthroughs on service cards as you scroll.
              </p>
              <div className="rg-v2-spotlight-card__actions">
                <button
                  type="button"
                  className="rg-v2-spotlight-card__cta"
                  onClick={toggleMute}
                >
                  Unmute Audio
                </button>
                <button
                  type="button"
                  className="rg-v2-spotlight-card__skip"
                  onClick={() => {
                    dismissCoachMark();
                    window.dispatchEvent(new CustomEvent('rg:unlock-service-audio'));
                  }}
                >
                  Maybe later
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
