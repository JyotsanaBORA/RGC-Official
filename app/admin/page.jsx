'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { PAYMENT_STATUS, CALL_STATUS, paymentStatusInfo, callStatusInfo, isCallbackRequest, isHomepageCallback, leadStatusKey } from '../../lib/lead-status';
import AdminHiringTab from './AdminHiringTab';
import AdminLandingLeadsTab, { isLandingPageLead } from './AdminLandingLeadsTab';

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
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'needs_call' | 'paid' | 'failed' | 'abandoned'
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
          message: `✅ Report sent to ${data.recipients?.join(', ')} (${data.leadCount} leads in CSV)`,
        });
      } else {
        setReportNotice({
          type: 'error',
          message: `⚠️ ${data.error || 'Failed to send report'}`,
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
      if (order.status !== 'paid' || order.callStatus !== 'pending') return false;
    } else if (activeTab === 'paid') {
      if (order.status !== 'paid') return false;
    } else if (activeTab === 'failed') {
      if (order.status !== 'failed') return false;
    } else if (activeTab === 'abandoned') {
      if (order.status !== 'abandoned') return false;
    }

    // Search query
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const nameMatch = (order.customerName || '').toLowerCase().includes(q);
    const emailMatch = (order.customerEmail || '').toLowerCase().includes(q);
    const phoneMatch = (order.customerPhone || '').toLowerCase().includes(q);
    const companyMatch = (order.customerCompany || '').toLowerCase().includes(q);
    const orderMatch = (order.orderId || '').toLowerCase().includes(q);
    const reasonMatch = (order.failureReason || '').toLowerCase().includes(q);
    const messageMatch = (order.notes?.message || '').toLowerCase().includes(q);
    return nameMatch || emailMatch || phoneMatch || companyMatch || orderMatch || reasonMatch || messageMatch;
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
            <h1 style={{ fontSize: '20px', fontWeight: '800', color: '#0F172A', margin: '0 0 4px' }}>
              Admin Portal
            </h1>
            <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
              Payment Tracking &amp; Client Call Management
            </p>
          </div>

          {loginError && (
            <div style={{ background: '#FEF2F2', border: '1px solid #FCA5A5', color: '#B91C1C', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', marginBottom: '20px' }}>
              ⚠️ {loginError}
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
                background: 'linear-gradient(135deg, #D49F2D 0%, #B8861E 100%)',
                color: '#FFFFFF',
                padding: '13px',
                borderRadius: '8px',
                border: 'none',
                fontWeight: '700',
                fontSize: '14px',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(212, 159, 45, 0.3)',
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
            <div style={{ fontSize: '16px', fontWeight: '800', color: '#0F172A' }}>
              Reddington Global <span style={{ color: '#D49F2D' }}>CRM &amp; Payments</span>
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
            ⬇️ Download All Leads (Excel)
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
            📥 Export 24h CSV
          </button>
          <button
            onClick={handleSendReport}
            disabled={reportSending}
            title="Dispatch 24h leads CSV email to Jyotsana, Vishal & Sales"
            style={{
              background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
              border: '1px solid #334155',
              padding: '8px 14px',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: '700',
              cursor: 'pointer',
              color: '#FBE5A2',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            {reportSending ? '⏳ Sending...' : '✉️ Send 24h Report'}
          </button>
          <button
            onClick={fetchAdminData}
            style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '8px 14px', borderRadius: '6px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', color: '#334155' }}
          >
            🔄 Refresh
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
              border: workspace === 'crm' ? '2px solid #D49F2D' : '1px solid #CBD5E1',
              background: workspace === 'crm' ? '#0F172A' : '#FFFFFF',
              color: workspace === 'crm' ? '#F6D97E' : '#334155',
              fontSize: '14px',
              fontWeight: '800',
              cursor: 'pointer',
            }}
          >
            💼 Client Leads &amp; Payments
          </button>
          <button
            type="button"
            onClick={() => setWorkspace('landing_pages')}
            style={{
              padding: '11px 20px',
              borderRadius: '10px',
              border: workspace === 'landing_pages' ? '2px solid #D49F2D' : '1px solid #CBD5E1',
              background: workspace === 'landing_pages' ? '#0F172A' : '#FFFFFF',
              color: workspace === 'landing_pages' ? '#F6D97E' : '#334155',
              fontSize: '14px',
              fontWeight: '800',
              cursor: 'pointer',
            }}
          >
            📣 Landing Pages Leads ({orders.filter(isLandingPageLead).length})
          </button>
          <button
            type="button"
            onClick={() => setWorkspace('hiring')}
            style={{
              padding: '11px 20px',
              borderRadius: '10px',
              border: workspace === 'hiring' ? '2px solid #D49F2D' : '1px solid #CBD5E1',
              background: workspace === 'hiring' ? '#0F172A' : '#FFFFFF',
              color: workspace === 'hiring' ? '#F6D97E' : '#334155',
              fontSize: '14px',
              fontWeight: '800',
              cursor: 'pointer',
            }}
          >
            👥 Hiring, Job Postings &amp; CV Pool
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
            <div>{reportNotice.message}</div>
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
            <div style={{ fontSize: '26px', fontWeight: '800', color: '#0F172A', marginTop: '6px' }}>{metrics.totalBookings || orders.length}</div>
            <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '4px' }}>All leads &amp; checkouts</div>
          </div>

          <div style={{ background: '#FFFFFF', padding: '18px', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
            <div style={{ fontSize: '11px', color: '#047857', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Confirmed Paid</div>
            <div style={{ fontSize: '26px', fontWeight: '800', color: '#059669', marginTop: '6px' }}>{metrics.totalPaid || orders.filter(o => o.status === 'paid').length}</div>
            <div style={{ fontSize: '11px', color: '#059669', marginTop: '4px' }}>Revenue: ₹{(metrics.totalRevenue || 0).toLocaleString('en-IN')}</div>
          </div>

          <div style={{ background: '#FFFBEB', padding: '18px', borderRadius: '12px', border: '1px solid #FDE68A', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
            <div style={{ fontSize: '11px', color: '#B45309', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em' }}>📞 Needs Call (Action)</div>
            <div style={{ fontSize: '26px', fontWeight: '800', color: '#D97706', marginTop: '6px' }}>{metrics.pendingCalls || orders.filter(o => o.status === 'paid' && o.callStatus === 'pending').length}</div>
            <div style={{ fontSize: '11px', color: '#B45309', marginTop: '4px' }}>Paid clients awaiting briefing</div>
          </div>

          <div style={{ background: '#FEF2F2', padding: '18px', borderRadius: '12px', border: '1px solid #FECACA', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
            <div style={{ fontSize: '11px', color: '#B91C1C', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em' }}>❌ Failed Payments</div>
            <div style={{ fontSize: '26px', fontWeight: '800', color: '#DC2626', marginTop: '6px' }}>{metrics.totalFailed || orders.filter(o => o.status === 'failed').length}</div>
            <div style={{ fontSize: '11px', color: '#B91C1C', marginTop: '4px' }}>Declined or modal closed</div>
          </div>

          <div style={{ background: '#FFFDF5', padding: '18px', borderRadius: '12px', border: '1px solid #FCD34D', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
            <div style={{ fontSize: '11px', color: '#92400E', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em' }}>📝 Left in Form</div>
            <div style={{ fontSize: '26px', fontWeight: '800', color: '#B45309', marginTop: '6px' }}>{metrics.totalAbandoned || orders.filter(o => o.status === 'abandoned').length}</div>
            <div style={{ fontSize: '11px', color: '#92400E', marginTop: '4px' }}>Filled details without paying</div>
          </div>
        </div>

        {/* Status Guide: what every payment & call status means */}
        <details
          style={{ background: '#FFFFFF', borderRadius: '12px', border: '1px solid #E2E8F0', marginBottom: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}
        >
          <summary style={{ padding: '14px 20px', cursor: 'pointer', fontSize: '14px', fontWeight: '700', color: '#0F172A' }}>
            ℹ️ What do these statuses mean?{' '}
            <span style={{ fontWeight: '500', color: '#64748B', fontSize: '12px' }}>
              (click to open the guide)
            </span>
          </summary>
          <div style={{ padding: '4px 20px 20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '20px' }}>
            <div>
              <div style={{ fontSize: '11px', fontWeight: '800', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '8px' }}>
                Payment Status: ₹99 consultation payment
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <tbody>
                  {Object.entries(PAYMENT_STATUS).map(([key, s]) => (
                    <tr key={key} style={{ borderTop: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '8px 10px 8px 0', verticalAlign: 'top', whiteSpace: 'nowrap', fontWeight: '700', color: '#0F172A' }}>
                        {s.icon} {s.label}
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
                        {s.icon} {s.label}
                      </td>
                      <td style={{ padding: '8px 0', verticalAlign: 'top', color: '#475569', lineHeight: '1.45' }}>{s.meaning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ marginTop: '12px', padding: '10px 12px', borderRadius: '8px', background: '#FFFBEB', border: '1px solid #FDE68A', fontSize: '12px', color: '#92400E', lineHeight: '1.5' }}>
                <strong>Priority order:</strong> ✓ Paid + Needs Call → ✕ Payment Failed → 📝 Left in Form → ⏳ Payment Started.
                The &quot;Needs Call&quot; tab shows only paid clients still waiting for their call.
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
                background: activeTab === 'all' ? '#0F172A' : '#F1F5F9',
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
                background: activeTab === 'needs_call' ? '#D97706' : '#FEF3C7',
                color: activeTab === 'needs_call' ? '#FFFFFF' : '#92400E',
              }}
            >
              📞 Needs Call ({metrics.pendingCalls ?? orders.filter(o => o.status === 'paid' && o.callStatus === 'pending').length})
            </button>
            <button
              onClick={() => setActiveTab('paid')}
              style={{
                padding: '8px 16px',
                borderRadius: '999px',
                fontSize: '13px',
                fontWeight: '700',
                border: 'none',
                cursor: 'pointer',
                background: activeTab === 'paid' ? '#059669' : '#ECFDF5',
                color: activeTab === 'paid' ? '#FFFFFF' : '#047857',
              }}
            >
              ✅ Paid Only ({metrics.totalPaid ?? orders.filter(o => o.status === 'paid').length})
            </button>
            <button
              onClick={() => setActiveTab('failed')}
              style={{
                padding: '8px 16px',
                borderRadius: '999px',
                fontSize: '13px',
                fontWeight: '700',
                border: 'none',
                cursor: 'pointer',
                background: activeTab === 'failed' ? '#DC2626' : '#FEE2E2',
                color: activeTab === 'failed' ? '#FFFFFF' : '#B91C1C',
              }}
            >
              ❌ Failed Payments ({metrics.totalFailed ?? orders.filter(o => o.status === 'failed').length})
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
                background: activeTab === 'abandoned' ? '#B45309' : '#FFFBEB',
                color: activeTab === 'abandoned' ? '#FFFFFF' : '#92400E',
              }}
            >
              📝 Left in Form ({metrics.totalAbandoned ?? orders.filter(o => o.status === 'abandoned').length})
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
                  <th style={{ padding: '14px 18px' }}>Payment Status</th>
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
                    const needsCall = isPaid && order.callStatus === 'pending';

                    return (
                      <tr
                        key={order.orderId}
                        style={{
                          borderBottom: '1px solid #F1F5F9',
                          background: needsCall ? '#FFFDF5' : '#FFFFFF',
                        }}
                      >
                        {/* Customer */}
                        <td style={{ padding: '16px 18px', verticalAlign: 'top' }}>
                          <div style={{ fontWeight: '700', color: '#0F172A', fontSize: '14px' }}>
                            {order.customerName}
                          </div>
                          {order.customerCompany && (
                            <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
                              🏢 {order.customerCompany}
                            </div>
                          )}
                          {order.customerGst && (
                            <div style={{ fontSize: '11px', color: '#0369A1', marginTop: '2px', fontWeight: '600' }}>
                              🧾 GSTIN: {order.customerGst}
                            </div>
                          )}
                          <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>
                            {order.service}
                          </div>
                          {order.selectedPackage && (
                            <div style={{ fontSize: '11px', color: '#B47814', fontWeight: '700', marginTop: '2px' }}>
                              📦 {order.selectedPackage}
                            </div>
                          )}
                          {order.interestedPlan && (
                            <div style={{ fontSize: '11px', color: '#0F766E', fontWeight: '700', marginTop: '2px' }}>
                              🎯 Interested: {order.interestedPlan}
                            </div>
                          )}
                          <ExpandableLeadMessage message={order.notes?.message} />
                          {order.reminderSentAt && (
                            <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>
                              📧 Booking reminder emailed {new Date(order.reminderSentAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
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
                                🎯 {order.attribution.source.toUpperCase()}{order.attribution.campaign && order.attribution.campaign !== 'none' ? ` · ${order.attribution.campaign}` : ''}
                              </span>
                            ) : (
                              <span style={{ fontSize: '10px', color: '#94A3B8', background: '#F8FAFC', padding: '2px 6px', borderRadius: '4px', border: '1px solid #E2E8F0' }}>
                                Direct / Organic
                              </span>
                            )}
                            {order.attribution?.landingPage && (
                              <span
                                style={{ fontSize: '10px', color: '#64748B', background: '#F8FAFC', padding: '2px 6px', borderRadius: '4px', border: '1px solid #E2E8F0' }}
                                title={`Full Landing URL: ${order.attribution.landingPage}`}
                              >
                                🔗 {order.attribution.landingPage.split('?')[0]}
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
                                }}
                              >
                                📞 Call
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
                                }}
                              >
                                💬 WA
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
                                <div style={{ fontSize: '11px', color: '#B91C1C', marginTop: '4px', lineHeight: '1.35', fontWeight: '500' }}>
                                  ⚠️ {order.failureReason}
                                </div>
                              )}
                            </div>
                          ) : isCallbackRequest(order) ? (
                            <div>
                              <span
                                style={{
                                  display: 'inline-block',
                                  padding: '4px 10px',
                                  borderRadius: '999px',
                                  fontSize: '11px',
                                  fontWeight: '700',
                                  textTransform: 'uppercase',
                                  background: '#EFF6FF',
                                  color: '#1D4ED8',
                                }}
                              >
                                📞 Callback Requested
                              </span>
                              <div style={{ fontSize: '11px', color: '#1E40AF', marginTop: '4px', lineHeight: '1.35' }}>
                                {isHomepageCallback(order) ? 'RGC Homepage, no payment' : 'Ad landing page, no payment'}
                              </div>
                            </div>
                          ) : order.status === 'abandoned' ? (
                            <div>
                              <span
                                style={{
                                  display: 'inline-block',
                                  padding: '4px 10px',
                                  borderRadius: '999px',
                                  fontSize: '11px',
                                  fontWeight: '700',
                                  textTransform: 'uppercase',
                                  background: '#FFFBEB',
                                  color: '#B45309',
                                }}
                              >
                                📝 Left in Form
                              </span>
                              <div style={{ fontSize: '11px', color: '#92400E', marginTop: '4px', lineHeight: '1.35' }}>
                                Filled details, did not pay
                              </div>
                            </div>
                          ) : (
                            <div>
                              <span
                                style={{
                                  display: 'inline-block',
                                  padding: '4px 10px',
                                  borderRadius: '999px',
                                  fontSize: '11px',
                                  fontWeight: '700',
                                  textTransform: 'uppercase',
                                  background: '#F1F5F9',
                                  color: '#475569',
                                }}
                              >
                                {paymentStatusInfo(order.status).icon} {paymentStatusInfo(order.status).label}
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
                                {s.icon} {s.label}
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

                        {/* Action: Invoice & Delete */}
                        <td style={{ padding: '16px 18px', verticalAlign: 'top', textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', alignItems: 'center' }}>
                            {isPaid ? (
                              <Link
                                href={`/invoice/${order.orderId}`}
                                target="_blank"
                                style={{
                                  display: 'inline-block',
                                  padding: '6px 11px',
                                  background: '#F8FAFC',
                                  color: '#0F172A',
                                  border: '1px solid #CBD5E1',
                                  borderRadius: '6px',
                                  fontSize: '12px',
                                  fontWeight: '600',
                                  textDecoration: 'none',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                📄 Invoice
                              </Link>
                            ) : (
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
                                {order.status === 'abandoned' ? 'Draft Lead' : 'No Invoice'}
                              </span>
                            )}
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
                              }}
                            >
                              🗑️ Delete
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
                  background: '#0F172A',
                  color: '#F6D97E',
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
