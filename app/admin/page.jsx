'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  PAYMENT_STATUS,
  CALL_STATUS,
  paymentStatusInfo,
  callStatusInfo,
  isCallbackRequest,
  isHomepageCallback,
  isServiceCallback,
  isContactCallback,
  isAbandonedDraft,
  needsCallAction,
  leadStatusKey,
} from '../../lib/lead-status';
import AdminHiringTab from './AdminHiringTab';
import AdminLandingLeadsTab, { isLandingPageLead } from './AdminLandingLeadsTab';
import SvgIcon from '../../components/SvgIcon';

const LEAD_ICON_MAP = {
  paid: 'check-circle',
  failed: 'x-circle',
  created: 'clock',
  abandoned: 'edit-note',
  callback_requested: 'phone',
  pending: 'phone',
  called_converted: 'check-circle',
  called_followup: 'repeat',
  called_no_answer: 'phone-off',
  called_not_interested: 'thumbs-down',
  spam: 'ban',
  unknown: 'lock',
};

const MESSAGE_PREVIEW_LIMIT = 120;

function ExpandableLeadMessage({ message }) {
  const [expanded, setExpanded] = useState(false);
  const text = typeof message === 'string' ? message.trim() : '';
  if (!text) return null;

  const isLong = text.length > MESSAGE_PREVIEW_LIMIT;
  const shown =
    isLong && !expanded
      ? `${text.slice(0, MESSAGE_PREVIEW_LIMIT).trimEnd()}…`
      : text;

  return (
    <div
      style={{
        marginTop: '6px',
        padding: '7px 9px',
        borderRadius: '6px',
        background: '#F8FAFC',
        border: '1px solid #E2E8F0',
        maxWidth: '290px',
      }}
    >
      <div
        style={{
          fontSize: '10px',
          fontWeight: '700',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          color: '#64748B',
          marginBottom: '2px',
        }}
      >
        Requirement / Message
      </div>
      <div
        style={{
          fontSize: '12px',
          lineHeight: '1.45',
          color: '#334155',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
      >
        {shown}
      </div>
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          style={{
            marginTop: '4px',
            padding: 0,
            border: 'none',
            background: 'transparent',
            color: '#1D4ED8',
            fontSize: '11px',
            fontWeight: '700',
            cursor: 'pointer',
          }}
        >
          {expanded ? 'See less' : 'See more'}
        </button>
      )}
    </div>
  );
}

export default function AdminPage() {
  const [workspace, setWorkspace] = useState('crm'); // 'crm' | 'landing_pages' | 'hiring'
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [orders, setOrders] = useState([]);
  const [metrics, setMetrics] = useState({
    totalBookings: 0,
    totalPaid: 0,
    totalCallbacks: 0,
    totalRevenue: 0,
    pendingCalls: 0,
    completedCalls: 0,
    totalFailed: 0,
    totalAbandoned: 0,
  });

  // Login form state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginSubmitting, setLoginSubmitting] = useState(false);

  // Filter & Search state
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'needs_call' | 'callbacks' | 'abandoned'
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [orderLimit, setOrderLimit] = useState('100');
  const [hasMoreOrders, setHasMoreOrders] = useState(false);

  // Daily leads report trigger state
  const [reportSending, setReportSending] = useState(false);
  const [reportNotice, setReportNotice] = useState(null);

  const handleSendReport = async () => {
    setReportSending(true);
    setReportNotice(null);
    try {
      const res = await fetch('/api/cron/daily-leads', { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.success) {
        setReportNotice({
          type: 'success',
          message: `Report sent to ${data.recipients?.join(', ')} (${data.leadCount} leads in CSV)`,
        });
      } else {
        setReportNotice({
          type: 'error',
          message: data.error || 'Failed to send report',
        });
      }
    } catch (err) {
      setReportNotice({ type: 'error', message: 'Network error sending report' });
    } finally {
      setReportSending(false);
    }
  };

  const handleDownloadCsv = () => {
    window.open('/api/cron/daily-leads?download=csv', '_blank');
  };

  const handleDownloadAllXlsx = () => {
    window.location.href = '/api/admin?export=xlsx';
  };

  // Fetch admin data
  const fetchAdminData = async ({ limit = orderLimit } = {}) => {
    try {
      const res = await fetch(`/api/admin?limit=${encodeURIComponent(limit)}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated) {
          setAuthenticated(true);
          setOrders(data.orders || []);
          setMetrics(data.metrics || {});
          setHasMoreOrders(Boolean(data.hasMore));
        } else {
          setAuthenticated(false);
        }
      } else {
        setAuthenticated(false);
      }
    } catch (err) {
      console.error('Failed to load admin data:', err);
      setAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  // Visibility-aware smart refresh: updates only when tab is active
  useEffect(() => {
    if (!authenticated || (workspace !== 'crm' && workspace !== 'landing_pages')) return undefined;
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchAdminData();
      }
    };
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchAdminData();
      }
    }, 30000);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [authenticated, workspace, orderLimit]);

  // Handle Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginSubmitting(true);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', username, password }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAuthenticated(true);
        fetchAdminData();
      } else {
        setLoginError(data.error || 'Invalid credentials');
      }
    } catch {
      setLoginError('Failed to connect to server');
    } finally {
      setLoginSubmitting(false);
    }
  };

  // Handle Logout
  const handleLogout = async () => {
    try {
      await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'logout' }),
      });
      setAuthenticated(false);
      setOrders([]);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  // Handle Call Status update
  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingOrderId(orderId);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update_call', orderId, callStatus: newStatus }),
      });
      if (res.ok) {
        setOrders((prev) =>
          prev.map((ord) => (ord.orderId === orderId ? { ...ord, callStatus: newStatus } : ord))
        );
        fetchAdminData();
      }
    } catch (err) {
      console.error('Status update error:', err);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Handle Call Notes update
  const handleNotesBlur = async (orderId, notesText) => {
    try {
      await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update_call', orderId, callNotes: notesText }),
      });
    } catch (err) {
      console.error('Notes update error:', err);
    }
  };

  // Handle Delete Order
  const handleDeleteOrder = async (orderId, customerName) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete booking data and invoice for "${customerName || orderId}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete_order', orderId }),
      });
      if (res.ok) {
        setOrders((prev) => prev.filter((ord) => ord.orderId !== orderId));
        fetchAdminData();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to delete order');
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('Error connecting to server to delete order');
    }
  };

  // Filter orders
  const filteredOrders = orders.filter((order) => {
    // Tab filter
    if (activeTab === 'needs_call') {
      if (!needsCallAction(order)) return false;
    } else if (activeTab === 'callbacks') {
      if (!isCallbackRequest(order)) return false;
    } else if (activeTab === 'abandoned') {
      if (!isAbandonedDraft(order)) return false;
    }

    // Search query
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const nameMatch = (order.customerName || '').toLowerCase().includes(q);
    const emailMatch = (order.customerEmail || '').toLowerCase().includes(q);
    const phoneMatch = (order.customerPhone || '').toLowerCase().includes(q);
    const companyMatch = (order.customerCompany || '').toLowerCase().includes(q);
    const serviceMatch = (order.service || '').toLowerCase().includes(q);
    const orderMatch = (order.orderId || '').toLowerCase().includes(q);
    const reasonMatch = (order.failureReason || '').toLowerCase().includes(q);
    const messageMatch = (order.notes?.message || order.notes?.requirement || '').toLowerCase().includes(q);
    return nameMatch || emailMatch || phoneMatch || companyMatch || serviceMatch || orderMatch || reasonMatch || messageMatch;
  });

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0F172A', color: '#F8FAFC', fontFamily: 'sans-serif' }}>
        <div>Loading Admin Portal...</div>
      </div>
    );
  }

  // ──────────────────────────────────────────
  // 1. LOGIN SCREEN
  // ──────────────────────────────────────────
  if (!authenticated) {
    return (
      <div style={{ minHeight: '100vh', background: 'radial-gradient(circle at 50% 20%, #1E293B 0%, #0F172A 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
        <div style={{ width: '100%', maxWidth: '420px', background: '#FFFFFF', borderRadius: '16px', padding: '36px', boxShadow: '0 20px 40px rgba(0,0,0,0.3)', border: '1px solid #E2E8F0' }}>
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <img
              src="/assets/img/trial-logo-opt.png"
              alt="Reddington Global"
              style={{ maxHeight: '48px', margin: '0 auto 14px', display: 'block' }}
            />
            <h1 style={{ fontSize: '20px', fontWeight: '800', color: '#17145C', margin: '0 0 4px' }}>
              Admin Portal
            </h1>
            <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
              Consultation Leads &amp; Callback Management
            </p>
          </div>

          {loginError && (
            <div style={{ background: '#FEF2F2', border: '1px solid #FCA5A5', color: '#B91C1C', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <SvgIcon name="alert-triangle" size={16} /> <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#334155', marginBottom: '6px' }}>
                Admin Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                required
                style={{ width: '100%', padding: '12px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '14px', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#334155', marginBottom: '6px' }}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                style={{ width: '100%', padding: '12px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '14px', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>

            <button
              type="submit"
              disabled={loginSubmitting}
              style={{
                width: '100%',
                background: 'linear-gradient(135deg, #17145C 0%, #26533D 100%)',
                color: '#FFFFFF',
                padding: '13px',
                borderRadius: '8px',
                border: 'none',
                fontWeight: '700',
                fontSize: '14px',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(23, 20, 92, 0.24)',
              }}
            >
              {loginSubmitting ? 'Verifying...' : 'Sign In to Dashboard →'}
            </button>
          </form>

          <div style={{ marginTop: '24px', textAlign: 'center' }}>
            <Link href="/" style={{ fontSize: '13px', color: '#64748B', textDecoration: 'none' }}>
              &larr; Return to Homepage
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ──────────────────────────────────────────
  // 2. DASHBOARD SCREEN
  // ──────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', background: '#F8FAFC', color: '#0F172A', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', paddingBottom: '60px' }}>
      {/* Top Navbar */}
      <header style={{ background: '#FFFFFF', borderBottom: '1px solid #E2E8F0', padding: '16px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <img
            src="/assets/img/trial-logo-opt.png"
            alt="Reddington Global"
            style={{ maxHeight: '36px', width: 'auto' }}
          />
          <div>
            <div style={{ fontSize: '16px', fontWeight: '800', color: '#17145C' }}>
              Reddington Global <span style={{ color: '#26533D' }}>Lead &amp; Callback CRM</span>
            </div>
            <div style={{ fontSize: '11px', color: '#64748B' }}>Client Consultation Call Management</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={handleDownloadAllXlsx}
            title="Download every lead ever recorded as an Excel (.xlsx) file"
            style={{
              background: '#16A34A',
              border: '1px solid #15803D',
              padding: '8px 14px',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: '700',
              cursor: 'pointer',
              color: '#FFFFFF',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <SvgIcon name="download" size={14} /> Download All Leads (Excel)
          </button>
          <button
            onClick={handleDownloadCsv}
            title="Download last 24h leads in CSV for Excel"
            style={{
              background: '#FFFFFF',
              border: '1px solid #CBD5E1',
              padding: '8px 14px',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer',
              color: '#0F172A',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <SvgIcon name="download" size={14} /> Export 24h CSV
          </button>
          <button
            onClick={handleSendReport}
            disabled={reportSending}
            title="Dispatch 24h leads CSV email to Jyotsana, Vishal & Sales"
            style={{
              background: '#17145C',
              border: '1px solid #17145C',
              padding: '8px 14px',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: '700',
              cursor: 'pointer',
              color: '#A8D5BD',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <SvgIcon name={reportSending ? 'clock' : 'mail'} size={14} /> {reportSending ? 'Sending...' : 'Send 24h Report'}
          </button>
          <button
            onClick={fetchAdminData}
            style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '8px 14px', borderRadius: '6px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', color: '#334155', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <SvgIcon name="refresh" size={14} /> Refresh
          </button>
          <button
            onClick={handleLogout}
            style={{ background: '#FEE2E2', border: '1px solid #FECACA', padding: '8px 14px', borderRadius: '6px', fontSize: '13px', fontWeight: '700', color: '#DC2626', cursor: 'pointer' }}
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main style={{ maxWidth: '1320px', margin: '28px auto', padding: '0 20px' }}>
        {/* Top Workspace Switcher */}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '22px', paddingBottom: '16px', borderBottom: '1px solid #E2E8F0' }}>
          <button
            type="button"
            onClick={() => setWorkspace('crm')}
            style={{
              padding: '11px 20px',
              borderRadius: '10px',
              border: workspace === 'crm' ? '2px solid #5D9678' : '1px solid #CBD5E1',
              background: workspace === 'crm' ? '#17145C' : '#FFFFFF',
              color: workspace === 'crm' ? '#A8D5BD' : '#334155',
              fontSize: '14px',
              fontWeight: '800',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <SvgIcon name="briefcase" size={15} /> Client Leads &amp; Callbacks
          </button>
          <button
            type="button"
            onClick={() => setWorkspace('landing_pages')}
            style={{
              padding: '11px 20px',
              borderRadius: '10px',
              border: workspace === 'landing_pages' ? '2px solid #5D9678' : '1px solid #CBD5E1',
              background: workspace === 'landing_pages' ? '#17145C' : '#FFFFFF',
              color: workspace === 'landing_pages' ? '#A8D5BD' : '#334155',
              fontSize: '14px',
              fontWeight: '800',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <SvgIcon name="megaphone" size={15} /> Landing Pages Leads ({orders.filter(isLandingPageLead).length})
          </button>
          <button
            type="button"
            onClick={() => setWorkspace('hiring')}
            style={{
              padding: '11px 20px',
              borderRadius: '10px',
              border: workspace === 'hiring' ? '2px solid #5D9678' : '1px solid #CBD5E1',
              background: workspace === 'hiring' ? '#17145C' : '#FFFFFF',
              color: workspace === 'hiring' ? '#A8D5BD' : '#334155',
              fontSize: '14px',
              fontWeight: '800',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <SvgIcon name="users" size={15} /> Hiring, Job Postings &amp; CV Pool
          </button>
        </div>

        {workspace === 'hiring' ? (
          <AdminHiringTab />
        ) : workspace === 'landing_pages' ? (
          <AdminLandingLeadsTab
            orders={orders}
            updatingOrderId={updatingOrderId}
            onStatusChange={handleStatusChange}
            onNotesBlur={handleNotesBlur}
            onDeleteOrder={handleDeleteOrder}
          />
        ) : (
          <>
        {reportNotice && (
          <div
            style={{
              background: reportNotice.type === 'success' ? '#ECFDF5' : '#FEF2F2',
              border: `1px solid ${reportNotice.type === 'success' ? '#A7F3D0' : '#FECACA'}`,
              color: reportNotice.type === 'success' ? '#065F46' : '#991B1B',
              padding: '12px 18px',
              borderRadius: '10px',
              fontSize: '13px',
              fontWeight: '600',
              marginBottom: '20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <SvgIcon name={reportNotice.type === 'success' ? 'check-circle' : 'alert-triangle'} size={15} />
              <span>{reportNotice.message}</span>
            </div>
            <button
              onClick={() => setReportNotice(null)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', color: 'inherit' }}
            >
              ✕
            </button>
          </div>
        )}
        {/* KPI Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '28px' }}>
          <div style={{ background: '#FFFFFF', padding: '18px', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
            <div style={{ fontSize: '11px', color: '#64748B', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Total Records</div>
            <div style={{ fontSize: '26px', fontWeight: '800', color: '#17145C', marginTop: '6px' }}>{metrics.totalBookings || orders.length}</div>
            <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>All enquiries &amp; form drafts</div>
          </div>

          <div style={{ background: '#EDF5F0', padding: '18px', borderRadius: '12px', border: '1px solid #A8D5BD', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
            <div style={{ fontSize: '11px', color: '#26533D', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: '5px' }}><SvgIcon name="check-circle" size={12} /> Callback Requests</div>
            <div style={{ fontSize: '26px', fontWeight: '800', color: '#26533D', marginTop: '6px' }}>{metrics.totalCallbacks ?? orders.filter(isCallbackRequest).length}</div>
            <div style={{ fontSize: '11px', color: '#26533D', marginTop: '4px' }}>Submitted enquiry forms</div>
          </div>

          <div style={{ background: '#FFF7ED', padding: '18px', borderRadius: '12px', border: '1px solid #FED7AA', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
            <div style={{ fontSize: '11px', color: '#AE3D0B', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: '5px' }}><SvgIcon name="phone" size={12} /> Needs Call (Action)</div>
            <div style={{ fontSize: '26px', fontWeight: '800', color: '#C44D18', marginTop: '6px' }}>{metrics.pendingCalls ?? orders.filter(needsCallAction).length}</div>
            <div style={{ fontSize: '11px', color: '#AE3D0B', marginTop: '4px' }}>Submitted enquiries awaiting briefing</div>
          </div>

          <div style={{ background: '#EEF2FF', padding: '18px', borderRadius: '12px', border: '1px solid #C7D2FE', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
            <div style={{ fontSize: '11px', color: '#17145C', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: '5px' }}><SvgIcon name="edit-note" size={12} /> Left in Form</div>
            <div style={{ fontSize: '26px', fontWeight: '800', color: '#17145C', marginTop: '6px' }}>{metrics.totalAbandoned ?? orders.filter(isAbandonedDraft).length}</div>
            <div style={{ fontSize: '11px', color: '#3A3872', marginTop: '4px' }}>Typed contact details without submitting</div>
          </div>
        </div>

        {/* Status Guide: what every payment & call status means */}
        <details
          style={{ background: '#FFFFFF', borderRadius: '12px', border: '1px solid #E2E8F0', marginBottom: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}
        >
          <summary style={{ padding: '14px 20px', cursor: 'pointer', fontSize: '14px', fontWeight: '700', color: '#0F172A' }}>
            <SvgIcon name="info" size={15} style={{ marginRight: '6px', color: '#2563EB' }} />What do these statuses mean?{' '}
            <span style={{ fontWeight: '500', color: '#64748B', fontSize: '12px' }}>
              (click to open the guide)
            </span>
          </summary>
          <div style={{ padding: '4px 20px 20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '20px' }}>
            <div>
              <div style={{ fontSize: '11px', fontWeight: '800', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '8px' }}>
                Lead &amp; Payment Status
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <tbody>
                  {Object.entries(PAYMENT_STATUS).map(([key, s]) => (
                    <tr key={key} style={{ borderTop: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '8px 10px 8px 0', verticalAlign: 'top', whiteSpace: 'nowrap', fontWeight: '700', color: '#0F172A' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                          <SvgIcon name={LEAD_ICON_MAP[key] || 'info'} size={13} /> {s.label}
                        </span>
                      </td>
                      <td style={{ padding: '8px 0', verticalAlign: 'top', color: '#475569', lineHeight: '1.45' }}>
                        {s.meaning}
                        <div style={{ color: '#047857', fontWeight: '600', marginTop: '2px' }}>→ {s.action}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div>
              <div style={{ fontSize: '11px', fontWeight: '800', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '8px' }}>
                Call Status: your team&apos;s follow-up (set from the dropdown)
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <tbody>
                  {Object.entries(CALL_STATUS).map(([key, s]) => (
                    <tr key={key} style={{ borderTop: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '8px 10px 8px 0', verticalAlign: 'top', whiteSpace: 'nowrap', fontWeight: '700', color: '#0F172A' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                          <SvgIcon name={LEAD_ICON_MAP[key] || 'phone'} size={13} /> {s.label}
                        </span>
                      </td>
                      <td style={{ padding: '8px 0', verticalAlign: 'top', color: '#475569', lineHeight: '1.45' }}>{s.meaning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ marginTop: '12px', padding: '10px 12px', borderRadius: '8px', background: '#EDF5F0', border: '1px solid #A8D5BD', fontSize: '12px', color: '#26533D', lineHeight: '1.5' }}>
                <strong>Priority order:</strong> Callback Requested / Needs Call → Left in Form → Historical Records.
                The &quot;Needs Call&quot; tab shows all submitted enquiries and pending callbacks still waiting for their first call.
              </div>
            </div>
          </div>
        </details>

        {/* Filters & Search Toolbar */}
        <div style={{ background: '#FFFFFF', padding: '16px 20px', borderRadius: '12px', border: '1px solid #E2E8F0', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
          {/* Tabs */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setActiveTab('all')}
              style={{
                padding: '8px 16px',
                borderRadius: '999px',
                fontSize: '13px',
                fontWeight: '700',
                border: 'none',
                cursor: 'pointer',
                background: activeTab === 'all' ? '#17145C' : '#F1F5F9',
                color: activeTab === 'all' ? '#FFFFFF' : '#475569',
              }}
            >
              All Records ({metrics.totalBookings ?? orders.length})
            </button>
            <button
              onClick={() => setActiveTab('needs_call')}
              style={{
                padding: '8px 16px',
                borderRadius: '999px',
                fontSize: '13px',
                fontWeight: '700',
                border: 'none',
                cursor: 'pointer',
                background: activeTab === 'needs_call' ? '#C44D18' : '#FFF7ED',
                color: activeTab === 'needs_call' ? '#FFFFFF' : '#AE3D0B',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <SvgIcon name="phone" size={13} /> Needs Call ({metrics.pendingCalls ?? orders.filter(needsCallAction).length})
            </button>
            <button
              onClick={() => setActiveTab('callbacks')}
              style={{
                padding: '8px 16px',
                borderRadius: '999px',
                fontSize: '13px',
                fontWeight: '700',
                border: 'none',
                cursor: 'pointer',
                background: activeTab === 'callbacks' ? '#26533D' : '#EDF5F0',
                color: activeTab === 'callbacks' ? '#FFFFFF' : '#26533D',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <SvgIcon name="check-circle" size={13} /> Callback Requested ({metrics.totalCallbacks ?? orders.filter(isCallbackRequest).length})
            </button>
            <button
              onClick={() => setActiveTab('abandoned')}
              style={{
                padding: '8px 16px',
                borderRadius: '999px',
                fontSize: '13px',
                fontWeight: '700',
                border: 'none',
                cursor: 'pointer',
                background: activeTab === 'abandoned' ? '#17145C' : '#EEF2FF',
                color: activeTab === 'abandoned' ? '#FFFFFF' : '#17145C',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <SvgIcon name="edit-note" size={13} /> Left in Form ({metrics.totalAbandoned ?? orders.filter(isAbandonedDraft).length})
            </button>
          </div>

          {/* Search Box */}
          <div style={{ minWidth: '280px', flex: '1', maxWidth: '400px' }}>
            <input
              type="text"
              placeholder="Search by name, email, phone, company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                fontSize: '13px',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>
        </div>

        {/* Orders Table */}
        <div style={{ background: '#FFFFFF', borderRadius: '12px', border: '1px solid #E2E8F0', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.03)' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  <th style={{ padding: '14px 18px' }}>Customer &amp; Company</th>
                  <th style={{ padding: '14px 18px' }}>Contact</th>
                  <th style={{ padding: '14px 18px' }}>Lead Stage</th>
                  <th style={{ padding: '14px 18px' }}>Call Status (Update)</th>
                  <th style={{ padding: '14px 18px' }}>Notes</th>
                  <th style={{ padding: '14px 18px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: '40px', textAlign: 'center', color: '#94A3B8' }}>
                      No client bookings match this filter or search.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => {
                    const isPaid = order.status === 'paid';
                    const needsCall = needsCallAction(order);

                    return (
                      <tr
                        key={order.orderId}
                        style={{
                          borderBottom: '1px solid #F1F5F9',
                          background: needsCall ? '#EDF5F0' : '#FFFFFF',
                        }}
                      >
                        {/* Customer */}
                        <td style={{ padding: '16px 18px', verticalAlign: 'top' }}>
                          <div style={{ fontWeight: '700', color: '#0F172A', fontSize: '14px' }}>
                            {order.customerName}
                          </div>
                          {order.customerCompany && (
                            <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                              <SvgIcon name="building" size={12} /> {order.customerCompany}
                            </div>
                          )}
                          {order.customerGst && (
                            <div style={{ fontSize: '11px', color: '#0369A1', marginTop: '2px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '5px' }}>
                              <SvgIcon name="receipt" size={11} /> GSTIN: {order.customerGst}
                            </div>
                          )}
                          <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>
                            {order.service}
                          </div>
                          {order.selectedPackage && (
                            <div style={{ fontSize: '11px', color: '#26533D', fontWeight: '700', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                              <SvgIcon name="package" size={11} /> {order.selectedPackage}
                            </div>
                          )}
                          {order.interestedPlan && (
                            <div style={{ fontSize: '11px', color: '#0F766E', fontWeight: '700', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                              <SvgIcon name="target" size={11} /> Interested: {order.interestedPlan}
                            </div>
                          )}
                          <ExpandableLeadMessage message={order.notes?.message || order.notes?.requirement} />
                          {order.reminderSentAt && (
                            <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                              <SvgIcon name="mail" size={11} /> Booking reminder emailed {new Date(order.reminderSentAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                            </div>
                          )}

                          {/* Traffic Source & Ad Campaign Attribution Badge */}
                          <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '4px', alignItems: 'center' }}>
                            {order.attribution?.source && order.attribution.source !== 'direct' ? (
                              <span
                                style={{
                                  fontSize: '10px',
                                  padding: '2px 7px',
                                  borderRadius: '4px',
                                  background: (order.attribution.source === 'meta' || order.attribution.source === 'facebook' || order.attribution.source === 'instagram') ? '#EFF6FF' : '#F1F5F9',
                                  color: (order.attribution.source === 'meta' || order.attribution.source === 'facebook' || order.attribution.source === 'instagram') ? '#1D4ED8' : '#334155',
                                  fontWeight: '700',
                                  border: '1px solid rgba(0,0,0,0.08)',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '3px',
                                }}
                              >
                                <SvgIcon name="target" size={10} /> {order.attribution.source.toUpperCase()}{order.attribution.campaign && order.attribution.campaign !== 'none' ? ` · ${order.attribution.campaign}` : ''}
                              </span>
                            ) : (
                              <span style={{ fontSize: '10px', color: '#94A3B8', background: '#F8FAFC', padding: '2px 6px', borderRadius: '4px', border: '1px solid #E2E8F0' }}>
                                Direct / Organic
                              </span>
                            )}
                            {order.attribution?.landingPage && (
                              <span
                                style={{ fontSize: '10px', color: '#64748B', background: '#F8FAFC', padding: '2px 6px', borderRadius: '4px', border: '1px solid #E2E8F0', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                                title={`Full Landing URL: ${order.attribution.landingPage}`}
                              >
                                <SvgIcon name="link" size={10} /> {order.attribution.landingPage.split('?')[0]}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Contact */}
                        <td style={{ padding: '16px 18px', verticalAlign: 'top' }}>
                          <div style={{ color: '#0F172A', fontWeight: '500' }}>{order.customerEmail || '—'}</div>
                          <div style={{ color: '#64748B', marginTop: '3px' }}>{order.customerPhone || '—'}</div>
                          {order.customerPhone && (
                            <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                              <a
                                href={`tel:${order.customerPhone.replace(/\s+/g, '')}`}
                                style={{
                                  fontSize: '11px',
                                  padding: '2px 8px',
                                  background: '#EFF6FF',
                                  color: '#1D4ED8',
                                  borderRadius: '4px',
                                  textDecoration: 'none',
                                  fontWeight: '600',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                }}
                              >
                                <SvgIcon name="phone" size={11} /> Call
                              </a>
                              <a
                                href={`https://wa.me/${order.customerPhone.replace(/[^0-9]/g, '')}`}
                                target="_blank"
                                rel="noreferrer"
                                style={{
                                  fontSize: '11px',
                                  padding: '2px 8px',
                                  background: '#ECFDF5',
                                  color: '#047857',
                                  borderRadius: '4px',
                                  textDecoration: 'none',
                                  fontWeight: '600',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                }}
                              >
                                <SvgIcon name="message-circle" size={11} /> WA
                              </a>
                            </div>
                          )}
                        </td>

                        {/* Payment Status */}
                        <td
                          style={{ padding: '16px 18px', verticalAlign: 'top', maxWidth: '240px' }}
                          title={`${paymentStatusInfo(leadStatusKey(order)).meaning} ${paymentStatusInfo(leadStatusKey(order)).action}`}
                        >
                          {isPaid ? (
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '4px 10px',
                                borderRadius: '999px',
                                fontSize: '11px',
                                fontWeight: '700',
                                textTransform: 'uppercase',
                                background: '#ECFDF5',
                                color: '#047857',
                              }}
                            >
                              ✓ Paid ₹{order.amount}
                            </span>
                          ) : order.status === 'failed' ? (
                            <div>
                              <span
                                style={{
                                  display: 'inline-block',
                                  padding: '4px 10px',
                                  borderRadius: '999px',
                                  fontSize: '11px',
                                  fontWeight: '700',
                                  textTransform: 'uppercase',
                                  background: '#FEF2F2',
                                  color: '#B91C1C',
                                }}
                              >
                                ✕ Payment Failed
                              </span>
                              {order.failureReason && (
                                <div style={{ fontSize: '11px', color: '#B91C1C', marginTop: '4px', lineHeight: '1.35', fontWeight: '500', display: 'flex', alignItems: 'flex-start', gap: '4px' }}>
                                  <SvgIcon name="alert-triangle" size={12} style={{ marginTop: '1px' }} /> <span>{order.failureReason}</span>
                                </div>
                              )}
                            </div>
                          ) : isCallbackRequest(order) ? (
                            <div>
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  padding: '4px 10px',
                                  borderRadius: '999px',
                                  fontSize: '11px',
                                  fontWeight: '700',
                                  textTransform: 'uppercase',
                                  background: '#EFF6FF',
                                  color: '#1D4ED8',
                                }}
                              >
                                <SvgIcon name="phone" size={11} /> Callback Requested
                              </span>
                              <div style={{ fontSize: '11px', color: '#1E40AF', marginTop: '4px', lineHeight: '1.35' }}>
                                {isHomepageCallback(order)
                                  ? 'RGC Homepage, no payment'
                                  : isServiceCallback(order)
                                    ? 'Service page, no payment'
                                    : isContactCallback(order)
                                      ? 'Contact page, no payment'
                                      : 'Ad landing page, no payment'}
                              </div>
                            </div>
                          ) : order.status === 'abandoned' ? (
                            <div>
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  padding: '4px 10px',
                                  borderRadius: '999px',
                                  fontSize: '11px',
                                  fontWeight: '700',
                                  textTransform: 'uppercase',
                                  background: '#FFF7ED',
                                  color: '#AE3D0B',
                                }}
                              >
                                <SvgIcon name="edit-note" size={11} /> Left in Form
                              </span>
                              <div style={{ fontSize: '11px', color: '#AE3D0B', marginTop: '4px', lineHeight: '1.35' }}>
                                Typed contact details, did not submit
                              </div>
                            </div>
                          ) : (
                            <div>
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  padding: '4px 10px',
                                  borderRadius: '999px',
                                  fontSize: '11px',
                                  fontWeight: '700',
                                  textTransform: 'uppercase',
                                  background: '#F1F5F9',
                                  color: '#475569',
                                }}
                              >
                                <SvgIcon name={LEAD_ICON_MAP[order.status] || 'clock'} size={11} /> {paymentStatusInfo(order.status).label}
                              </span>
                              <div style={{ fontSize: '11px', color: '#475569', marginTop: '4px', lineHeight: '1.35' }}>
                                {order.status === 'created' ? 'Opened payment, no result yet' : paymentStatusInfo(order.status).meaning}
                              </div>
                            </div>
                          )}
                          <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '6px' }}>
                            {order.paidAtIST || order.failedAtIST || order.createdAtIST || (order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN') : 'N/A')}
                          </div>
                        </td>

                        {/* Call Status Dropdown */}
                        <td style={{ padding: '16px 18px', verticalAlign: 'top' }}>
                          <select
                            value={order.callStatus || 'pending'}
                            disabled={updatingOrderId === order.orderId}
                            onChange={(e) => handleStatusChange(order.orderId, e.target.value)}
                            style={{
                              padding: '6px 10px',
                              borderRadius: '6px',
                              fontSize: '12px',
                              fontWeight: '700',
                              border: '1px solid #CBD5E1',
                              cursor: 'pointer',
                              background: callStatusInfo(order.callStatus).bg,
                              color: callStatusInfo(order.callStatus).color,
                            }}
                          >
                            {Object.entries(CALL_STATUS).map(([key, s]) => (
                              <option key={key} value={key} title={s.meaning}>
                                {s.label}
                              </option>
                            ))}
                          </select>
                          <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px', lineHeight: '1.35', maxWidth: '200px' }}>
                            {callStatusInfo(order.callStatus).meaning}
                          </div>
                          {order.calledAt && (
                            <div style={{ fontSize: '10px', color: '#94A3B8', marginTop: '4px' }}>
                              Updated {new Date(order.calledAt).toLocaleDateString('en-IN')}
                            </div>
                          )}
                        </td>

                        {/* Call Notes */}
                        <td style={{ padding: '16px 18px', verticalAlign: 'top', minWidth: '220px' }}>
                          <input
                            type="text"
                            defaultValue={order.callNotes || ''}
                            placeholder="Add call notes..."
                            onBlur={(e) => handleNotesBlur(order.orderId, e.target.value)}
                            style={{
                              width: '100%',
                              padding: '6px 10px',
                              borderRadius: '6px',
                              border: '1px solid #E2E8F0',
                              fontSize: '12px',
                              color: '#334155',
                              outline: 'none',
                              boxSizing: 'border-box',
                            }}
                          />
                        </td>

                        {/* Action: Delete */}
                        <td style={{ padding: '16px 18px', verticalAlign: 'top', textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', alignItems: 'center' }}>
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '4px 8px',
                                background: '#F1F5F9',
                                color: '#64748B',
                                borderRadius: '6px',
                                fontSize: '11px',
                                fontWeight: '600',
                              }}
                            >
                              {isPaid
                                ? `Paid ₹${order.amount}`
                                : order.status === 'abandoned'
                                  ? 'Lead'
                                  : '—'}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDeleteOrder(order.orderId, order.customerName)}
                              title="Delete record"
                              style={{
                                background: '#FEF2F2',
                                border: '1px solid #FECACA',
                                color: '#DC2626',
                                padding: '6px 11px',
                                borderRadius: '6px',
                                fontSize: '12px',
                                fontWeight: '700',
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                              }}
                            >
                              <SvgIcon name="trash" size={12} /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          {hasMoreOrders && (
            <div style={{ padding: '14px 20px', borderTop: '1px solid #E2E8F0', background: '#F8FAFC', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', fontSize: '12.5px', color: '#475569' }}>
              <span>
                Showing latest <strong>{orders.length}</strong> of <strong>{metrics.totalBookings ?? orders.length}</strong> records
              </span>
              <button
                type="button"
                onClick={() => {
                  setOrderLimit('all');
                  fetchAdminData({ limit: 'all' });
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
                Load All Records
              </button>
            </div>
          )}
        </div>
          </>
        )}
      </main>
    </div>
  );
}
