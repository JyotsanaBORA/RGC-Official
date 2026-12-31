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
import {
  hasDraftContact,
  getOrCreateSessionId,
  setSessionId,
  clearSessionId,
  sendDraftBeacon,
} from '../../lib/draft-client';
import SvgIcon from '../../components/SvgIcon';

const HIRING_DRAFT_STORAGE_KEY = 'rg_hiring_draft_id';

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919818224995';
const HR_PHONE_DISPLAY = '+91 98182 24995';

const EXPERIENCE_OPTIONS = [
  'Fresher (0-1 Year)',
  '1-2 Years',
  '2-4 Years',
  '4-6 Years',
  '6+ Years',
];

const NOTICE_OPTIONS = [
  'Immediate Joiner',
  '15 Days',
  '30 Days',
  '45-60 Days',
  '60+ Days',
];

const PIPELINE_STEPS = [
  {
    id: '01',
    title: '60-Second Apply & CV Upload',
    subtitle: 'Drop your PDF/DOCX resume directly',
    status: 'Fast-Track Profile Ready',
    metric: '100% Mobile Ready',
    color: '#26533D',
    bg: '#EDF5F0',
  },
  {
    id: '02',
    title: 'Hiring Manager Review',
    subtitle: 'Matched straight to the right team lead',
    status: 'Zero Middlemen',
    metric: 'Direct HR Desk',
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
    a: 'Our talent acquisition team reviews every application within 24–48 business hours. Shortlisted candidates receive a screening call or WhatsApp message to schedule an interview.',
  },
  {
    q: 'What file formats are accepted for CV upload?',
    a: 'You can upload PDF (.pdf), Word (.doc), or Word (.docx) files up to 10 MB. PDF format is preferred for best readability.',
  },
  {
    q: 'Where is the office located and what are the shift timings?',
    a: 'We operate on multiple locations in Gurugram, Noida and overall Delhi NCR. Shift timings depend on the role (Indian day shifts, UK shifts, or US shifts for international processes).',
  },
  {
    q: 'Can I apply even if I do not see my exact role listed?',
    a: 'Yes! Select "General Application (All Departments)" in the form below. Your profile will be matched immediately as new requisitions open.',
  },
];

export default function HiringLandingClient({ initialJobs = [], preselectedRole = '' }) {
  const [jobs] = useState(initialJobs);
  const [selectedDept, setSelectedDept] = useState('All');
  const [activePipelineIdx, setActivePipelineIdx] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);
  const [showOptionalFields, setShowOptionalFields] = useState(false);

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
    experienceYears: '1-2 Years',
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
  const [detailJob, setDetailJob] = useState(null);
  const [overflowJdIds, setOverflowJdIds] = useState({});
  const jdTextRefs = useRef({});

  const fileInputRef = useRef(null);
  const createAppId = () => `app_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  const applicationIdRef = useRef(null);
  const isSubmittingRef = useRef(false);
  const debounceTimerRef = useRef(null);
  const lastSavedSnapshotRef = useRef('');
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

  // Live form readiness % for the sleek progress bar
  const completionPercent = useMemo(() => {
    let score = 15; // Role selected by default
    if (formState.firstName.trim()) score += 15;
    if (formState.lastName.trim()) score += 10;
    if (formState.email.includes('@') && formState.email.includes('.')) score += 15;
    if (formState.phone.replace(/\D/g, '').length >= 7) score += 15;
    if (formState.location.trim()) score += 10;
    if (selectedFile) score += 20;
    return Math.min(100, score);
  }, [formState, selectedFile]);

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

  // Measure which job descriptions overflow the 3-line card clamp
  useEffect(() => {
    const measureOverflow = () => {
      const next = {};
      filteredJobs.forEach((job) => {
        const el = jdTextRefs.current[job._id];
        if (el && el.scrollHeight > el.clientHeight + 2) {
          next[job._id] = true;
        }
      });
      setOverflowJdIds(next);
    };

    const rafId = typeof requestAnimationFrame !== 'undefined' ? requestAnimationFrame(measureOverflow) : setTimeout(measureOverflow, 0);
    window.addEventListener('resize', measureOverflow);
    return () => {
      if (typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(rafId);
      window.removeEventListener('resize', measureOverflow);
    };
  }, [filteredJobs]);

  // Close JD modal on Escape and lock background scroll while open
  useEffect(() => {
    if (!detailJob) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setDetailJob(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [detailJob]);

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

  useEffect(() => {
    applicationIdRef.current = getOrCreateSessionId(HIRING_DRAFT_STORAGE_KEY, 'app');
  }, []);

  const getCareerDraftSnapshot = (fs, jobKey) =>
    JSON.stringify([
      jobKey || '',
      (fs.firstName || '').trim(),
      (fs.lastName || '').trim(),
      (fs.email || '').trim().toLowerCase(),
      (fs.phone || '').trim(),
      (fs.location || '').trim(),
      fs.experienceYears || '',
      fs.noticePeriod || '',
      (fs.currentCtc || '').trim(),
      (fs.expectedCtc || '').trim(),
      (fs.linkedinUrl || '').trim(),
      (fs.coverNote || '').trim(),
    ]);

  // 3. Background Draft Auto-Capture
  const saveCareerDraft = async (nextForm = formState, jobKey = selectedJobKey) => {
    if (isSubmittingRef.current) return;
    if (!hasDraftContact(nextForm.phone, nextForm.email)) return;

    const snapshot = getCareerDraftSnapshot(nextForm, jobKey);
    if (snapshot === lastSavedSnapshotRef.current) return;

    if (!applicationIdRef.current) {
      applicationIdRef.current = getOrCreateSessionId(HIRING_DRAFT_STORAGE_KEY, 'app');
    }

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

    lastSavedSnapshotRef.current = snapshot;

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
          setSessionId(HIRING_DRAFT_STORAGE_KEY, json.applicationId);
        }
      } else {
        lastSavedSnapshotRef.current = '';
      }
    } catch {
      lastSavedSnapshotRef.current = '';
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
      if (!hasDraftContact(fs.phone, fs.email)) return;

      const snapshot = getCareerDraftSnapshot(fs, jk);
      if (snapshot === lastSavedSnapshotRef.current) return;

      if (!applicationIdRef.current) {
        applicationIdRef.current = getOrCreateSessionId(HIRING_DRAFT_STORAGE_KEY, 'app');
      }

      const jobObj = jobs.find((j) => j._id === jk) || null;
      const payload = {
        applicationId: applicationIdRef.current,
        jobId: jobObj ? jobObj._id : null,
        positionTitle: jobObj ? jobObj.title : 'General Application',
        positionSlug: jobObj ? jobObj.slug : 'general-pool',
        ...fs,
        attribution: getAttributionData(),
      };
      if (sendDraftBeacon('/api/careers/draft', payload)) {
        lastSavedSnapshotRef.current = snapshot;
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

  const handleFieldBlur = () => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    saveCareerDraft(formState, selectedJobKey);
  };

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    const next = { ...formState, [name]: value };
    setFormState(next);

    if (name === 'phone' || name === 'email' || name === 'firstName') {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = setTimeout(() => {
        saveCareerDraft(next, selectedJobKey);
      }, 1800);
    }
  };

  const selectRole = (job) => {
    setSelectedJobKey(job._id);
    trackHiringRoleSelected({
      position: job.title,
      department: job.department,
      slug: job.slug,
    });
  };

  const handleSelectRoleFromCard = (job) => {
    selectRole(job);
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

    isSubmittingRef.current = true;
    setSubmitStatus('submitting');

    const form = e.currentTarget;
    const payload = new FormData(form);
    if (!applicationIdRef.current) {
      applicationIdRef.current = createAppId();
    }
    payload.set('applicationId', applicationIdRef.current);
    payload.set('jobId', selectedJobKey);
    payload.set('positionTitle', activePositionTitle);
    payload.set('positionSlug', activePositionSlug);
    payload.set('experienceYears', formState.experienceYears);
    payload.set('noticePeriod', formState.noticePeriod);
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
      isSubmittingRef.current = false;
      clearSessionId(HIRING_DRAFT_STORAGE_KEY);
      lastSavedSnapshotRef.current = '';
      applicationIdRef.current = createAppId();
    } catch (err) {
      isSubmittingRef.current = false;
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
    clearSessionId(HIRING_DRAFT_STORAGE_KEY);
    lastSavedSnapshotRef.current = '';
    applicationIdRef.current = getOrCreateSessionId(HIRING_DRAFT_STORAGE_KEY, 'app');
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
      experienceYears: '1-2 Years',
      noticePeriod: 'Immediate Joiner',
      currentCtc: '',
      expectedCtc: '',
      linkedinUrl: '',
      coverNote: '',
    });
    leadCapturedRef.current = false;
    isSubmittingRef.current = false;
    applicationIdRef.current = createAppId();
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const whatsappText = encodeURIComponent(
    `Hi Reddington Global HR Team, I am interested in applying for the "${activePositionTitle}" role. Could you share the next steps?`
  );
  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappText}`;
  const activeStage = PIPELINE_STEPS[activePipelineIdx];

  const hasValidEmail = formState.email.includes('@') && formState.email.includes('.');
  const hasValidPhone = formState.phone.replace(/\D/g, '').length >= 7;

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
          box-shadow: 0 14px 30px rgba(196, 77, 24, 0.32) !important;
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
          height: 100%;
          cursor: pointer;
          transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease, border-color 0.25s ease, background 0.25s ease;
        }
        .mg-job-card.is-selected,
        .mg-job-card.is-selected:hover {
          background: linear-gradient(180deg, #F1F5EF 0%, #E5ECE2 100%) !important;
          border: 2px solid #26533D !important;
          box-shadow: 0 0 0 4px rgba(93, 150, 120, 0.22), 0 16px 36px rgba(23, 20, 92, 0.12) !important;
          transform: translateY(-3px);
        }
        .mg-jobs-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr));
          grid-auto-rows: 1fr;
          gap: 20px;
          align-items: stretch;
        }
        .mg-job-desc-clamp {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
          font-size: 13.5px;
          color: #475569;
          line-height: 1.55;
          margin: 0;
        }
        .mg-job-show-more {
          background: transparent;
          border: none;
          padding: 4px 0 0;
          color: #26533D;
          font-size: 12.5px;
          font-weight: 700;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
        .mg-job-show-more:hover {
          color: #17145C;
          text-decoration: underline;
        }
        .mg-job-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 18px 38px rgba(23, 20, 92, 0.08) !important;
          border-color: #5D9678 !important;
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
        .hf-input {
          width: 100%;
          padding: 12px 14px;
          border-radius: 11px;
          border: 1.5px solid #E2E8F0;
          background: #F8FAFC;
          font-size: 14px;
          font-weight: 500;
          color: #0F172A;
          outline: none;
          box-sizing: border-box;
          transition: border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;
        }
        .hf-input:hover {
          border-color: #CBD5E1;
          background: #FFFFFF;
        }
        .hf-input:focus {
          border-color: #5D9678;
          background: #FFFFFF;
          box-shadow: 0 0 0 4px rgba(93, 150, 120, 0.16);
        }
        .hf-chip {
          padding: 8px 14px;
          border-radius: 999px;
          font-size: 12.5px;
          font-weight: 700;
          border: 1.5px solid #E2E8F0;
          background: #F8FAFC;
          color: #475569;
          cursor: pointer;
          transition: all 0.18s ease;
        }
        .hf-chip:hover {
          border-color: #5D9678;
          background: #EDF5F0;
          color: #26533D;
        }
        .hf-chip.is-active {
          border-color: #26533D;
          background: linear-gradient(135deg, #E5ECE2 0%, #D3E6D8 100%);
          color: #17145C;
          box-shadow: 0 4px 12px rgba(93, 150, 120, 0.18);
        }
        .hf-dropzone {
          border: 2px dashed #CBD5E1;
          background: linear-gradient(180deg, #F8FAFC 0%, #FFFFFF 100%);
          border-radius: 14px;
          padding: 24px 18px;
          text-align: center;
          cursor: pointer;
          transition: all 0.22s ease;
        }
        .hf-dropzone:hover, .hf-dropzone.is-drag {
          border-color: #5D9678;
          background: #F1F5EF;
          box-shadow: 0 8px 24px rgba(93, 150, 120, 0.14);
        }
        .hf-dropzone.has-file {
          border: 2px solid #10B981;
          background: #F0FDF4;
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
          background: 'linear-gradient(90deg, #5D9678 0%, #26533D 55%, #17145C 100%)',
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
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', textDecoration: 'none' }}>
            <img
              src="/assets/img/trial-logo-opt.png"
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
                color: '#26533D',
                background: '#EDF5F0',
                border: '1px solid #A8D5BD',
                padding: '4px 10px',
                borderRadius: '999px',
              }}
            >
              <span className="mg-pulse-dot" style={{ width: '7px', height: '7px' }} />
              Hiring Now · Gurugram
            </span>
          </div>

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
                background: 'linear-gradient(135deg, #C44D18 0%, #AE3D0B 100%)',
                color: '#FFFFFF',
                padding: '9px 18px',
                borderRadius: '999px',
                fontSize: '13px',
                fontWeight: 800,
                textDecoration: 'none',
                boxShadow: '0 4px 14px rgba(196, 77, 24, 0.28)',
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
            background: 'radial-gradient(circle, rgba(93, 150, 120, 0.22) 0%, rgba(93, 150, 120, 0) 70%)',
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
          <div className="mg-hero-enter">
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '9px',
                background: '#EDF5F0',
                border: '1px solid #A8D5BD',
                color: '#26533D',
                padding: '6px 14px',
                borderRadius: '999px',
                fontSize: '12px',
                fontWeight: 800,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                marginBottom: '18px',
                boxShadow: '0 4px 12px rgba(93, 150, 120, 0.12)',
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
                color: '#17145C',
                marginBottom: '16px',
              }}
            >
              {matchedInitialJob ? (
                <>
                  Join Us as <span style={{ color: '#26533D', fontStyle: 'italic' }}>{matchedInitialJob.title}</span>
                </>
              ) : (
                <>
                  Accelerate Your Career with{' '}
                  <span
                    style={{
                      background: 'linear-gradient(120deg, #26533D 0%, #5D9678 50%, #17145C 100%)',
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
                  background: 'linear-gradient(135deg, #C44D18 0%, #AE3D0B 100%)',
                  color: '#FFFFFF',
                  padding: '14px 26px',
                  borderRadius: '999px',
                  fontSize: '15px',
                  fontWeight: 800,
                  textDecoration: 'none',
                  boxShadow: '0 8px 22px rgba(196, 77, 24, 0.28)',
                }}
              >
                Upload CV &amp; Apply Now →
              </a>
              <a
                href="#open-roles"
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  color: '#17145C',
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
                  <div style={{ fontSize: '13px', color: '#26533D', fontWeight: 800, marginTop: '3px' }}>{stat.val}</div>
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid #F1F5F9' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="mg-pulse-dot" />
                  <span style={{ fontSize: '12px', fontWeight: 800, color: '#0F172A', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Fast-Track Hiring Process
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

              <div style={{ marginBottom: '16px' }}>
                <div style={{ height: '5px', borderRadius: '999px', background: '#F1F5F9', overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${((activePipelineIdx + 1) / PIPELINE_STEPS.length) * 100}%`,
                      background: 'linear-gradient(90deg, #5D9678 0%, #26533D 60%, #17145C 100%)',
                      borderRadius: '999px',
                      transition: 'width 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  />
                </div>
              </div>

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

              <div
                style={{
                  marginTop: '14px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  background: '#F8FAFC',
                  border: '1px solid #E2E8F0',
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
                  Applying for: <strong style={{ color: '#0F172A' }}>{activePositionTitle}</strong>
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
              <span style={{ color: '#26533D', fontSize: '14px' }}>◆</span>
              {track}
            </div>
          ))}
        </div>
      </div>

      {/* ── OPEN POSITIONS SECTION ── */}
      <section id="open-roles" style={{ padding: '64px 20px', maxWidth: '1200px', margin: '0 auto' }}>
        <div className="hiring-reveal" style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto 32px' }}>
          <div style={{ fontSize: '12px', fontWeight: 800, color: '#26533D', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px' }}>
            Current Openings
          </div>
          <h2 style={{ fontFamily: 'var(--font-display, Manrope, sans-serif)', fontSize: 'clamp(26px, 3.2vw, 36px)', fontWeight: 800, color: '#17145C', marginBottom: '10px' }}>
            Choose Your <span style={{ color: '#26533D' }}>Position</span>
          </h2>
          <p style={{ fontSize: '15px', color: '#475569', lineHeight: 1.6 }}>
            Select any open role below to pre-fill your application and fast-track your profile straight to the hiring lead.
          </p>
        </div>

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
                    border: active ? '1px solid #26533D' : '1px solid #CBD5E1',
                    background: active ? '#EDF5F0' : '#FFFFFF',
                    color: active ? '#26533D' : '#475569',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {dept}
                </button>
              );
            })}
          </div>
        )}

        {filteredJobs.length > 0 ? (
          <div className="mg-jobs-grid">
            {filteredJobs.map((job, idx) => {
              const isSelected = selectedJobKey === job._id;
              const highlights = Array.isArray(job.highlights) ? job.highlights : [];
              const descText = (job.description || '').trim();
              const hasLongJd = Boolean(
                overflowJdIds[job._id] ||
                descText.length > 140 ||
                descText.includes('\n') ||
                highlights.length > 3
              );

              return (
                <div
                  key={job._id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  onClick={() => selectRole(job)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      selectRole(job);
                    }
                  }}
                  className={`mg-job-card hiring-reveal ${isSelected ? 'is-selected' : ''}`}
                  style={{
                    '--reveal-delay': `${Math.min(idx * 70, 350)}ms`,
                    background: isSelected ? '#F1F5EF' : '#FFFFFF',
                    border: isSelected ? '2px solid #26533D' : '1px solid #E2E8F0',
                    borderRadius: '16px',
                    padding: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '16px',
                    boxShadow: isSelected
                      ? '0 0 0 4px rgba(93, 150, 120, 0.22), 0 16px 36px rgba(23, 20, 92, 0.12)'
                      : '0 4px 16px rgba(15, 23, 42, 0.04)',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 800,
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                          color: isSelected ? '#FFFFFF' : '#26533D',
                          background: isSelected ? '#26533D' : '#EDF5F0',
                          padding: '4px 10px',
                          borderRadius: '999px',
                        }}
                      >
                        {job.department || 'Operations'}
                      </span>
                      <span style={{ fontSize: '12px', color: isSelected ? '#26533D' : '#64748B', fontWeight: isSelected ? 800 : 600 }}>
                        {isSelected ? '✓ Selected Role' : job.openings > 1 ? `${job.openings} Openings` : 'Active Opening'}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#0F172A', marginBottom: '10px' }}>
                      {job.title}
                    </h3>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '14px', fontSize: '12px', color: '#334155' }}>
                      <span style={{ background: '#F1F5F9', padding: '4px 10px', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <SvgIcon name="map-pin" size={13} /> {job.location}
                      </span>
                      <span style={{ background: '#F1F5F9', padding: '4px 10px', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <SvgIcon name="briefcase" size={13} /> {job.experience}
                      </span>
                      <span style={{ background: '#F1F5F9', padding: '4px 10px', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <SvgIcon name="clock" size={13} /> {job.employmentType}
                      </span>
                      {job.salaryRange && (
                        <span style={{ background: '#ECFDF5', color: '#047857', padding: '4px 10px', borderRadius: '6px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                          <SvgIcon name="wallet" size={13} /> {job.salaryRange}
                        </span>
                      )}
                    </div>

                    {descText && (
                      <div style={{ marginBottom: '12px' }}>
                        <p
                          ref={(el) => {
                            if (el) jdTextRefs.current[job._id] = el;
                            else delete jdTextRefs.current[job._id];
                          }}
                          className="mg-job-desc-clamp"
                        >
                          {descText}
                        </p>
                      </div>
                    )}

                    {highlights.length > 0 && (
                      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '6px' }}>
                        {highlights.slice(0, 3).map((hl, hIdx) => (
                          <li key={hIdx} style={{ fontSize: '12.5px', color: '#334155', display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
                            <span style={{ color: '#26533D', fontWeight: 800 }}>✓</span>
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {hasLongJd && (
                      <div style={{ marginTop: '8px' }}>
                        <button
                          type="button"
                          className="mg-job-show-more"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDetailJob(job);
                          }}
                        >
                          Show more →
                        </button>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectRoleFromCard(job);
                    }}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      borderRadius: '10px',
                      border: isSelected ? 'none' : '1px solid #A8D5BD',
                      cursor: 'pointer',
                      fontWeight: 800,
                      fontSize: '14px',
                      background: isSelected
                        ? 'linear-gradient(135deg, #C44D18 0%, #AE3D0B 100%)'
                        : '#EDF5F0',
                      color: isSelected ? '#FFFFFF' : '#26533D',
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
              onClick={() => trackHiringCtaClick('empty_pool')}
              style={{
                display: 'inline-block',
                background: 'linear-gradient(135deg, #C44D18 0%, #AE3D0B 100%)',
                color: '#FFFFFF',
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

      {/* ── SLEEK APPLICATION & CV UPLOAD SECTION ── */}
      <section
        id="hiring-apply-form"
        style={{
          padding: '56px 20px 80px',
          background: 'linear-gradient(180deg, #F1F5EF 0%, #E5ECE2 100%)',
          borderTop: '1px solid #E2E8F0',
          borderBottom: '1px solid #E2E8F0',
        }}
      >
        <div className="hiring-form-layout">
          {/* Application Form Card */}
          <div
            className="hiring-reveal"
            style={{
              background: '#FFFFFF',
              color: '#0F172A',
              borderRadius: '22px',
              overflow: 'hidden',
              border: '1px solid rgba(93, 150, 120, 0.35)',
              boxShadow: '0 24px 60px rgba(23, 20, 92, 0.08)',
            }}
          >
            {/* Accent Top Strip */}
            <div style={{ height: '5px', background: 'linear-gradient(90deg, #5D9678 0%, #26533D 50%, #17145C 100%)' }} />

            <div style={{ padding: '28px 28px 32px' }}>
              {/* Card Header + Profile Readiness Meter */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
                <div>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '11px',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      color: '#26533D',
                      background: '#EDF5F0',
                      padding: '5px 11px',
                      borderRadius: '999px',
                      marginBottom: '10px',
                    }}
                  >
                    <SvgIcon name="zap" size={13} /> Direct HR Fast-Track
                  </span>
                  <h2 style={{ fontFamily: 'var(--font-display, Manrope, sans-serif)', fontSize: '26px', fontWeight: 800, color: '#17145C', margin: '0 0 4px' }}>
                    Apply in 60 Seconds
                  </h2>
                  <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0 }}>
                    Complete your details and attach your CV for <strong style={{ color: '#0F172A' }}>{activePositionTitle}</strong>.
                  </p>
                </div>

                {submitStatus !== 'success' && (
                  <div
                    style={{
                      minWidth: '150px',
                      background: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      borderRadius: '12px',
                      padding: '10px 14px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                      <span>Profile Progress</span>
                      <span style={{ color: completionPercent === 100 ? '#26533D' : '#17145C' }}>{completionPercent}%</span>
                    </div>
                    <div style={{ height: '6px', borderRadius: '999px', background: '#E2E8F0', overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${completionPercent}%`,
                          background: completionPercent === 100
                            ? '#26533D'
                            : 'linear-gradient(90deg, #5D9678 0%, #17145C 100%)',
                          borderRadius: '999px',
                          transition: 'width 0.35s ease, background 0.35s ease',
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {submitStatus === 'success' ? (
                <div style={{ textAlign: 'center', padding: '36px 20px', background: 'linear-gradient(180deg, #F0FDF4 0%, #FFFFFF 100%)', border: '1px solid #BBF7D0', borderRadius: '16px' }}>
                  <div
                    style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: '50%',
                      background: '#DCFCE7',
                      color: '#059669',
                      fontSize: '30px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '14px',
                    }}
                  >
                    ✓
                  </div>
                  <h3 style={{ fontSize: '23px', fontWeight: 800, color: '#065F46', marginBottom: '8px' }}>
                    Application Submitted!
                  </h3>
                  <p style={{ fontSize: '14.5px', color: '#047857', lineHeight: 1.6, maxWidth: '480px', margin: '0 auto 16px' }}>
                    Thank you for applying for <strong>{submittedInfo?.positionTitle || activePositionTitle}</strong>.
                    Our HR team has received your CV and will reach out within <strong>24–48 business hours</strong> if shortlisted.
                  </p>
                  <div style={{ display: 'inline-block', fontSize: '12px', color: '#065F46', background: '#DCFCE7', padding: '6px 14px', borderRadius: '999px', fontWeight: 700, marginBottom: '22px' }}>
                    Reference ID: {submittedInfo?.applicationId}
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
                        padding: '12px 22px',
                        borderRadius: '999px',
                        fontWeight: 700,
                        fontSize: '13.5px',
                        textDecoration: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <SvgIcon name="message-circle" size={15} /> Message HR on WhatsApp →
                    </a>
                    <button
                      type="button"
                      onClick={resetForm}
                      style={{
                        background: '#FFFFFF',
                        border: '1px solid #CBD5E1',
                        color: '#0F172A',
                        padding: '12px 22px',
                        borderRadius: '999px',
                        fontWeight: 700,
                        fontSize: '13.5px',
                        cursor: 'pointer',
                      }}
                    >
                      Apply for Another Role
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} onFocus={handleFieldFocus} style={{ display: 'grid', gap: '20px' }}>
                  {submitStatus === 'error' && errorMessage && (
                    <div style={{ background: '#FEF2F2', border: '1px solid #FCA5A5', color: '#B91C1C', padding: '12px 14px', borderRadius: '10px', fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <SvgIcon name="alert-triangle" size={16} /> <span>{errorMessage}</span>
                    </div>
                  )}

                  {/* Step 1: Role Banner + Selector */}
                  <div
                    style={{
                      background: '#EDF5F0',
                      border: '1.5px solid #A8D5BD',
                      borderRadius: '14px',
                      padding: '14px 16px',
                    }}
                  >
                    <label htmlFor="hiringPosition" style={{ ...labelStyle, color: '#26533D', marginBottom: '6px' }}>
                      1. Selected Position *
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
                      className="hf-input"
                      style={{ background: '#FFFFFF', fontWeight: 700 }}
                    >
                      {jobs.map((job) => (
                        <option key={job._id} value={job._id}>
                          {job.title} ({job.department} · {job.location})
                        </option>
                      ))}
                      <option value="general-pool">General Application (All Departments)</option>
                    </select>
                  </div>

                  {/* Step 2: Personal & Contact Info */}
                  <div style={{ display: 'grid', gap: '14px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 800, color: '#0F172A', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      2. Contact Details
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
                          onBlur={handleFieldBlur}
                          className="hf-input"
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
                          onBlur={handleFieldBlur}
                          className="hf-input"
                        />
                      </div>
                    </div>

                    <div style={twoColGrid}>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <label htmlFor="hiringEmail" style={labelStyle}>Email Address *</label>
                          {hasValidEmail && <span style={{ fontSize: '11px', color: '#059669', fontWeight: 700, marginBottom: '6px' }}>✓ Valid</span>}
                        </div>
                        <input
                          id="hiringEmail"
                          name="email"
                          type="email"
                          required
                          placeholder="you@example.com"
                          value={formState.email}
                          onChange={handleFieldChange}
                          onBlur={handleFieldBlur}
                          className="hf-input"
                        />
                      </div>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <label htmlFor="hiringPhone" style={labelStyle}>Phone / WhatsApp *</label>
                          {hasValidPhone && <span style={{ fontSize: '11px', color: '#059669', fontWeight: 700, marginBottom: '6px' }}>✓ Ready</span>}
                        </div>
                        <input
                          id="hiringPhone"
                          name="phone"
                          type="tel"
                          required
                          placeholder="+91 98XXXXXXXX"
                          value={formState.phone}
                          onChange={handleFieldChange}
                          onBlur={handleFieldBlur}
                          className="hf-input"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="hiringLocation" style={labelStyle}>Current City / Location *</label>
                      <input
                        id="hiringLocation"
                        name="location"
                        type="text"
                        required
                        placeholder="e.g. Gurugram, Delhi NCR, Noida..."
                        value={formState.location}
                        onChange={handleFieldChange}
                        onBlur={handleFieldBlur}
                        className="hf-input"
                      />
                    </div>
                  </div>

                  {/* Step 3: Interactive Experience & Notice Period Chips */}
                  <div style={{ display: 'grid', gap: '14px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 800, color: '#0F172A', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      3. Experience &amp; Availability
                    </div>

                    <div>
                      <label style={labelStyle}>Total Work Experience *</label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {EXPERIENCE_OPTIONS.map((opt) => {
                          const active = formState.experienceYears === opt;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setFormState((prev) => ({ ...prev, experienceYears: opt }))}
                              className={`hf-chip ${active ? 'is-active' : ''}`}
                            >
                              {active ? `✓ ${opt}` : opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label style={labelStyle}>Notice Period</label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {NOTICE_OPTIONS.map((opt) => {
                          const active = formState.noticePeriod === opt;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setFormState((prev) => ({ ...prev, noticePeriod: opt }))}
                              className={`hf-chip ${active ? 'is-active' : ''}`}
                            >
                              {active ? `✓ ${opt}` : opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Step 4: Modern CV Upload Dropzone */}
                  <div>
                    <label style={{ ...labelStyle, marginBottom: '8px' }}>
                      4. Upload Your CV / Resume *
                    </label>
                    <div
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`hf-dropzone ${dragActive ? 'is-drag' : ''} ${selectedFile ? 'has-file' : ''}`}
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
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div
                              style={{
                                width: '42px',
                                height: '42px',
                                borderRadius: '10px',
                                background: '#DCFCE7',
                                color: '#059669',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 800,
                                fontSize: '12px',
                              }}
                            >
                              {selectedFile.name.split('.').pop().toUpperCase()}
                            </div>
                            <div>
                              <div style={{ fontSize: '14px', fontWeight: 700, color: '#065F46' }}>{selectedFile.name}</div>
                              <div style={{ fontSize: '12px', color: '#047857', marginTop: '2px' }}>
                                {(selectedFile.size / 1024).toFixed(1)} KB · Ready for HR review
                              </div>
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
                              borderRadius: '8px',
                              padding: '7px 12px',
                              fontSize: '12px',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            Change
                          </button>
                        </div>
                      ) : (
                        <div>
                          <div
                            style={{
                              width: '44px',
                              height: '44px',
                              borderRadius: '12px',
                              background: '#EDF5F0',
                              color: '#26533D',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '20px',
                              marginBottom: '10px',
                            }}
                          >
                            <SvgIcon name="file-text" size={20} />
                          </div>
                          <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#0F172A' }}>
                            <span style={{ color: '#26533D' }}>Tap to attach CV</span> or drag &amp; drop here
                          </div>
                          <div style={{ fontSize: '12px', color: '#64748B', marginTop: '4px' }}>
                            PDF, DOC, or DOCX · Max 10 MB
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Optional Salary / LinkedIn / Skills Toggle */}
                  <div>
                    <button
                      type="button"
                      onClick={() => setShowOptionalFields((v) => !v)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        padding: 0,
                        color: '#26533D',
                        fontSize: '13px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <span>{showOptionalFields ? '▾' : '▸'}</span>
                      {showOptionalFields
                        ? 'Hide optional salary, LinkedIn & skills'
                        : 'Add optional CTC, LinkedIn or key skills (recommended)'}
                    </button>

                    {showOptionalFields && (
                      <div
                        style={{
                          marginTop: '12px',
                          padding: '16px',
                          borderRadius: '14px',
                          background: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          display: 'grid',
                          gap: '12px',
                        }}
                      >
                        <div style={twoColGrid}>
                          <div>
                            <label htmlFor="hiringCurrentCtc" style={labelStyle}>Current CTC</label>
                            <input
                              id="hiringCurrentCtc"
                              name="currentCtc"
                              type="text"
                              placeholder="e.g. 4.5 LPA"
                              value={formState.currentCtc}
                              onChange={handleFieldChange}
                              className="hf-input"
                              style={{ background: '#FFFFFF' }}
                            />
                          </div>
                          <div>
                            <label htmlFor="hiringExpectedCtc" style={labelStyle}>Expected CTC</label>
                            <input
                              id="hiringExpectedCtc"
                              name="expectedCtc"
                              type="text"
                              placeholder="e.g. 6.0 LPA"
                              value={formState.expectedCtc}
                              onChange={handleFieldChange}
                              className="hf-input"
                              style={{ background: '#FFFFFF' }}
                            />
                          </div>
                        </div>
                        <div style={twoColGrid}>
                          <div>
                            <label htmlFor="hiringLinkedin" style={labelStyle}>LinkedIn / Portfolio URL</label>
                            <input
                              id="hiringLinkedin"
                              name="linkedinUrl"
                              type="url"
                              placeholder="https://linkedin.com/in/..."
                              value={formState.linkedinUrl}
                              onChange={handleFieldChange}
                              className="hf-input"
                              style={{ background: '#FFFFFF' }}
                            />
                          </div>
                          <div>
                            <label htmlFor="hiringCoverNote" style={labelStyle}>Key Skills / Note</label>
                            <input
                              id="hiringCoverNote"
                              name="coverNote"
                              type="text"
                              placeholder="e.g. US Voice Sales, Tally, React..."
                              value={formState.coverNote}
                              onChange={handleFieldChange}
                              className="hf-input"
                              style={{ background: '#FFFFFF' }}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <input type="text" name="_hp" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" aria-hidden="true" />

                  <button
                    type="submit"
                    disabled={submitStatus === 'submitting'}
                    className="mg-cta-shimmer"
                    style={{
                      width: '100%',
                      padding: '16px 24px',
                      borderRadius: '999px',
                      border: 'none',
                      background: 'linear-gradient(135deg, #C44D18 0%, #AE3D0B 100%)',
                      color: '#FFFFFF',
                      fontSize: '16px',
                      fontWeight: 800,
                      cursor: submitStatus === 'submitting' ? 'wait' : 'pointer',
                      boxShadow: '0 10px 26px rgba(196, 77, 24, 0.30)',
                    }}
                  >
                    {submitStatus === 'submitting' ? 'Submitting Application...' : 'Submit Application & Upload CV →'}
                  </button>

                  <div style={{ textAlign: 'center', fontSize: '12px', color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                    <SvgIcon name="lock" size={13} /> Confidential HR submission · Reviewed directly by Reddington Global Talent Acquisition
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Right Quick-Apply Sidebar */}
          <div className="hiring-reveal" style={{ '--reveal-delay': '120ms', display: 'grid', gap: '18px' }}>
            <div
              style={{
                background: '#FFFFFF',
                border: '1px solid #A7F3D0',
                borderRadius: '18px',
                padding: '24px',
                boxShadow: '0 12px 30px rgba(15, 23, 42, 0.05)',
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
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '7px',
                    background: '#10B981',
                    color: '#FFFFFF',
                    padding: '12px 16px',
                    borderRadius: '10px',
                    fontWeight: 800,
                    fontSize: '14px',
                    textDecoration: 'none',
                  }}
                >
                  <SvgIcon name="message-circle" size={16} /> WhatsApp HR Now
                </a>
                <a
                  href={`tel:${HR_PHONE_DISPLAY.replace(/\s+/g, '')}`}
                  onClick={() => handlePhoneTrigger('phone_sidebar')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '7px',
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
                  <SvgIcon name="phone" size={15} /> Call HR: {HR_PHONE_DISPLAY}
                </a>
              </div>
            </div>

            <div
              style={{
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '18px',
                padding: '24px',
                boxShadow: '0 12px 30px rgba(15, 23, 42, 0.05)',
              }}
            >
              <div style={{ fontSize: '12px', fontWeight: 800, color: '#26533D', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' }}>
                Why Reddington Global?
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '10px', fontSize: '13.5px', color: '#334155' }}>
                <li><strong style={{ color: '#26533D' }}>✓</strong> Performance-linked incentives &amp; fast promotion cycles</li>
                <li><strong style={{ color: '#26533D' }}>✓</strong> Work with Fortune-grade US &amp; UK enterprise accounts</li>
                <li><strong style={{ color: '#26533D' }}>✓</strong> Prime Gurugram Sector 65 office (Suncity Success Tower)</li>
                <li><strong style={{ color: '#26533D' }}>✓</strong> Supportive leadership, structured training &amp; team culture</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ SECTION ── */}
      <section className="hiring-reveal" style={{ padding: '56px 20px', maxWidth: '880px', margin: '0 auto' }}>
        <h2 style={{ fontFamily: 'var(--font-display, Manrope, sans-serif)', fontSize: '26px', fontWeight: 800, color: '#17145C', textAlign: 'center', marginBottom: '24px' }}>
          Frequently Asked <span style={{ color: '#26533D' }}>Questions</span>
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
                  <span style={{ color: '#26533D', fontSize: '18px', fontWeight: 800 }}>{isOpen ? '−' : '+'}</span>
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
          <Link href="/careers" style={{ color: '#334155', fontWeight: 600, textDecoration: 'none' }}>Careers Overview</Link>
          <Link href="/privacy-policy" style={{ color: '#334155', fontWeight: 600, textDecoration: 'none' }}>Privacy Policy</Link>
        </div>
      </footer>

      {/* ── FULL JOB DESCRIPTION MODAL ── */}
      {detailJob && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="jd-modal-title"
          onClick={() => setDetailJob(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            background: 'rgba(15, 23, 42, 0.58)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '640px',
              maxHeight: '85vh',
              background: '#FFFFFF',
              borderRadius: '20px',
              border: '1px solid rgba(93, 150, 120, 0.35)',
              boxShadow: '0 25px 60px rgba(23, 20, 92, 0.25)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            <div style={{ height: '4px', background: 'linear-gradient(90deg, #5D9678 0%, #26533D 50%, #17145C 100%)' }} />

            <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#26533D', background: '#EDF5F0', padding: '4px 10px', borderRadius: '999px' }}>
                    {detailJob.department || 'Operations'}
                  </span>
                  <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>
                    {detailJob.openings > 1 ? `${detailJob.openings} Openings` : 'Active Opening'}
                  </span>
                </div>
                <h3 id="jd-modal-title" style={{ fontSize: '22px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  {detailJob.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setDetailJob(null)}
                aria-label="Close job description"
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  border: '1px solid #E2E8F0',
                  background: '#F8FAFC',
                  color: '#475569',
                  fontSize: '16px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: '20px 24px', overflowY: 'auto', display: 'grid', gap: '16px' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', fontSize: '12px', color: '#334155' }}>
                <span style={{ background: '#F1F5F9', padding: '4px 10px', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <SvgIcon name="map-pin" size={13} /> {detailJob.location}
                </span>
                <span style={{ background: '#F1F5F9', padding: '4px 10px', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <SvgIcon name="briefcase" size={13} /> {detailJob.experience}
                </span>
                <span style={{ background: '#F1F5F9', padding: '4px 10px', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <SvgIcon name="clock" size={13} /> {detailJob.employmentType}
                </span>
                {detailJob.salaryRange && (
                  <span style={{ background: '#ECFDF5', color: '#047857', padding: '4px 10px', borderRadius: '6px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                    <SvgIcon name="wallet" size={13} /> {detailJob.salaryRange}
                  </span>
                )}
              </div>

              {detailJob.description && (
                <div>
                  <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#0F172A', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>
                    Job Description
                  </div>
                  <p style={{ fontSize: '14px', color: '#334155', lineHeight: 1.65, whiteSpace: 'pre-line', margin: 0 }}>
                    {detailJob.description}
                  </p>
                </div>
              )}

              {Array.isArray(detailJob.highlights) && detailJob.highlights.length > 0 && (
                <div>
                  <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#0F172A', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>
                    Key Highlights
                  </div>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '8px' }}>
                    {detailJob.highlights.map((hl, hIdx) => (
                      <li key={hIdx} style={{ fontSize: '13.5px', color: '#334155', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                        <span style={{ color: '#26533D', fontWeight: 800 }}>✓</span>
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div style={{ padding: '14px 24px', borderTop: '1px solid #E2E8F0', background: '#F8FAFC', display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setDetailJob(null)}
                style={{
                  padding: '10px 18px',
                  borderRadius: '999px',
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  color: '#334155',
                  fontSize: '13.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const chosen = detailJob;
                  setDetailJob(null);
                  handleSelectRoleFromCard(chosen);
                }}
                style={{
                  padding: '10px 22px',
                  borderRadius: '999px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #C44D18 0%, #AE3D0B 100%)',
                  color: '#FFFFFF',
                  fontSize: '13.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(196, 77, 24, 0.28)',
                }}
              >
                Apply for this Role →
              </button>
            </div>
          </div>
        </div>
      )}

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
              background: 'linear-gradient(135deg, #C44D18 0%, #AE3D0B 100%)',
              color: '#FFFFFF',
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
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <SvgIcon name="message-circle" size={15} /> WhatsApp HR
          </a>
        </div>
      )}
    </div>
  );
}

const labelStyle = {
  display: 'block',
  fontSize: '11.5px',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
  color: '#475569',
  marginBottom: '6px',
};

const twoColGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: '14px',
};
