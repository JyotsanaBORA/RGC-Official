'use client';

import { useState, useEffect, useMemo } from 'react';
import SvgIcon from '../../components/SvgIcon';

const APP_STATUS_META = {
  submitted: { label: 'New / Submitted', bg: '#ECFDF5', color: '#047857', icon: 'file-text' },
  shortlisted: { label: 'Shortlisted', bg: '#EFF6FF', color: '#1D4ED8', icon: 'star' },
  interview: { label: 'Interview', bg: '#F5F3FF', color: '#6D28D9', icon: 'mic' },
  hired: { label: 'Hired', bg: '#DCFCE7', color: '#15803D', icon: 'award' },
  rejected: { label: 'Rejected', bg: '#FEF2F2', color: '#B91C1C', icon: 'x-circle' },
  draft_abandoned: { label: 'Dropped Before CV', bg: '#FFF7ED', color: '#AE3D0B', icon: 'edit-note' },
};

const EMPTY_JOB_FORM = {
  jobId: null,
  title: '',
  slug: '',
  department: 'Operations',
  location: 'Gurugram / On-Site',
  employmentType: 'Full-Time',
  experience: '1–3 Years',
  salaryRange: 'Competitive + Incentives',
  openings: 1,
  highlights: '',
  description: '',
  isActive: true,
};

export default function AdminHiringTab() {
  const [loading, setLoading] = useState(true);
  const [subView, setSubView] = useState('pool'); // 'pool' | 'jobs'
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [folders, setFolders] = useState([]);
  const [appLimit, setAppLimit] = useState('150');
  const [hasMoreApps, setHasMoreApps] = useState(false);
  const [serverMetrics, setServerMetrics] = useState(null);

  // CV Pool filters
  const [selectedFolder, setSelectedFolder] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Job posting form state
  const [showJobForm, setShowJobForm] = useState(false);
  const [jobForm, setJobForm] = useState(EMPTY_JOB_FORM);
  const [jobSaving, setJobSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [copiedSlug, setCopiedSlug] = useState('');

  const loadHiringData = async ({ silent = false, limit = appLimit } = {}) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch(`/api/admin/careers?limit=${encodeURIComponent(limit)}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setJobs(data.jobs || []);
        setApplications(data.applications || []);
        setFolders(data.folders || []);
        setHasMoreApps(Boolean(data.hasMore));
        setServerMetrics(data.metrics || null);
      }
    } catch (err) {
      console.error('Failed to load hiring data:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadHiringData();
  }, []);

  // Visibility-aware smart refresh for hiring/dropped leads
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadHiringData({ silent: true });
      }
    };
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadHiringData({ silent: true });
      }
    }, 30000);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [appLimit]);

  const filteredApps = useMemo(() => {
    return applications.filter((app) => {
      if (selectedFolder !== 'all' && app.positionSlug !== selectedFolder) return false;
      if (statusFilter !== 'all' && app.status !== statusFilter) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        (app.fullName || '').toLowerCase().includes(q) ||
        (app.email || '').toLowerCase().includes(q) ||
        (app.phone || '').toLowerCase().includes(q) ||
        (app.location || '').toLowerCase().includes(q) ||
        (app.positionTitle || '').toLowerCase().includes(q) ||
        (app.coverNote || '').toLowerCase().includes(q)
      );
    });
  }, [applications, selectedFolder, statusFilter, searchQuery]);

  const handleSaveJob = async (e) => {
    e.preventDefault();
    setJobSaving(true);
    setNotice(null);
    try {
      const action = jobForm.jobId ? 'update_job' : 'create_job';
      const res = await fetch('/api/admin/careers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...jobForm }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save job posting');

      setShowJobForm(false);
      setJobForm(EMPTY_JOB_FORM);
      setNotice({ type: 'success', text: jobForm.jobId ? 'Job posting updated.' : 'New job posting published to /careers and /hiring!' });
      await loadHiringData();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setJobSaving(false);
    }
  };

  const handleEditJob = (job) => {
    setJobForm({
      jobId: job._id,
      title: job.title || '',
      slug: job.slug || '',
      department: job.department || 'Operations',
      location: job.location || 'Gurugram / On-Site',
      employmentType: job.employmentType || 'Full-Time',
      experience: job.experience || '1–3 Years',
      salaryRange: job.salaryRange || '',
      openings: job.openings || 1,
      highlights: (job.highlights || []).join('\n'),
      description: job.description || '',
      isActive: job.isActive !== false,
    });
    setShowJobForm(true);
    setSubView('jobs');
  };

  const handleToggleJob = async (job) => {
    try {
      await fetch('/api/admin/careers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'toggle_job', jobId: job._id, isActive: !job.isActive }),
      });
      await loadHiringData();
    } catch (err) {
      console.error('Toggle job error:', err);
    }
  };

  const handleDeleteJob = async (job) => {
    if (!window.confirm(`Delete job posting "${job.title}"? Existing CVs in its folder will remain in the CV Pool.`)) return;
    try {
      await fetch('/api/admin/careers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete_job', jobId: job._id }),
      });
      await loadHiringData();
    } catch (err) {
      console.error('Delete job error:', err);
    }
  };

  const handleAppStatusChange = async (applicationId, newStatus) => {
    try {
      const res = await fetch('/api/admin/careers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update_application', applicationId, status: newStatus }),
      });
      if (res.ok) {
        setApplications((prev) =>
          prev.map((a) => (a.applicationId === applicationId ? { ...a, status: newStatus } : a))
        );
      }
    } catch (err) {
      console.error('Update app status error:', err);
    }
  };

  const handleHrNotesBlur = async (applicationId, hrNotes) => {
    try {
      await fetch('/api/admin/careers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update_application', applicationId, hrNotes }),
      });
    } catch (err) {
      console.error('Update HR notes error:', err);
    }
  };

  const handleDeleteApp = async (app) => {
    if (!window.confirm(`Permanently delete application and CV for "${app.fullName || app.email}"?`)) return;
    try {
      const res = await fetch('/api/admin/careers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete_application', applicationId: app.applicationId }),
      });
      if (res.ok) {
        await loadHiringData();
      }
    } catch (err) {
      console.error('Delete app error:', err);
    }
  };

  const handleCopyAdUrl = (slug) => {
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://www.reddingtonglobal.com';
    const url = `${base}/hiring?role=${slug}`;
    navigator.clipboard?.writeText(url);
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(''), 2000);
  };

  const handleExportCsv = () => {
    window.location.href = `/api/admin/careers?export=csv&folder=${encodeURIComponent(selectedFolder)}`;
  };

  const totalCvs = serverMetrics?.totalCvs ?? applications.filter((a) => Boolean(a.cvFileId)).length;
  const droppedCount = serverMetrics?.droppedCount ?? applications.filter((a) => a.status === 'draft_abandoned').length;
  const shortlistedCount =
    serverMetrics?.shortlistedCount ?? applications.filter((a) => a.status === 'shortlisted' || a.status === 'interview').length;

  return (
    <div>
      {notice && (
        <div
          style={{
            background: notice.type === 'success' ? '#ECFDF5' : '#FEF2F2',
            border: `1px solid ${notice.type === 'success' ? '#A7F3D0' : '#FECACA'}`,
            color: notice.type === 'success' ? '#065F46' : '#B91C1C',
            padding: '12px 16px',
            borderRadius: '10px',
            fontSize: '13px',
            fontWeight: 600,
            marginBottom: '18px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>✕</button>
        </div>
      )}

      {/* Top Hiring KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '16px', marginBottom: '22px' }}>
        <div style={kpiCard}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Active Job Postings</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: '#0F172A', marginTop: '6px' }}>{jobs.filter((j) => j.isActive).length}</div>
          <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>{jobs.length} total roles configured</div>
        </div>
        <div style={kpiCard}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#047857', textTransform: 'uppercase' }}>CV Pool Stored</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: '#059669', marginTop: '6px' }}>{totalCvs}</div>
          <div style={{ fontSize: '11px', color: '#059669', marginTop: '4px' }}>Across {folders.length} position folders</div>
        </div>
        <div style={{ ...kpiCard, background: '#EFF6FF', borderColor: '#BFDBFE' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#1D4ED8', textTransform: 'uppercase' }}>Shortlisted / Interview</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: '#1E40AF', marginTop: '6px' }}>{shortlistedCount}</div>
          <div style={{ fontSize: '11px', color: '#1D4ED8', marginTop: '4px' }}>Active pipeline candidates</div>
        </div>
        <div style={{ ...kpiCard, background: '#FFF7ED', borderColor: '#FED7AA' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#AE3D0B', textTransform: 'uppercase' }}>Dropped Before CV</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: '#C44D18', marginTop: '6px' }}>{droppedCount}</div>
          <div style={{ fontSize: '11px', color: '#AE3D0B', marginTop: '4px' }}>Partial Meta Ad leads captured</div>
        </div>
      </div>

      {/* Sub-navigation + Quick Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setSubView('pool')}
            style={{
              padding: '10px 18px',
              borderRadius: '10px',
              border: '1px solid #CBD5E1',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              background: subView === 'pool' ? '#17145C' : '#FFFFFF',
              color: subView === 'pool' ? '#A8D5BD' : '#334155',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
            }}
          >
            <SvgIcon name="folder-open" size={14} /> CV Pool by Position Folder ({applications.length})
          </button>
          <button
            type="button"
            onClick={() => setSubView('jobs')}
            style={{
              padding: '10px 18px',
              borderRadius: '10px',
              border: '1px solid #CBD5E1',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              background: subView === 'jobs' ? '#17145C' : '#FFFFFF',
              color: subView === 'jobs' ? '#A8D5BD' : '#334155',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
            }}
          >
            <SvgIcon name="megaphone" size={14} /> Manage Job Postings ({jobs.length})
          </button>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <a
            href="/hiring"
            target="_blank"
            rel="noreferrer"
            style={{
              padding: '9px 14px',
              borderRadius: '8px',
              border: '1px solid #CBD5E1',
              background: '#FFFFFF',
              color: '#0F172A',
              fontSize: '13px',
              fontWeight: 700,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <SvgIcon name="link" size={13} /> Open /hiring Landing Page
          </a>
          <button
            type="button"
            onClick={() => {
              setJobForm(EMPTY_JOB_FORM);
              setShowJobForm(true);
              setSubView('jobs');
            }}
            style={{
              padding: '9px 16px',
              borderRadius: '8px',
              border: 'none',
              background: 'linear-gradient(135deg, #C44D18 0%, #AE3D0B 100%)',
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            + Post New Job
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: '#64748B', background: '#FFFFFF', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
          Loading Hiring &amp; CV Pool data...
        </div>
      ) : subView === 'jobs' ? (
        /* ── MANAGE JOB POSTINGS VIEW ── */
        <div style={{ display: 'grid', gap: '20px' }}>
          {showJobForm && (
            <form
              onSubmit={handleSaveJob}
              style={{
                background: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderRadius: '14px',
                padding: '24px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.05)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#0F172A' }}>
                  {jobForm.jobId ? 'Edit Job Posting' : 'Create New Job Posting'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowJobForm(false)}
                  style={{ background: '#F1F5F9', border: 'none', borderRadius: '6px', padding: '6px 12px', fontWeight: 700, cursor: 'pointer' }}
                >
                  Cancel
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', marginBottom: '14px' }}>
                <div>
                  <label style={formLabel}>Job Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. International BPO Executive"
                    value={jobForm.title}
                    onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                    style={formInput}
                  />
                </div>
                <div>
                  <label style={formLabel}>Department</label>
                  <input
                    type="text"
                    placeholder="e.g. BPO Operations / Sales / HR"
                    value={jobForm.department}
                    onChange={(e) => setJobForm({ ...jobForm, department: e.target.value })}
                    style={formInput}
                  />
                </div>
                <div>
                  <label style={formLabel}>Location</label>
                  <input
                    type="text"
                    placeholder="Gurugram / On-Site"
                    value={jobForm.location}
                    onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                    style={formInput}
                  />
                </div>
                <div>
                  <label style={formLabel}>Experience Required</label>
                  <input
                    type="text"
                    placeholder="e.g. 1–3 Years"
                    value={jobForm.experience}
                    onChange={(e) => setJobForm({ ...jobForm, experience: e.target.value })}
                    style={formInput}
                  />
                </div>
                <div>
                  <label style={formLabel}>Salary / Package</label>
                  <input
                    type="text"
                    placeholder="e.g. ₹3.5–5.5 LPA + Incentives"
                    value={jobForm.salaryRange}
                    onChange={(e) => setJobForm({ ...jobForm, salaryRange: e.target.value })}
                    style={formInput}
                  />
                </div>
                <div>
                  <label style={formLabel}>Employment Type</label>
                  <select
                    value={jobForm.employmentType}
                    onChange={(e) => setJobForm({ ...jobForm, employmentType: e.target.value })}
                    style={formInput}
                  >
                    <option value="Full-Time">Full-Time</option>
                    <option value="Part-Time">Part-Time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
                <div>
                  <label style={formLabel}>Number of Openings</label>
                  <input
                    type="number"
                    min={1}
                    value={jobForm.openings}
                    onChange={(e) => setJobForm({ ...jobForm, openings: Number(e.target.value) || 1 })}
                    style={formInput}
                  />
                </div>
                {!jobForm.jobId && (
                  <div>
                    <label style={formLabel}>CV Folder Slug (Optional)</label>
                    <input
                      type="text"
                      placeholder="auto-generated from title"
                      value={jobForm.slug}
                      onChange={(e) => setJobForm({ ...jobForm, slug: e.target.value })}
                      style={formInput}
                    />
                  </div>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px', marginBottom: '16px' }}>
                <div>
                  <label style={formLabel}>Role Description</label>
                  <textarea
                    rows={3}
                    placeholder="Brief overview of responsibilities and shift timings..."
                    value={jobForm.description}
                    onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                    style={formInput}
                  />
                </div>
                <div>
                  <label style={formLabel}>Key Highlights (one per line or comma-separated)</label>
                  <textarea
                    rows={3}
                    placeholder={'Fixed salary + uncapped incentives\n5-day working week\nUS/UK client interaction'}
                    value={jobForm.highlights}
                    onChange={(e) => setJobForm({ ...jobForm, highlights: e.target.value })}
                    style={formInput}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={jobForm.isActive}
                    onChange={(e) => setJobForm({ ...jobForm, isActive: e.target.checked })}
                  />
                  Show this role live on /careers and /hiring
                </label>

                <button
                  type="submit"
                  disabled={jobSaving}
                  style={{
                    background: '#17145C',
                    color: '#A8D5BD',
                    padding: '10px 22px',
                    borderRadius: '8px',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '14px',
                    cursor: 'pointer',
                  }}
                >
                  {jobSaving ? 'Saving...' : jobForm.jobId ? 'Save Changes' : 'Publish Job Posting'}
                </button>
              </div>
            </form>
          )}

          {/* Posted Jobs List */}
          <div style={{ background: '#FFFFFF', borderRadius: '12px', border: '1px solid #E2E8F0', overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontSize: '11px', textTransform: 'uppercase' }}>
                    <th style={{ padding: '14px 18px' }}>Job Role &amp; Department</th>
                    <th style={{ padding: '14px 18px' }}>CV Pool Folder</th>
                    <th style={{ padding: '14px 18px' }}>Details</th>
                    <th style={{ padding: '14px 18px' }}>Status</th>
                    <th style={{ padding: '14px 18px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ padding: '36px', textAlign: 'center', color: '#94A3B8' }}>
                        No job postings created yet. Click &ldquo;+ Post New Job&rdquo; above to publish your first position.
                      </td>
                    </tr>
                  ) : (
                    jobs.map((job) => (
                      <tr key={job._id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                        <td style={{ padding: '14px 18px' }}>
                          <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '14px' }}>{job.title}</div>
                          <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                            {job.department} · {job.openings} Opening(s)
                          </div>
                        </td>
                        <td style={{ padding: '14px 18px' }}>
                          <code style={{ background: '#F1F5F9', padding: '4px 8px', borderRadius: '6px', fontSize: '12px', color: '#0F172A', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                            <SvgIcon name="folder" size={12} /> {job.cvFolder}/
                          </code>
                        </td>
                        <td style={{ padding: '14px 18px', fontSize: '12px', color: '#475569' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><SvgIcon name="map-pin" size={12} /> {job.location}</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '2px' }}><SvgIcon name="briefcase" size={12} /> {job.experience} · {job.salaryRange}</div>
                        </td>
                        <td style={{ padding: '14px 18px' }}>
                          <button
                            type="button"
                            onClick={() => handleToggleJob(job)}
                            style={{
                              padding: '4px 10px',
                              borderRadius: '999px',
                              border: 'none',
                              fontSize: '11px',
                              fontWeight: 700,
                              cursor: 'pointer',
                              background: job.isActive ? '#ECFDF5' : '#F1F5F9',
                              color: job.isActive ? '#047857' : '#64748B',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                            }}
                          >
                            <SvgIcon name={job.isActive ? 'dot' : 'pause'} size={10} /> {job.isActive ? 'Live on /careers & /hiring' : 'Paused (hidden)'}
                          </button>
                        </td>
                        <td style={{ padding: '14px 18px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'inline-flex', gap: '6px', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              onClick={() => handleCopyAdUrl(job.slug)}
                              style={{ ...btnSmall, display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                              title="Copy direct Meta Ads landing page URL for this role"
                            >
                              <SvgIcon name={copiedSlug === job.slug ? 'check' : 'target'} size={12} /> {copiedSlug === job.slug ? 'Copied URL' : 'Copy Ad Link'}
                            </button>
                            <button type="button" onClick={() => handleEditJob(job)} style={{ ...btnSmall, display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                              <SvgIcon name="edit-note" size={12} /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleJob(job)}
                              style={{ ...btnSmall, display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                              title={job.isActive ? 'Hide this role from /careers and /hiring; applications and CVs are kept' : 'Show this role again on /careers and /hiring'}
                            >
                              <SvgIcon name={job.isActive ? 'pause' : 'play'} size={12} /> {job.isActive ? 'Pause' : 'Resume'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteJob(job)}
                              style={{ ...btnSmall, background: '#FEF2F2', color: '#DC2626', borderColor: '#FECACA', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                            >
                              <SvgIcon name="trash" size={12} /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {hasMoreApps && (
              <div style={{ padding: '14px 18px', borderTop: '1px solid #E2E8F0', background: '#F8FAFC', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', fontSize: '12.5px', color: '#475569' }}>
                <span>
                  Showing latest <strong>{applications.length}</strong> of <strong>{serverMetrics?.totalApplications ?? applications.length}</strong> applications
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAppLimit('all');
                    loadHiringData({ silent: true, limit: 'all' });
                  }}
                  style={{
                    background: '#17145C',
                    color: '#A8D5BD',
                    border: 'none',
                    padding: '7px 14px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  Load All Applications
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ── CV POOL BY POSITION FOLDER VIEW ── */
        <div>
          {/* Position Folders Grid */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{ fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748B', marginBottom: '10px' }}>
              Position CV Folders (DB Bucket: cv/)
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setSelectedFolder('all')}
                style={{
                  textAlign: 'left',
                  padding: '14px 16px',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  border: selectedFolder === 'all' ? '2px solid #5D9678' : '1px solid #E2E8F0',
                  background: selectedFolder === 'all' ? '#EDF5F0' : '#FFFFFF',
                }}
              >
                <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <SvgIcon name="folder" size={14} /> All Position Folders
                </div>
                <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '4px' }}>
                  <code>cv/*</code>
                </div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#059669', marginTop: '8px' }}>
                  {totalCvs} CVs · {applications.length} Total Leads
                </div>
              </button>

              {folders.map((folder) => {
                const active = selectedFolder === folder.positionSlug;
                return (
                  <button
                    key={folder.positionSlug}
                    type="button"
                    onClick={() => setSelectedFolder(folder.positionSlug)}
                    style={{
                      textAlign: 'left',
                      padding: '14px 16px',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      border: active ? '2px solid #5D9678' : '1px solid #E2E8F0',
                      background: active ? '#EDF5F0' : '#FFFFFF',
                    }}
                  >
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <SvgIcon name="folder" size={13} /> <span>{folder.positionTitle}</span>
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      <code>{folder.cvFolder}/</code>
                    </div>
                    <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#059669', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span>{folder.withCv} CVs</span>
                      {folder.shortlisted > 0 ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>· {folder.shortlisted} <SvgIcon name="star" size={11} /></span> : ''}
                      {folder.dropped > 0 ? ` · ${folder.dropped} dropped` : ''}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filters & Export Toolbar */}
          <div style={{ background: '#FFFFFF', padding: '14px 18px', borderRadius: '12px', border: '1px solid #E2E8F0', marginBottom: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {[
                { key: 'all', label: 'All', icon: null },
                { key: 'submitted', label: 'New', icon: 'file-text' },
                { key: 'shortlisted', label: 'Shortlisted', icon: 'star' },
                { key: 'interview', label: 'Interview', icon: 'mic' },
                { key: 'hired', label: 'Hired', icon: 'award' },
                { key: 'draft_abandoned', label: 'Dropped Leads', icon: 'edit-note' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  style={{
                    padding: '7px 14px',
                    borderRadius: '999px',
                    border: 'none',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: statusFilter === tab.key ? '#0F172A' : '#F1F5F9',
                    color: statusFilter === tab.key ? '#FFFFFF' : '#475569',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                  }}
                >
                  {tab.icon ? <SvgIcon name={tab.icon} size={12} /> : null} {tab.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', flex: '1', justifyContent: 'flex-end' }}>
              <input
                type="text"
                placeholder="Search candidate, phone, skill..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', minWidth: '220px' }}
              />
              <button
                type="button"
                onClick={handleExportCsv}
                style={{
                  background: '#16A34A',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '9px 14px',
                  borderRadius: '8px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <SvgIcon name="download" size={13} /> Export Pool CSV
              </button>
            </div>
          </div>

          {/* Applicants Table */}
          <div style={{ background: '#FFFFFF', borderRadius: '12px', border: '1px solid #E2E8F0', overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontSize: '11px', textTransform: 'uppercase' }}>
                    <th style={{ padding: '14px 16px' }}>Candidate &amp; Profile</th>
                    <th style={{ padding: '14px 16px' }}>Contact</th>
                    <th style={{ padding: '14px 16px' }}>Position Folder</th>
                    <th style={{ padding: '14px 16px' }}>Uploaded CV</th>
                    <th style={{ padding: '14px 16px' }}>Pipeline Status</th>
                    <th style={{ padding: '14px 16px' }}>HR Notes</th>
                    <th style={{ padding: '14px 16px', textAlign: 'right' }}>Delete</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApps.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ padding: '40px', textAlign: 'center', color: '#94A3B8' }}>
                        No candidates match the selected position folder or filter.
                      </td>
                    </tr>
                  ) : (
                    filteredApps.map((app) => {
                      const statusMeta = APP_STATUS_META[app.status] || APP_STATUS_META.submitted;
                      return (
                        <tr key={app.applicationId} style={{ borderBottom: '1px solid #F1F5F9' }}>
                          <td style={{ padding: '14px 16px', verticalAlign: 'top' }}>
                            <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '14px' }}>
                              {app.fullName || 'Prospect'}
                            </div>
                            <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                              {app.location ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}><SvgIcon name="map-pin" size={11} /> {app.location}</span> : ''}
                              {app.experienceYears ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}><SvgIcon name="briefcase" size={11} /> {app.experienceYears}</span> : ''}
                            </div>
                            {(app.noticePeriod || app.currentCtc || app.expectedCtc) && (
                              <div style={{ fontSize: '11px', color: '#64748B', marginTop: '3px', display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
                                {app.noticePeriod ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}><SvgIcon name="clock" size={11} /> {app.noticePeriod}</span> : ''}
                                {app.currentCtc ? ` · Curr: ${app.currentCtc}` : ''}
                                {app.expectedCtc ? ` · Exp: ${app.expectedCtc}` : ''}
                              </div>
                            )}
                            {app.coverNote && (
                              <div style={{ fontSize: '11px', color: '#334155', marginTop: '4px', maxWidth: '240px', display: 'flex', alignItems: 'flex-start', gap: '4px' }}>
                                <SvgIcon name="message-circle" size={11} style={{ marginTop: '2px' }} /> <span>{app.coverNote}</span>
                              </div>
                            )}
                            <div style={{ marginTop: '6px', display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                              {app.attribution?.source && app.attribution.source !== 'direct' ? (
                                <span style={{ fontSize: '10px', padding: '2px 7px', borderRadius: '4px', background: '#EFF6FF', color: '#1D4ED8', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                  <SvgIcon name="target" size={10} /> {app.attribution.source.toUpperCase()}
                                  {app.attribution.campaign && app.attribution.campaign !== 'none' ? ` · ${app.attribution.campaign}` : ''}
                                </span>
                              ) : (
                                <span style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '4px', background: '#F8FAFC', color: '#94A3B8' }}>
                                  Direct
                                </span>
                              )}
                              {app.linkedinUrl && (
                                <a
                                  href={app.linkedinUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '4px', background: '#F0F9FF', color: '#0369A1', fontWeight: 700, textDecoration: 'none' }}
                                >
                                  LinkedIn ↗
                                </a>
                              )}
                            </div>
                          </td>

                          <td style={{ padding: '14px 16px', verticalAlign: 'top' }}>
                            <div style={{ fontWeight: 500, color: '#0F172A' }}>{app.email || '—'}</div>
                            <div style={{ color: '#64748B', marginTop: '2px' }}>{app.phone || '—'}</div>
                            {app.phone && (
                              <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                                <a href={`tel:${app.phone.replace(/\s+/g, '')}`} style={{ fontSize: '11px', padding: '2px 7px', background: '#EFF6FF', color: '#1D4ED8', borderRadius: '4px', textDecoration: 'none', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                  <SvgIcon name="phone" size={11} /> Call
                                </a>
                                <a href={`https://wa.me/${app.phone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" style={{ fontSize: '11px', padding: '2px 7px', background: '#ECFDF5', color: '#047857', borderRadius: '4px', textDecoration: 'none', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                  <SvgIcon name="message-circle" size={11} /> WA
                                </a>
                              </div>
                            )}
                          </td>

                          <td style={{ padding: '14px 16px', verticalAlign: 'top' }}>
                            <div style={{ fontWeight: 700, color: '#0F172A' }}>{app.positionTitle}</div>
                            <code style={{ display: 'inline-block', marginTop: '4px', fontSize: '11px', background: '#F1F5F9', padding: '2px 6px', borderRadius: '4px', color: '#475569' }}>
                              {app.cvFolder}/
                            </code>
                            <div style={{ fontSize: '10.5px', color: '#94A3B8', marginTop: '4px' }}>
                              {app.submittedAtIST || app.createdAtIST || ''}
                            </div>
                          </td>

                          <td style={{ padding: '14px 16px', verticalAlign: 'top' }}>
                            {app.cvFileId ? (
                              <div>
                                <div style={{ fontSize: '12px', fontWeight: 600, color: '#0F172A', maxWidth: '170px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '5px' }} title={app.cvFileName}>
                                  <SvgIcon name="file-text" size={12} /> <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{app.cvFileName}</span>
                                </div>
                                <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                                  {app.cvSizeBytes ? `${(app.cvSizeBytes / 1024).toFixed(1)} KB` : ''}
                                </div>
                                <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                                  <a
                                    href={`/api/admin/careers/cv/${app.applicationId}?preview=1`}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{ ...btnSmall, display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                                  >
                                    <SvgIcon name="eye" size={11} /> View
                                  </a>
                                  <a
                                    href={`/api/admin/careers/cv/${app.applicationId}`}
                                    style={{ ...btnSmall, background: '#ECFDF5', color: '#047857', borderColor: '#A7F3D0', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                                  >
                                    <SvgIcon name="download" size={11} /> CV
                                  </a>
                                </div>
                              </div>
                            ) : (
                              <span style={{ fontSize: '11px', color: '#AE3D0B', background: '#FFF7ED', padding: '4px 8px', borderRadius: '6px', fontWeight: 600 }}>
                                Dropped before CV
                              </span>
                            )}
                          </td>

                          <td style={{ padding: '14px 16px', verticalAlign: 'top' }}>
                            <select
                              value={app.status || 'submitted'}
                              onChange={(e) => handleAppStatusChange(app.applicationId, e.target.value)}
                              style={{
                                padding: '6px 10px',
                                borderRadius: '6px',
                                border: '1px solid #CBD5E1',
                                fontSize: '12px',
                                fontWeight: 700,
                                background: statusMeta.bg,
                                color: statusMeta.color,
                                cursor: 'pointer',
                              }}
                            >
                              {Object.entries(APP_STATUS_META).map(([key, m]) => (
                                <option key={key} value={key}>
                                  {m.label}
                                </option>
                              ))}
                            </select>
                          </td>

                          <td style={{ padding: '14px 16px', verticalAlign: 'top', minWidth: '180px' }}>
                            <input
                              type="text"
                              defaultValue={app.hrNotes || ''}
                              placeholder="Add HR feedback..."
                              onBlur={(e) => handleHrNotesBlur(app.applicationId, e.target.value)}
                              style={{
                                width: '100%',
                                padding: '6px 10px',
                                borderRadius: '6px',
                                border: '1px solid #E2E8F0',
                                fontSize: '12px',
                                boxSizing: 'border-box',
                              }}
                            />
                          </td>

                          <td style={{ padding: '14px 16px', verticalAlign: 'top', textAlign: 'right' }}>
                            <button
                              type="button"
                              aria-label="Delete application"
                              onClick={() => handleDeleteApp(app)}
                              style={{ ...btnSmall, background: '#FEF2F2', color: '#DC2626', borderColor: '#FECACA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                            >
                              <SvgIcon name="trash" size={13} />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            {hasMoreApps && (
              <div style={{ padding: '14px 18px', borderTop: '1px solid #E2E8F0', background: '#F8FAFC', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', fontSize: '12.5px', color: '#475569' }}>
                <span>
                  Showing latest <strong>{applications.length}</strong> of <strong>{serverMetrics?.totalApplications ?? applications.length}</strong> applications
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAppLimit('all');
                    loadHiringData({ silent: true, limit: 'all' });
                  }}
                  style={{
                    background: '#17145C',
                    color: '#A8D5BD',
                    border: 'none',
                    padding: '7px 14px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  Load All Applications
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const kpiCard = {
  background: '#FFFFFF',
  padding: '18px',
  borderRadius: '12px',
  border: '1px solid #E2E8F0',
  boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
};

const formLabel = {
  display: 'block',
  fontSize: '11px',
  fontWeight: 700,
  textTransform: 'uppercase',
  color: '#475569',
  marginBottom: '5px',
};

const formInput = {
  width: '100%',
  padding: '9px 11px',
  borderRadius: '8px',
  border: '1px solid #CBD5E1',
  fontSize: '13px',
  boxSizing: 'border-box',
};

const btnSmall = {
  display: 'inline-block',
  padding: '5px 10px',
  background: '#F8FAFC',
  color: '#0F172A',
  border: '1px solid #CBD5E1',
  borderRadius: '6px',
  fontSize: '11.5px',
  fontWeight: 700,
  textDecoration: 'none',
  cursor: 'pointer',
};
