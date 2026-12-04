'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import { getAttributionData } from '../../lib/analytics/attribution';
import {
  trackHiringPageView,
  trackHiringRoleSelected,
  trackHiringFormStart,
  trackHiringLeadCaptured,
  trackHiringApplicationSubmitted,
  trackHiringScrollDepth,
  trackHiringCvAttached,
  trackHiringCtaClick,
  trackContactClick,
} from '../../lib/analytics/events';

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919818224995';
const HR_PHONE_DISPLAY = '+91 98182 24995';

const PIPELINE_STEPS = [
  {
    id: '01',
    title: '60-Second Apply & CV Upload',
    subtitle: 'Drop your PDF/DOCX into our role pool',
    status: 'Uploading to cv/pool',
    metric: '100% Mobile Ready',
    color: '#D49F2D',
    bg: '#FFFBEB',
  },
  {
    id: '02',
    title: 'Position Talent Pool Match',
    subtitle: 'Routed straight to hiring managers',
    status: 'Matched to Team Lead',
    metric: 'Zero Middlemen',
    color: '#2563EB',
    bg: '#EFF6FF',
  },
  {
    id: '03',
    title: '48-Hour HR Screening Call',
    subtitle: 'Quick phone or WhatsApp connect',
    status: 'Interview Slot Sent',
    metric: 'Avg. 24–48 Hrs',
    color: '#059669',
    bg: '#ECFDF5',
  },
  {
    id: '04',
    title: 'Final Round & Fast Offer',
    subtitle: 'Join our Gurugram Sector 65 campus',
    status: 'Offer Dispatched',
    metric: 'Fixed + Incentives',
    color: '#7C3AED',
    bg: '#F5F3FF',
  },
];

const TEAM_TRACKS = [
  'BPO & Customer Experience',
  'International Voice & Sales',
  'Talent Acquisition & HR',
  'Bookkeeping & US Accounting',
  'Software & Web Engineering',
  'Client Success & Operations',
];

const HIRING_FAQS = [
  {
    q: 'How quickly will I hear back after submitting my CV?',
    a: 'Our talent acquisition team reviews every CV in the role pool within 24–48 business hours. Shortlisted candidates receive a screening call or WhatsApp message to schedule an interview.',
  },
  {
    q: 'What file formats are accepted for CV upload?',
    a: 'You can upload PDF (.pdf), Word (.doc), or Word (.docx) files up to 10 MB. PDF format is preferred for best readability.',
  },
  {
    q: 'Where is the office located and what are the shift timings?',
    a: 'Our primary delivery campus is at Suncity Success Tower, Sector 65, Gurugram, Haryana. Shift timings depend on the role (Indian day shifts, UK shifts, or US shifts for international processes).',
  },
  {
    q: 'Can I apply even if I do not see my exact role listed?',
    a: 'Yes! Select "General Application (All Departments)" in the form below. Your CV is saved in our active talent pool and matched immediately as new requisitions open.',
  },
];

export default function HiringLandingClient({ initialJobs = [], preselectedRole = '' }) {
  const [jobs] = useState(initialJobs);
  const [selectedDept, setSelectedDept] = useState('All');
  const [activePipelineIdx, setActivePipelineIdx] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);

  const matchedInitialJob = useMemo(() => {
    if (!preselectedRole) return null;
    const norm = preselectedRole.toLowerCase().trim();
    return jobs.find((j) => j.slug === norm || j._id === preselectedRole) || null;
  }, [jobs, preselectedRole]);

  const [selectedJobKey, setSelectedJobKey] = useState(
    matchedInitialJob ? matchedInitialJob._id : jobs.length > 0 ? jobs[0]._id : 'general-pool'
  );

  const [formState, setFormState] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    location: '',
    experienceYears: '',
    noticePeriod: 'Immediate Joiner',
    currentCtc: '',
    expectedCtc: '',
    linkedinUrl: '',
    coverNote: '',
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [submitStatus, setSubmitStatus] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [submittedInfo, setSubmittedInfo] = useState(null);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const fileInputRef = useRef(null);
  const applicationIdRef = useRef(null);
  const debounceTimerRef = useRef(null);
  const formStartedRef = useRef(false);
  const leadCapturedRef = useRef(false);
  const scroll50Ref = useRef(false);
  const scroll90Ref = useRef(false);

  const activeJobObj = useMemo(
    () => jobs.find((j) => j._id === selectedJobKey) || null,
    [jobs, selectedJobKey]
  );

  const activePositionTitle = activeJobObj ? activeJobObj.title : 'General Application';
  const activePositionSlug = activeJobObj ? activeJobObj.slug : 'general-pool';
  const activeCvFolder = activeJobObj ? activeJobObj.cvFolder : 'cv/general-pool';

  const departments = useMemo(() => {
    const set = new Set(['All']);
    jobs.forEach((j) => {
      if (j.department) set.add(j.department);
    });
    return Array.from(set);
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    if (selectedDept === 'All') return jobs;
    return jobs.filter((j) => j.department === selectedDept);
  }, [jobs, selectedDept]);

  // 1. Cycle Hero Motion-Graphic Pipeline Stage
  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }
    const timer = setInterval(() => {
      setActivePipelineIdx((prev) => (prev + 1) % PIPELINE_STEPS.length);
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  // 2. Scroll Progress, Reveal Observer & Analytics Triggers
  useEffect(() => {
    trackHiringPageView({
      jobCount: jobs.length,
      preselectedRole: matchedInitialJob ? matchedInitialJob.title : '',
    });

    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setShowStickyBar(scrollTop > 360);

      if (docHeight > 0) {
        const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
        setScrollPct(pct);
        if (pct >= 50 && !scroll50Ref.current) {
          scroll50Ref.current = true;
          trackHiringScrollDepth(50);
        }
        if (pct >= 90 && !scroll90Ref.current) {
          scroll90Ref.current = true;
          trackHiringScrollDepth(90);
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });

    const revealEls = document.querySelectorAll('.hiring-reveal');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));

    return () => {
      window.removeEventListener('scroll', onScroll);
      io.disconnect();
    };
  }, [jobs.length, matchedInitialJob]);

  // 3. Background Draft Auto-Capture
  const saveCareerDraft = async (nextForm = formState, jobKey = selectedJobKey) => {
    const cleanPhone = (nextForm.phone || '').trim();
    const cleanEmail = (nextForm.email || '').trim();
    const hasValidPhone = cleanPhone.replace(/\D/g, '').length >= 7;
    const hasValidEmail = cleanEmail.includes('@') && cleanEmail.includes('.');
    if (!hasValidPhone && !hasValidEmail) return;

    const jobObj = jobs.find((j) => j._id === jobKey) || null;
    const posTitle = jobObj ? jobObj.title : 'General Application';
    const posSlug = jobObj ? jobObj.slug : 'general-pool';

    if (!leadCapturedRef.current) {
      leadCapturedRef.current = true;
      trackHiringLeadCaptured({
        position: posTitle,
        slug: posSlug,
        triggerSource: 'form_auto_draft',
      });
    }

    try {
      const res = await fetch('/api/careers/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId: applicationIdRef.current,
          jobId: jobObj ? jobObj._id : null,
          positionTitle: posTitle,
          positionSlug: posSlug,
          firstName: nextForm.firstName,
          lastName: nextForm.lastName,
          email: nextForm.email,
          phone: nextForm.phone,
          location: nextForm.location,
          experienceYears: nextForm.experienceYears,
          noticePeriod: nextForm.noticePeriod,
          currentCtc: nextForm.currentCtc,
          expectedCtc: nextForm.expectedCtc,
          linkedinUrl: nextForm.linkedinUrl,
          coverNote: nextForm.coverNote,
          attribution: getAttributionData(),
        }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.applicationId) {
          applicationIdRef.current = json.applicationId;
        }
      }
    } catch {
      // Non-blocking background capture
    }
  };

  // 3b. Beacon fallback if user closes tab/app after entering phone/email before debounce fires
  const latestDraftRef = useRef({ formState, selectedJobKey, submitStatus });
  useEffect(() => {
    latestDraftRef.current = { formState, selectedJobKey, submitStatus };
  }, [formState, selectedJobKey, submitStatus]);

  useEffect(() => {
    const flushDraftBeacon = () => {
      const { formState: fs, selectedJobKey: jk, submitStatus: st } = latestDraftRef.current;
      if (st === 'success' || st === 'submitting') return;
      const cleanPhone = (fs.phone || '').trim();
      const cleanEmail = (fs.email || '').trim();
      if (cleanPhone.replace(/\D/g, '').length < 7 && (!cleanEmail.includes('@') || !cleanEmail.includes('.'))) {
        return;
      }
      const jobObj = jobs.find((j) => j._id === jk) || null;
      const payload = JSON.stringify({
        applicationId: applicationIdRef.current,
        jobId: jobObj ? jobObj._id : null,
        positionTitle: jobObj ? jobObj.title : 'General Application',
        positionSlug: jobObj ? jobObj.slug : 'general-pool',
        ...fs,
        attribution: getAttributionData(),
      });
      if (navigator.sendBeacon) {
        navigator.sendBeacon('/api/careers/draft', new Blob([payload], { type: 'application/json' }));
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushDraftBeacon();
    };
    window.addEventListener('pagehide', flushDraftBeacon);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', flushDraftBeacon);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [jobs]);

  const handleFieldFocus = () => {
    if (!formStartedRef.current) {
      formStartedRef.current = true;
      trackHiringFormStart({ position: activePositionTitle, slug: activePositionSlug });
    }
  };

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    const next = { ...formState, [name]: value };
    setFormState(next);

    if (name === 'phone' || name === 'email' || name === 'firstName') {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = setTimeout(() => {
        saveCareerDraft(next, selectedJobKey);
      }, 1000);
    }
  };

  const handleSelectRoleFromCard = (job) => {
    setSelectedJobKey(job._id);
    trackHiringRoleSelected({
      position: job.title,
      department: job.department,
      slug: job.slug,
    });
    const el = document.getElementById('hiring-apply-form');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validExts = ['.pdf', '.doc', '.docx'];
    const ext = '.' + file.name.split('.').pop().toLowerCase();
    if (!validExts.includes(ext)) {
      setErrorMessage('Please upload a PDF, DOC, or DOCX file.');
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage('File size must be less than 10MB.');
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    setErrorMessage('');
    setSelectedFile(file);
    trackHiringCvAttached({
      position: activePositionTitle,
      slug: activePositionSlug,
      fileExt: ext,
      fileSizeKb: Math.round(file.size / 1024),
    });
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file && fileInputRef.current) {
      fileInputRef.current.files = e.dataTransfer.files;
      handleFileChange({ target: { files: e.dataTransfer.files } });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    setErrorMessage('');

    if (!selectedFile) {
      setErrorMessage('Please upload your CV / Resume (PDF, DOC, or DOCX) to complete your application.');
      setSubmitStatus('error');
      return;
    }

    setSubmitStatus('submitting');

    const form = e.currentTarget;
    const payload = new FormData(form);
    if (applicationIdRef.current) {
      payload.set('applicationId', applicationIdRef.current);
    }
    payload.set('jobId', selectedJobKey);
    payload.set('positionTitle', activePositionTitle);
    payload.set('positionSlug', activePositionSlug);
    payload.set('attribution', JSON.stringify(getAttributionData()));

    try {
      const res = await fetch('/api/careers/apply', {
        method: 'POST',
        body: payload,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Unable to submit application. Please try again.');
      }

      if (!leadCapturedRef.current) {
        leadCapturedRef.current = true;
        trackHiringLeadCaptured({
          position: data.positionTitle || activePositionTitle,
          slug: data.positionSlug || activePositionSlug,
          triggerSource: 'form_submit',
        });
      }

      trackHiringApplicationSubmitted({
        position: data.positionTitle || activePositionTitle,
        folder: data.cvFolder || activeCvFolder,
        experience: formState.experienceYears,
        location: formState.location,
        applicationId: data.applicationId,
      });

      setSubmittedInfo(data);
      setSubmitStatus('success');
      applicationIdRef.current = null;
    } catch (err) {
      setErrorMessage(err.message || 'Submission failed. Please check your connection and try again.');
      setSubmitStatus('error');
    }
  };

  const handleWhatsAppTrigger = (triggerSource = 'whatsapp_cta') => {
    trackContactClick('whatsapp', WHATSAPP_NUMBER);
    trackHiringLeadCaptured({
      position: activePositionTitle,
      slug: activePositionSlug,
      triggerSource,
    });
  };

  const handlePhoneTrigger = (triggerSource = 'phone_cta') => {
    trackContactClick('phone', HR_PHONE_DISPLAY);
    trackHiringLeadCaptured({
      position: activePositionTitle,
      slug: activePositionSlug,
      triggerSource,
    });
  };

  const resetForm = () => {
    setSubmitStatus('idle');
    setErrorMessage('');
    setSubmittedInfo(null);
    setSelectedFile(null);
    setFormState({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      location: '',
      experienceYears: '',
      noticePeriod: 'Immediate Joiner',
      currentCtc: '',
      expectedCtc: '',
      linkedinUrl: '',
      coverNote: '',
    });
    leadCapturedRef.current = false;
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const whatsappText = encodeURIComponent(
    `Hi Reddington Global HR Team, I am interested in applying for the "${activePositionTitle}" role. Could you share the next steps?`
  );
  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappText}`;
  const activeStage = PIPELINE_STEPS[activePipelineIdx];

  return (
    <div style={{ minHeight: '100vh', background: '#F8FAFC', color: '#0F172A', fontFamily: 'var(--font-body, Inter, sans-serif)', overflowX: 'hidden' }}>
      <style>{`
        @keyframes mgFloatSlow {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(14px, -18px, 0) scale(1.04); }
        }
        @keyframes mgFloatReverse {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(-16px, 14px, 0) scale(0.97); }
        }
        @keyframes mgPulseRing {
          0% { transform: scale(0.92); opacity: 0.75; }
          70% { transform: scale(1.65); opacity: 0; }
          100% { transform: scale(1.65); opacity: 0; }
        }
        @keyframes mgShimmer {
          0% { transform: translateX(-120%) skewX(-20deg); }
          45%, 100% { transform: translateX(220%) skewX(-20deg); }
        }
        @keyframes mgMarquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes mgHeroIn {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes mgSlideBadge {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .mg-hero-enter {
          animation: mgHeroIn 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .mg-hero-enter-delay {
          animation: mgHeroIn 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0.14s both;
        }
        .mg-orb-1 {
          animation: mgFloatSlow 9s ease-in-out infinite;
        }
        .mg-orb-2 {
          animation: mgFloatReverse 11s ease-in-out infinite;
        }
        .mg-pulse-dot {
          position: relative;
          display: inline-flex;
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: #10B981;
        }
        .mg-pulse-dot::after {
          content: '';
          position: absolute;
          inset: -2px;
          border-radius: 50%;
          background: #10B981;
          animation: mgPulseRing 2s cubic-bezier(0.2, 0.7, 0.3, 1) infinite;
        }
        .mg-cta-shimmer {
          position: relative;
          overflow: hidden;
          transition: transform 0.22s ease, box-shadow 0.22s ease;
        }
        .mg-cta-shimmer:hover {
          transform: translateY(-2px);
          box-shadow: 0 14px 30px rgba(212, 159, 45, 0.36) !important;
        }
        .mg-cta-shimmer::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 42%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.52), transparent);
          animation: mgShimmer 3.8s ease-in-out infinite;
        }
        .mg-job-card {
          transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease, border-color 0.25s ease;
        }
        .mg-job-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 18px 38px rgba(15, 23, 42, 0.08) !important;
          border-color: #D49F2D !important;
        }
        .mg-marquee-track {
          display: flex;
          width: max-content;
          animation: mgMarquee 28s linear infinite;
        }
        .mg-marquee-wrap:hover .mg-marquee-track {
          animation-play-state: paused;
        }
        .hiring-reveal {
          opacity: 0;
          transform: translateY(22px);
          transition: opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1), transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
          transition-delay: var(--reveal-delay, 0ms);
        }
        .hiring-reveal.is-visible {
          opacity: 1;
          transform: translateY(0);
        }
        .hiring-form-layout {
          max-width: 1140px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: minmax(0, 1.75fr) minmax(0, 1fr);
          gap: 28px;
          align-items: start;
        }
        @media (max-width: 900px) {
          .hiring-form-layout {
            grid-template-columns: 1fr;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .mg-orb-1, .mg-orb-2, .mg-cta-shimmer::after, .mg-pulse-dot::after, .mg-marquee-track {
            animation: none !important;
          }
          .hiring-reveal {
            opacity: 1 !important;
            transform: none !important;
            transition: none !important;
          }
        }
      `}</style>

      {/* Top Scroll Progress Indicator */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          height: '3px',
          width: `${scrollPct}%`,
          background: 'linear-gradient(90deg, #F6D97E 0%, #D49F2D 55%, #B8861E 100%)',
          zIndex: 80,
          transition: 'width 0.1s linear',
        }}
      />

      {/* ── CONVERSION-FOCUSED LIGHT LANDING HEADER ── */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          background: 'rgba(255, 255, 255, 0.92)',
          backdropFilter: 'blur(14px)',
          borderBottom: '1px solid #E2E8F0',
          boxShadow: '0 2px 14px rgba(15, 23, 42, 0.04)',
        }}
      >
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            padding: '12px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', textDecoration: 'none' }}>
            <img
              src="/assets/img/rgc-logo-opt.png"
              alt="Reddington Global"
              style={{ height: '38px', width: 'auto', display: 'block' }}
            />
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '11px',
                fontWeight: 800,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: '#92400E',
                background: '#FEF3C7',
                border: '1px solid #FDE68A',
                padding: '4px 10px',
                borderRadius: '999px',
              }}
            >
              <span className="mg-pulse-dot" style={{ width: '7px', height: '7px' }} />
              Hiring Now · Gurugram
            </span>
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <a
              href="#open-roles"
              style={{
                color: '#334155',
                fontSize: '13px',
                fontWeight: 700,
                textDecoration: 'none',
                padding: '8px 12px',
              }}
            >
              Open Roles ({jobs.length})
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              onClick={() => handleWhatsAppTrigger('whatsapp_header')}
              style={{
                background: '#ECFDF5',
                border: '1px solid #A7F3D0',
                color: '#047857',
                padding: '8px 14px',
                borderRadius: '999px',
                fontSize: '13px',
                fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              WhatsApp HR
            </a>
            <a
              href="#hiring-apply-form"
              className="mg-cta-shimmer"
              onClick={() => trackHiringCtaClick('header')}
              style={{
                background: 'linear-gradient(135deg, #F6D97E 0%, #D49F2D 65%, #B8861E 100%)',
                color: '#120800',
                padding: '9px 18px',
                borderRadius: '999px',
                fontSize: '13px',
                fontWeight: 800,
                textDecoration: 'none',
                boxShadow: '0 4px 14px rgba(212, 159, 45, 0.28)',
              }}
            >
              Apply Now →
            </a>
          </div>
        </div>
      </header>

      {/* ── LIGHT MOTION-GRAPHIC HERO SECTION ── */}
      <section
        style={{
          position: 'relative',
          overflow: 'hidden',
          padding: '60px 20px 56px',
          background: 'linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)',
          borderBottom: '1px solid #E2E8F0',
        }}
      >
        {/* Architectural Dot Grid Backdrop */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'radial-gradient(rgba(15, 23, 42, 0.065) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
            maskImage: 'linear-gradient(180deg, rgba(0,0,0,0.65) 0%, transparent 92%)',
            WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,0.65) 0%, transparent 92%)',
            pointerEvents: 'none',
          }}
        />

        {/* Animated Floating Ambient Orbs */}
        <div
          aria-hidden="true"
          className="mg-orb-1"
          style={{
            position: 'absolute',
            top: '-80px',
            left: '-60px',
            width: '380px',
            height: '380px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(212, 159, 45, 0.22) 0%, rgba(212, 159, 45, 0) 70%)',
            filter: 'blur(24px)',
            pointerEvents: 'none',
          }}
        />
        <div
          aria-hidden="true"
          className="mg-orb-2"
          style={{
            position: 'absolute',
            bottom: '-90px',
            right: '-40px',
            width: '420px',
            height: '420px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(37, 99, 235, 0.12) 0%, rgba(37, 99, 235, 0) 70%)',
            filter: 'blur(28px)',
            pointerEvents: 'none',
          }}
        />

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            maxWidth: '1200px',
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '40px',
            alignItems: 'center',
          }}
        >
          {/* Left Hero Copy */}
          <div className="mg-hero-enter">
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '9px',
                background: '#FFFBEB',
                border: '1px solid #FDE68A',
                color: '#92400E',
                padding: '6px 14px',
                borderRadius: '999px',
                fontSize: '12px',
                fontWeight: 800,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                marginBottom: '18px',
                boxShadow: '0 4px 12px rgba(212, 159, 45, 0.12)',
              }}
            >
              <span className="mg-pulse-dot" />
              {matchedInitialJob
                ? `Urgent Opening · ${matchedInitialJob.title}`
                : 'Actively Hiring · Immediate & Upcoming Joiners'}
            </div>

            <h1
              style={{
                fontFamily: 'var(--font-display, Manrope, sans-serif)',
                fontSize: 'clamp(31px, 4.4vw, 50px)',
                fontWeight: 800,
                lineHeight: 1.1,
                letterSpacing: '-0.02em',
                color: '#0F172A',
                marginBottom: '16px',
              }}
            >
              {matchedInitialJob ? (
                <>
                  Join Us as <span style={{ color: '#B8861E', fontStyle: 'italic' }}>{matchedInitialJob.title}</span>
                </>
              ) : (
                <>
                  Accelerate Your Career with{' '}
                  <span
                    style={{
                      background: 'linear-gradient(120deg, #B8861E 0%, #D9A93F 50%, #9A6E14 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      fontStyle: 'italic',
                    }}
                  >
                    Reddington Global
                  </span>
                </>
              )}
            </h1>

            <p style={{ fontSize: '16px', lineHeight: 1.65, color: '#475569', marginBottom: '26px', maxWidth: '580px' }}>
              Work directly with global US, UK, and Indian enterprise clients from our modern Gurugram Sector 65 campus.
              Submit your application and CV in under 60 seconds for a fast-track HR callback within 48 hours.
            </p>

            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '28px' }}>
              <a
                href="#hiring-apply-form"
                className="mg-cta-shimmer"
                onClick={() => trackHiringCtaClick('hero')}
                style={{
                  background: 'linear-gradient(135deg, #F6D97E 0%, #D49F2D 65%, #B8861E 100%)',
                  color: '#120800',
                  padding: '14px 26px',
                  borderRadius: '999px',
                  fontSize: '15px',
                  fontWeight: 800,
                  textDecoration: 'none',
                  boxShadow: '0 8px 22px rgba(212, 159, 45, 0.3)',
                }}
              >
                Upload CV &amp; Apply Now →
              </a>
              <a
                href="#open-roles"
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  color: '#0F172A',
                  padding: '14px 22px',
                  borderRadius: '999px',
                  fontSize: '15px',
                  fontWeight: 700,
                  textDecoration: 'none',
                  boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                }}
              >
                Explore Open Positions
              </a>
            </div>

            {/* Trust Stats Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '12px' }}>
              {[
                { label: 'HR Callback', val: 'Within 48 Hrs' },
                { label: 'Campus', val: 'Sector 65, Gurgaon' },
                { label: 'Client Exposure', val: 'US / UK / India' },
                { label: 'Growth & Pay', val: 'Fixed + Incentives' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  style={{
                    background: 'rgba(255, 255, 255, 0.9)',
                    border: '1px solid #E2E8F0',
                    borderRadius: '12px',
                    padding: '11px 13px',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.03)',
                  }}
                >
                  <div style={{ fontSize: '10.5px', color: '#64748B', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.04em' }}>
                    {stat.label}
                  </div>
                  <div style={{ fontSize: '13px', color: '#B45309', fontWeight: 800, marginTop: '3px' }}>{stat.val}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Interactive Motion-Graphic Pipeline Console */}
          <div className="mg-hero-enter-delay" style={{ position: 'relative' }}>
            <div
              style={{
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '20px',
                padding: '24px',
                boxShadow: '0 24px 60px rgba(15, 23, 42, 0.09)',
                position: 'relative',
              }}
            >
              {/* Console Top Bar */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid #F1F5F9' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="mg-pulse-dot" />
                  <span style={{ fontSize: '12px', fontWeight: 800, color: '#0F172A', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Fast-Track Hiring Engine
                  </span>
                </div>
                <span
                  key={activeStage.id}
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: activeStage.color,
                    background: activeStage.bg,
                    padding: '4px 10px',
                    borderRadius: '999px',
                    animation: 'mgSlideBadge 0.35s ease',
                  }}
                >
                  {activeStage.metric}
                </span>
              </div>

              {/* Animated SVG Progress Track */}
              <div style={{ marginBottom: '16px' }}>
                <div style={{ height: '5px', borderRadius: '999px', background: '#F1F5F9', overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${((activePipelineIdx + 1) / PIPELINE_STEPS.length) * 100}%`,
                      background: 'linear-gradient(90deg, #F6D97E 0%, #D49F2D 60%, #10B981 100%)',
                      borderRadius: '999px',
                      transition: 'width 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  />
                </div>
              </div>

              {/* Interactive Pipeline Nodes */}
              <div style={{ display: 'grid', gap: '10px' }}>
                {PIPELINE_STEPS.map((step, idx) => {
                  const isActive = idx === activePipelineIdx;
                  const isDone = idx < activePipelineIdx;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => setActivePipelineIdx(idx)}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        padding: '12px 14px',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        border: isActive ? `1.5px solid ${step.color}` : '1px solid #E2E8F0',
                        background: isActive ? step.bg : '#F8FAFC',
                        transform: isActive ? 'scale(1.015)' : 'scale(1)',
                        boxShadow: isActive ? '0 8px 20px rgba(15, 23, 42, 0.06)' : 'none',
                        transition: 'all 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div
                          style={{
                            minWidth: '32px',
                            height: '32px',
                            borderRadius: '9px',
                            background: isActive ? step.color : isDone ? '#10B981' : '#FFFFFF',
                            color: isActive || isDone ? '#FFFFFF' : '#475569',
                            border: isActive || isDone ? 'none' : '1px solid #CBD5E1',
                            fontWeight: 800,
                            fontSize: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.3s ease',
                          }}
                        >
                          {isDone ? '✓' : step.id}
                        </div>
                        <div>
                          <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0F172A' }}>{step.title}</div>
                          <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>{step.subtitle}</div>
                        </div>
                      </div>
                      <span
                        style={{
                          fontSize: '10.5px',
                          fontWeight: 700,
                          color: isActive ? step.color : '#94A3B8',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {isActive ? '● Active' : isDone ? 'Done' : 'Next'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Live Pool Preview Footer */}
              <div
                style={{
                  marginTop: '14px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  background: '#F8FAFC',
                  border: '1px dashed #CBD5E1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  flexWrap: 'wrap',
                  fontSize: '12px',
                  color: '#475569',
                }}
              >
                <span>
                  Target Pool: <strong style={{ color: '#0F172A' }}>{activeCvFolder}/</strong>
                </span>
                <span style={{ color: '#047857', fontWeight: 700 }}>
                  ✓ {activeStage.status}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CONTINUOUS TEAM & PRACTICE MARQUEE STRIP ── */}
      <div
        className="mg-marquee-wrap"
        style={{
          background: '#FFFFFF',
          borderBottom: '1px solid #E2E8F0',
          padding: '14px 0',
          overflow: 'hidden',
        }}
      >
        <div className="mg-marquee-track">
          {[...TEAM_TRACKS, ...TEAM_TRACKS].map((track, idx) => (
            <div
              key={idx}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                padding: '0 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                color: '#334155',
                whiteSpace: 'nowrap',
              }}
            >
              <span style={{ color: '#D49F2D', fontSize: '14px' }}>◆</span>
              {track}
            </div>
          ))}
        </div>
      </div>

      {/* ── OPEN POSITIONS SECTION ── */}
      <section id="open-roles" style={{ padding: '64px 20px', maxWidth: '1200px', margin: '0 auto' }}>
        <div className="hiring-reveal" style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto 32px' }}>
          <div style={{ fontSize: '12px', fontWeight: 800, color: '#B45309', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px' }}>
            Current Openings
          </div>
          <h2 style={{ fontFamily: 'var(--font-display, Manrope, sans-serif)', fontSize: 'clamp(26px, 3.2vw, 36px)', fontWeight: 800, color: '#0F172A', marginBottom: '10px' }}>
            Choose Your <span style={{ color: '#B8861E' }}>Position</span>
          </h2>
          <p style={{ fontSize: '15px', color: '#475569', lineHeight: 1.6 }}>
            Click &ldquo;Apply for this Role&rdquo; on any opening below to auto-fill the form and submit your CV directly into that position&apos;s hiring pool.
          </p>
        </div>

        {/* Department Filter Pills */}
        {departments.length > 1 && (
          <div className="hiring-reveal" style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '28px' }}>
            {departments.map((dept) => {
              const active = selectedDept === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setSelectedDept(dept)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '999px',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: active ? '1px solid #D49F2D' : '1px solid #CBD5E1',
                    background: active ? '#FEF3C7' : '#FFFFFF',
                    color: active ? '#92400E' : '#475569',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {dept}
                </button>
              );
            })}
          </div>
        )}

        {/* Job Cards Grid */}
        {filteredJobs.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            {filteredJobs.map((job, idx) => {
              const isSelected = selectedJobKey === job._id;
              return (
                <div
                  key={job._id}
                  className="mg-job-card hiring-reveal"
                  style={{
                    '--reveal-delay': `${Math.min(idx * 70, 350)}ms`,
                    background: isSelected ? '#FFFDF5' : '#FFFFFF',
                    border: isSelected ? '2px solid #D49F2D' : '1px solid #E2E8F0',
                    borderRadius: '16px',
                    padding: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '16px',
                    boxShadow: isSelected ? '0 12px 30px rgba(212, 159, 45, 0.16)' : '0 4px 16px rgba(15, 23, 42, 0.04)',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 800,
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                          color: '#92400E',
                          background: '#FEF3C7',
                          padding: '4px 10px',
                          borderRadius: '999px',
                        }}
                      >
                        {job.department || 'Operations'}
                      </span>
                      <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>
                        {job.openings > 1 ? `${job.openings} Openings` : 'Active Opening'}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#0F172A', marginBottom: '10px' }}>
                      {job.title}
                    </h3>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '14px', fontSize: '12px', color: '#334155' }}>
                      <span style={{ background: '#F1F5F9', padding: '4px 10px', borderRadius: '6px' }}>
                        📍 {job.location}
                      </span>
                      <span style={{ background: '#F1F5F9', padding: '4px 10px', borderRadius: '6px' }}>
                        💼 {job.experience}
                      </span>
                      <span style={{ background: '#F1F5F9', padding: '4px 10px', borderRadius: '6px' }}>
                        ⏱️ {job.employmentType}
                      </span>
                      {job.salaryRange && (
                        <span style={{ background: '#ECFDF5', color: '#047857', padding: '4px 10px', borderRadius: '6px', fontWeight: 700 }}>
                          💰 {job.salaryRange}
                        </span>
                      )}
                    </div>

                    {job.description && (
                      <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: 1.55, marginBottom: '12px' }}>
                        {job.description}
                      </p>
                    )}

                    {Array.isArray(job.highlights) && job.highlights.length > 0 && (
                      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '6px' }}>
                        {job.highlights.slice(0, 4).map((hl, hIdx) => (
                          <li key={hIdx} style={{ fontSize: '12.5px', color: '#334155', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ color: '#B45309', fontWeight: 800 }}>✓</span> {hl}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectRoleFromCard(job)}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      borderRadius: '10px',
                      border: isSelected ? 'none' : '1px solid #FDE68A',
                      cursor: 'pointer',
                      fontWeight: 800,
                      fontSize: '14px',
                      background: isSelected
                        ? 'linear-gradient(135deg, #F6D97E 0%, #D49F2D 100%)'
                        : '#FFFBEB',
                      color: isSelected ? '#120800' : '#92400E',
                      transition: 'transform 0.15s ease',
                    }}
                  >
                    {isSelected ? '✓ Selected — Fill Details Below ↓' : 'Apply for this Role →'}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div
            className="hiring-reveal"
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '16px',
              padding: '32px',
              textAlign: 'center',
              maxWidth: '720px',
              margin: '0 auto',
              boxShadow: '0 4px 16px rgba(15, 23, 42, 0.04)',
            }}
          >
            <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#0F172A', marginBottom: '8px' }}>
              Ongoing Talent Pool Hiring
            </h3>
            <p style={{ fontSize: '14px', color: '#475569', lineHeight: 1.6, marginBottom: '18px' }}>
              We are continuously hiring across BPO Operations, International Sales, HR &amp; Talent Acquisition, Bookkeeping, and Web/Tech teams. Submit your CV below to join our priority hiring pool.
            </p>
            <a
              href="#hiring-apply-form"
              className="mg-cta-shimmer"
              onClick={() => trackHiringCtaClick('header')}
              style={{
                display: 'inline-block',
                background: 'linear-gradient(135deg, #F6D97E 0%, #D49F2D 100%)',
                color: '#120800',
                padding: '11px 22px',
                borderRadius: '999px',
                fontWeight: 800,
                fontSize: '14px',
                textDecoration: 'none',
              }}
            >
              Upload Your CV Below ↓
            </a>
          </div>
        )}
      </section>

      {/* ── APPLICATION & CV UPLOAD SECTION ── */}
      <section id="hiring-apply-form" style={{ padding: '52px 20px 76px', background: '#F1F5F9', borderTop: '1px solid #E2E8F0', borderBottom: '1px solid #E2E8F0' }}>
        <div className="hiring-form-layout">
          {/* Main Form Card */}
          <div
            className="hiring-reveal"
            style={{
              background: '#FFFFFF',
              color: '#0F172A',
              borderRadius: '18px',
              padding: '28px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 18px 44px rgba(15, 23, 42, 0.06)',
            }}
          >
            <div style={{ marginBottom: '22px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: '#92400E',
                    background: '#FEF3C7',
                    padding: '4px 10px',
                    borderRadius: '999px',
                  }}
                >
                  Direct HR Application
                </span>
                <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 600 }}>
                  CV Pool: <code style={{ background: '#F1F5F9', padding: '2px 6px', borderRadius: '4px', color: '#0F172A' }}>{activeCvFolder}/</code>
                </span>
              </div>
              <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', marginBottom: '4px' }}>
                Apply &amp; Upload Your CV
              </h2>
              <p style={{ fontSize: '13.5px', color: '#64748B' }}>
                Takes less than 60 seconds. Your CV goes straight to our HR screening pool for <strong>{activePositionTitle}</strong>.
              </p>
            </div>

            {submitStatus === 'success' ? (
              <div style={{ textAlign: 'center', padding: '32px 16px', background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '14px' }}>
                <div style={{ fontSize: '42px', marginBottom: '10px' }}>✅</div>
                <h3 style={{ fontSize: '22px', fontWeight: 800, color: '#065F46', marginBottom: '8px' }}>
                  Application &amp; CV Received!
                </h3>
                <p style={{ fontSize: '14px', color: '#047857', lineHeight: 1.6, maxWidth: '500px', margin: '0 auto 16px' }}>
                  Thank you for applying for <strong>{submittedInfo?.positionTitle || activePositionTitle}</strong>.
                  Your CV has been saved in our hiring pool (<code style={{ background: '#DCFCE7', padding: '2px 6px', borderRadius: '4px' }}>{submittedInfo?.cvFolder || activeCvFolder}</code>).
                  Our HR team will contact you within 48 hours if shortlisted.
                </p>
                <div style={{ fontSize: '12px', color: '#065F46', marginBottom: '20px' }}>
                  Application Reference: <strong>{submittedInfo?.applicationId}</strong>
                </div>
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => handleWhatsAppTrigger('whatsapp_post_submit')}
                    style={{
                      background: '#10B981',
                      color: '#FFFFFF',
                      padding: '11px 20px',
                      borderRadius: '999px',
                      fontWeight: 700,
                      fontSize: '13px',
                      textDecoration: 'none',
                    }}
                  >
                    Message HR on WhatsApp →
                  </a>
                  <button
                    type="button"
                    onClick={resetForm}
                    style={{
                      background: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      color: '#0F172A',
                      padding: '11px 20px',
                      borderRadius: '999px',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: 'pointer',
                    }}
                  >
                    Apply for Another Role
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} onFocus={handleFieldFocus} style={{ display: 'grid', gap: '16px' }}>
                {submitStatus === 'error' && errorMessage && (
                  <div style={{ background: '#FEF2F2', border: '1px solid #FCA5A5', color: '#B91C1C', padding: '12px 14px', borderRadius: '10px', fontSize: '13px', fontWeight: 600 }}>
                    ⚠️ {errorMessage}
                  </div>
                )}

                <div>
                  <label htmlFor="hiringPosition" style={labelStyle}>
                    Position Applied For *
                  </label>
                  <select
                    id="hiringPosition"
                    value={selectedJobKey}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedJobKey(val);
                      const jobObj = jobs.find((j) => j._id === val);
                      if (jobObj) {
                        trackHiringRoleSelected({ position: jobObj.title, department: jobObj.department, slug: jobObj.slug });
                      }
                    }}
                    required
                    style={inputStyle}
                  >
                    {jobs.map((job) => (
                      <option key={job._id} value={job._id}>
                        {job.title} ({job.department} · {job.location})
                      </option>
                    ))}
                    <option value="general-pool">General Application (Talent Pool — All Departments)</option>
                  </select>
                </div>

                <div style={twoColGrid}>
                  <div>
                    <label htmlFor="hiringFirstName" style={labelStyle}>First Name *</label>
                    <input
                      id="hiringFirstName"
                      name="firstName"
                      type="text"
                      required
                      placeholder="e.g. Rahul"
                      value={formState.firstName}
                      onChange={handleFieldChange}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label htmlFor="hiringLastName" style={labelStyle}>Last Name *</label>
                    <input
                      id="hiringLastName"
                      name="lastName"
                      type="text"
                      required
                      placeholder="e.g. Sharma"
                      value={formState.lastName}
                      onChange={handleFieldChange}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div style={twoColGrid}>
                  <div>
                    <label htmlFor="hiringEmail" style={labelStyle}>Email Address *</label>
                    <input
                      id="hiringEmail"
                      name="email"
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={formState.email}
                      onChange={handleFieldChange}
                      onBlur={() => saveCareerDraft(formState, selectedJobKey)}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label htmlFor="hiringPhone" style={labelStyle}>Phone / WhatsApp Number *</label>
                    <input
                      id="hiringPhone"
                      name="phone"
                      type="tel"
                      required
                      placeholder="+91 98XXXXXXXX"
                      value={formState.phone}
                      onChange={handleFieldChange}
                      onBlur={() => saveCareerDraft(formState, selectedJobKey)}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div style={twoColGrid}>
                  <div>
                    <label htmlFor="hiringExp" style={labelStyle}>Total Experience *</label>
                    <select
                      id="hiringExp"
                      name="experienceYears"
                      required
                      value={formState.experienceYears}
                      onChange={handleFieldChange}
                      style={inputStyle}
                    >
                      <option value="">Select experience...</option>
                      <option value="Fresher (0-1 Year)">Fresher (0–1 Year)</option>
                      <option value="1-2 Years">1–2 Years</option>
                      <option value="2-4 Years">2–4 Years</option>
                      <option value="4-6 Years">4–6 Years</option>
                      <option value="6+ Years">6+ Years</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="hiringLocation" style={labelStyle}>Current City / Location *</label>
                    <input
                      id="hiringLocation"
                      name="location"
                      type="text"
                      required
                      placeholder="e.g. Gurugram / Delhi NCR"
                      value={formState.location}
                      onChange={handleFieldChange}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '14px' }}>
                  <div>
                    <label htmlFor="hiringNotice" style={labelStyle}>Notice Period</label>
                    <select
                      id="hiringNotice"
                      name="noticePeriod"
                      value={formState.noticePeriod}
                      onChange={handleFieldChange}
                      style={inputStyle}
                    >
                      <option value="Immediate Joiner">Immediate Joiner</option>
                      <option value="15 Days">15 Days</option>
                      <option value="30 Days">30 Days</option>
                      <option value="45-60 Days">45–60 Days</option>
                      <option value="60+ Days">60+ Days</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="hiringCurrentCtc" style={labelStyle}>Current CTC (Optional)</label>
                    <input
                      id="hiringCurrentCtc"
                      name="currentCtc"
                      type="text"
                      placeholder="e.g. 4.5 LPA"
                      value={formState.currentCtc}
                      onChange={handleFieldChange}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label htmlFor="hiringExpectedCtc" style={labelStyle}>Expected CTC (Optional)</label>
                    <input
                      id="hiringExpectedCtc"
                      name="expectedCtc"
                      type="text"
                      placeholder="e.g. 6.0 LPA"
                      value={formState.expectedCtc}
                      onChange={handleFieldChange}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div style={twoColGrid}>
                  <div>
                    <label htmlFor="hiringLinkedin" style={labelStyle}>LinkedIn / Portfolio URL (Optional)</label>
                    <input
                      id="hiringLinkedin"
                      name="linkedinUrl"
                      type="url"
                      placeholder="https://linkedin.com/in/..."
                      value={formState.linkedinUrl}
                      onChange={handleFieldChange}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label htmlFor="hiringCoverNote" style={labelStyle}>Key Skills / Quick Note (Optional)</label>
                    <input
                      id="hiringCoverNote"
                      name="coverNote"
                      type="text"
                      placeholder="e.g. US Inbound Sales, Tally, React..."
                      value={formState.coverNote}
                      onChange={handleFieldChange}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ ...labelStyle, marginBottom: '8px' }}>
                    Upload CV / Resume * (Saved to {activeCvFolder}/)
                  </label>
                  <div
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                      border: dragActive ? '2px dashed #D49F2D' : selectedFile ? '2px solid #10B981' : '2px dashed #CBD5E1',
                      background: dragActive ? '#FFFBEB' : selectedFile ? '#F0FDF4' : '#F8FAFC',
                      borderRadius: '12px',
                      padding: '22px 16px',
                      textAlign: 'center',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      name="resume"
                      accept=".pdf,.doc,.docx"
                      style={{ display: 'none' }}
                      onChange={handleFileChange}
                    />
                    {selectedFile ? (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', textAlign: 'left' }}>
                        <div>
                          <div style={{ fontSize: '14px', fontWeight: 700, color: '#065F46' }}>📄 {selectedFile.name}</div>
                          <div style={{ fontSize: '12px', color: '#047857', marginTop: '2px' }}>
                            {(selectedFile.size / 1024).toFixed(1)} KB · Ready to upload into {activeCvFolder}/
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedFile(null);
                            if (fileInputRef.current) fileInputRef.current.value = '';
                          }}
                          style={{
                            background: '#FEE2E2',
                            color: '#DC2626',
                            border: 'none',
                            borderRadius: '6px',
                            padding: '6px 10px',
                            fontSize: '12px',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
                          <span style={{ color: '#B45309' }}>Click to upload</span> or drag &amp; drop your CV
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748B', marginTop: '4px' }}>
                          Accepted: PDF, DOC, DOCX (Max 10 MB)
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <input type="text" name="_hp" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" aria-hidden="true" />

                <button
                  type="submit"
                  disabled={submitStatus === 'submitting'}
                  className="mg-cta-shimmer"
                  style={{
                    width: '100%',
                    padding: '15px 24px',
                    borderRadius: '999px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #F6D97E 0%, #D49F2D 65%, #B8861E 100%)',
                    color: '#120800',
                    fontSize: '16px',
                    fontWeight: 800,
                    cursor: submitStatus === 'submitting' ? 'wait' : 'pointer',
                    boxShadow: '0 8px 22px rgba(212, 159, 45, 0.3)',
                  }}
                >
                  {submitStatus === 'submitting' ? 'Uploading CV & Submitting...' : 'Submit Application & Upload CV →'}
                </button>
              </form>
            )}
          </div>

          {/* Right Quick-Apply Sidebar */}
          <div className="hiring-reveal" style={{ '--reveal-delay': '120ms', display: 'grid', gap: '18px' }}>
            <div
              style={{
                background: '#FFFFFF',
                border: '1px solid #A7F3D0',
                borderRadius: '16px',
                padding: '24px',
                boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)',
              }}
            >
              <div style={{ fontSize: '12px', fontWeight: 800, color: '#047857', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' }}>
                Instant HR Connect
              </div>
              <h3 style={{ fontSize: '19px', fontWeight: 800, color: '#0F172A', marginBottom: '8px' }}>
                Prefer Quick-Apply on WhatsApp?
              </h3>
              <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: 1.55, marginBottom: '16px' }}>
                Connect directly with our Talent Acquisition desk for immediate interview slots or walk-in details at our Gurugram campus.
              </p>
              <div style={{ display: 'grid', gap: '10px' }}>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => handleWhatsAppTrigger('whatsapp_sidebar')}
                  style={{
                    display: 'block',
                    textAlign: 'center',
                    background: '#10B981',
                    color: '#FFFFFF',
                    padding: '12px 16px',
                    borderRadius: '10px',
                    fontWeight: 800,
                    fontSize: '14px',
                    textDecoration: 'none',
                  }}
                >
                  💬 WhatsApp HR Now
                </a>
                <a
                  href={`tel:${HR_PHONE_DISPLAY.replace(/\s+/g, '')}`}
                  onClick={() => handlePhoneTrigger('phone_sidebar')}
                  style={{
                    display: 'block',
                    textAlign: 'center',
                    background: '#F8FAFC',
                    border: '1px solid #CBD5E1',
                    color: '#0F172A',
                    padding: '11px 16px',
                    borderRadius: '10px',
                    fontWeight: 700,
                    fontSize: '14px',
                    textDecoration: 'none',
                  }}
                >
                  📞 Call HR: {HR_PHONE_DISPLAY}
                </a>
              </div>
            </div>

            <div
              style={{
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '16px',
                padding: '24px',
                boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)',
              }}
            >
              <div style={{ fontSize: '12px', fontWeight: 800, color: '#B45309', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' }}>
                Why Reddington Global?
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '10px', fontSize: '13.5px', color: '#334155' }}>
                <li><strong style={{ color: '#B45309' }}>✓</strong> Performance-linked incentives &amp; fast promotion cycles</li>
                <li><strong style={{ color: '#B45309' }}>✓</strong> Work with Fortune-grade US &amp; UK enterprise accounts</li>
                <li><strong style={{ color: '#B45309' }}>✓</strong> Prime Gurugram Sector 65 office (Suncity Success Tower)</li>
                <li><strong style={{ color: '#B45309' }}>✓</strong> Supportive leadership, structured training &amp; team culture</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ SECTION ── */}
      <section className="hiring-reveal" style={{ padding: '56px 20px', maxWidth: '880px', margin: '0 auto' }}>
        <h2 style={{ fontFamily: 'var(--font-display, Manrope, sans-serif)', fontSize: '26px', fontWeight: 800, color: '#0F172A', textAlign: 'center', marginBottom: '24px' }}>
          Frequently Asked <span style={{ color: '#B8861E' }}>Questions</span>
        </h2>
        <div style={{ display: 'grid', gap: '12px' }}>
          {HIRING_FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  boxShadow: '0 2px 8px rgba(15, 23, 42, 0.03)',
                }}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  style={{
                    width: '100%',
                    padding: '16px 20px',
                    background: 'transparent',
                    border: 'none',
                    color: '#0F172A',
                    fontSize: '15px',
                    fontWeight: 700,
                    textAlign: 'left',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                  }}
                >
                  <span>{item.q}</span>
                  <span style={{ color: '#B45309', fontSize: '18px', fontWeight: 800 }}>{isOpen ? '−' : '+'}</span>
                </button>
                {isOpen && (
                  <div style={{ padding: '0 20px 16px', fontSize: '14px', color: '#475569', lineHeight: 1.6 }}>
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ── MINIMAL LIGHT FOOTER ── */}
      <footer style={{ background: '#FFFFFF', borderTop: '1px solid #E2E8F0', padding: '28px 20px 90px', textAlign: 'center', fontSize: '13px', color: '#64748B' }}>
        <div>Reddington Global Consultancy Pvt Ltd &middot; Suncity Success Tower, Sector 65, Gurugram, Haryana</div>
        <div style={{ marginTop: '8px', display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <Link href="/" style={{ color: '#334155', fontWeight: 600, textDecoration: 'none' }}>Main Website</Link>
          <Link href="/careers" style={{ color: '#334155', fontWeight: 600, textDecoration: 'none' }}>Careers Overview</Link>
          <Link href="/privacy-policy" style={{ color: '#334155', fontWeight: 600, textDecoration: 'none' }}>Privacy Policy</Link>
        </div>
      </footer>

      {/* ── STICKY MOBILE CONVERSION BAR ── */}
      {showStickyBar && submitStatus !== 'success' && (
        <div
          style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 60,
            background: 'rgba(255, 255, 255, 0.96)',
            borderTop: '1px solid #E2E8F0',
            boxShadow: '0 -4px 20px rgba(15, 23, 42, 0.08)',
            padding: '10px 16px',
            display: 'flex',
            justifyContent: 'center',
            gap: '10px',
            backdropFilter: 'blur(12px)',
          }}
        >
          <a
            href="#hiring-apply-form"
            className="mg-cta-shimmer"
            onClick={() => trackHiringCtaClick('sticky_bar')}
            style={{
              flex: '1',
              maxWidth: '240px',
              textAlign: 'center',
              background: 'linear-gradient(135deg, #F6D97E 0%, #D49F2D 100%)',
              color: '#120800',
              padding: '11px 16px',
              borderRadius: '999px',
              fontSize: '13.5px',
              fontWeight: 800,
              textDecoration: 'none',
            }}
          >
            Upload CV &amp; Apply →
          </a>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            onClick={() => handleWhatsAppTrigger('whatsapp_sticky_bar')}
            style={{
              background: '#10B981',
              color: '#FFFFFF',
              padding: '11px 16px',
              borderRadius: '999px',
              fontSize: '13.5px',
              fontWeight: 800,
              textDecoration: 'none',
            }}
          >
            💬 WhatsApp HR
          </a>
        </div>
      )}
    </div>
  );
}

const labelStyle = {
  display: 'block',
  fontSize: '12px',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
  color: '#334155',
  marginBottom: '6px',
};

const inputStyle = {
  width: '100%',
  padding: '11px 13px',
  borderRadius: '8px',
  border: '1px solid #CBD5E1',
  fontSize: '14px',
  color: '#0F172A',
  background: '#FFFFFF',
  outline: 'none',
  boxSizing: 'border-box',
};

const twoColGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: '14px',
};
