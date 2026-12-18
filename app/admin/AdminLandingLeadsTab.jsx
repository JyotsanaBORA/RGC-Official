'use client';

import { useState, useMemo } from 'react';
import { CALL_STATUS, callStatusInfo } from '../../lib/lead-status';

export function isLandingPageLead(order) {
  if (!order) return false;
  return (
    order.notes?.lead_source === 'landing_page' ||
    Boolean(order.notes?.ad_platform) ||
    String(order.packageId || '').startsWith('ad-')
  );
}

function isSubmittedCallback(order) {
  return order?.notes?.lead_stage === 'ad_callback_submitted';
}

export default function AdminLandingLeadsTab({
  orders = [],
  updatingOrderId,
  onStatusChange,
  onNotesBlur,
  onDeleteOrder,
}) {
  const [subTab, setSubTab] = useState('all'); // 'all' | 'submitted' | 'drafts' | 'pending_call' | 'contacted'
  const [searchQuery, setSearchQuery] = useState('');

  const landingLeads = useMemo(() => orders.filter(isLandingPageLead), [orders]);

  const stats = useMemo(() => {
    let submitted = 0;
    let drafts = 0;
    let pendingCall = 0;
    let contacted = 0;

    for (const lead of landingLeads) {
      if (isSubmittedCallback(lead)) submitted += 1;
      else drafts += 1;

      const callStat = lead.callStatus || 'pending';
      if (callStat === 'pending') pendingCall += 1;
      else contacted += 1;
    }

    return {
      total: landingLeads.length,
      submitted,
      drafts,
      pendingCall,
      contacted,
    };
  }, [landingLeads]);

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return landingLeads.filter((lead) => {
      if (subTab === 'submitted' && !isSubmittedCallback(lead)) return false;
      if (subTab === 'drafts' && isSubmittedCallback(lead)) return false;
      if (subTab === 'pending_call' && (lead.callStatus || 'pending') !== 'pending') return false;
      if (subTab === 'contacted' && (lead.callStatus || 'pending') === 'pending') return false;

      if (!q) return true;
      const fields = [
        lead.customerName,
        lead.customerPhone,
        lead.customerEmail,
        lead.service,
        lead.interestedPlan,
        lead.orderId,
        lead.notes?.ad_platform,
        lead.notes?.need_scope,
        lead.notes?.selected_services,
        lead.attribution?.source,
        lead.attribution?.campaign,
      ];
      return fields.some((v) => String(v || '').toLowerCase().includes(q));
    });
  }, [landingLeads, subTab, searchQuery]);

  const tabButtonStyle = (active, activeBg, inactiveBg, activeColor, inactiveColor) => ({
    padding: '8px 14px',
    borderRadius: '8px',
    border: 'none',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: '700',
    background: active ? activeBg : inactiveBg,
    color: active ? activeColor : inactiveColor,
  });

  return (
    <div>
      {/* KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: '16px',
          marginBottom: '22px',
        }}
      >
        <div style={{ background: '#FFFFFF', padding: '18px', borderRadius: '14px', border: '1px solid #E2E8F0', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
          <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Total Landing Leads</div>
          <div style={{ fontSize: '26px', fontWeight: '800', color: '#0F172A', marginTop: '6px' }}>{stats.total}</div>
          <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '4px' }}>All ad landing page captures</div>
        </div>

        <div style={{ background: '#FFFFFF', padding: '18px', borderRadius: '14px', border: '1px solid #A7F3D0', boxShadow: '0 2px 6px rgba(5,150,105,0.06)' }}>
          <div style={{ fontSize: '11px', fontWeight: '700', color: '#059669', textTransform: 'uppercase' }}>Submitted Callbacks</div>
          <div style={{ fontSize: '26px', fontWeight: '800', color: '#047857', marginTop: '6px' }}>{stats.submitted}</div>
          <div style={{ fontSize: '11px', color: '#059669', marginTop: '4px' }}>Completed form submissions</div>
        </div>

        <div style={{ background: '#FFFFFF', padding: '18px', borderRadius: '14px', border: '1px solid #FDE68A', boxShadow: '0 2px 6px rgba(217,119,6,0.06)' }}>
          <div style={{ fontSize: '11px', fontWeight: '700', color: '#B45309', textTransform: 'uppercase' }}>Partial / Debounced Drafts</div>
          <div style={{ fontSize: '26px', fontWeight: '800', color: '#92400E', marginTop: '6px' }}>{stats.drafts}</div>
          <div style={{ fontSize: '11px', color: '#B45309', marginTop: '4px' }}>Auto-saved before submit</div>
        </div>

        <div style={{ background: '#FFFFFF', padding: '18px', borderRadius: '14px', border: '1px solid #BFDBFE', boxShadow: '0 2px 6px rgba(37,99,235,0.06)' }}>
          <div style={{ fontSize: '11px', fontWeight: '700', color: '#1D4ED8', textTransform: 'uppercase' }}>Pending Follow-Up</div>
          <div style={{ fontSize: '26px', fontWeight: '800', color: '#1E40AF', marginTop: '6px' }}>{stats.pendingCall}</div>
          <div style={{ fontSize: '11px', color: '#3B82F6', marginTop: '4px' }}>Awaiting sales callback</div>
        </div>
      </div>

      {/* Filters & Search */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '14px',
          background: '#FFFFFF',
          padding: '16px 20px',
          borderRadius: '14px 14px 0 0',
          border: '1px solid #E2E8F0',
          borderBottom: 'none',
        }}
      >
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button type="button" onClick={() => setSubTab('all')} style={tabButtonStyle(subTab === 'all', '#0F172A', '#F1F5F9', '#FFFFFF', '#475569')}>
            All ({stats.total})
          </button>
          <button type="button" onClick={() => setSubTab('submitted')} style={tabButtonStyle(subTab === 'submitted', '#059669', '#ECFDF5', '#FFFFFF', '#047857')}>
            Submitted Callbacks ({stats.submitted})
          </button>
          <button type="button" onClick={() => setSubTab('drafts')} style={tabButtonStyle(subTab === 'drafts', '#D97706', '#FEF3C7', '#FFFFFF', '#92400E')}>
            Partial Drafts ({stats.drafts})
          </button>
          <button type="button" onClick={() => setSubTab('pending_call')} style={tabButtonStyle(subTab === 'pending_call', '#1D4ED8', '#EFF6FF', '#FFFFFF', '#1E40AF')}>
            Pending Call ({stats.pendingCall})
          </button>
          <button type="button" onClick={() => setSubTab('contacted')} style={tabButtonStyle(subTab === 'contacted', '#475569', '#F1F5F9', '#FFFFFF', '#475569')}>
            Contacted ({stats.contacted})
          </button>
        </div>

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search name, phone, email, service, campaign..."
          style={{
            padding: '9px 14px',
            borderRadius: '8px',
            border: '1px solid #CBD5E1',
            fontSize: '13px',
            width: '300px',
            maxWidth: '100%',
            outline: 'none',
          }}
        />
      </div>

      {/* Table */}
      <div style={{ background: '#FFFFFF', borderRadius: '0 0 14px 14px', border: '1px solid #E2E8F0', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
          <thead>
            <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569', fontSize: '11px', textTransform: 'uppercase' }}>
              <th style={{ padding: '14px 16px' }}>Date (IST) / Lead ID</th>
              <th style={{ padding: '14px 16px' }}>Lead Contact</th>
              <th style={{ padding: '14px 16px' }}>Stage</th>
              <th style={{ padding: '14px 16px' }}>Service &amp; Scope</th>
              <th style={{ padding: '14px 16px' }}>Ad Source / Attribution</th>
              <th style={{ padding: '14px 16px' }}>Follow-Up &amp; Notes</th>
              <th style={{ padding: '14px 16px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredLeads.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: '40px', textAlign: 'center', color: '#94A3B8' }}>
                  No landing page leads match this filter or search.
                </td>
              </tr>
            ) : (
              filteredLeads.map((lead) => {
                const submitted = isSubmittedCallback(lead);
                const callInfo = callStatusInfo(lead.callStatus);
                const platform = (lead.notes?.ad_platform || lead.attribution?.source || 'meta').toUpperCase();
                const needScope = lead.notes?.need_scope || '';
                const selectedTags = lead.notes?.selected_services || '';

                return (
                  <tr key={lead.orderId} style={{ borderBottom: '1px solid #F1F5F9', verticalAlign: 'top' }}>
                    <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                      <div style={{ fontWeight: '700', color: '#0F172A' }}>{lead.createdAtIST || new Date(lead.createdAt).toLocaleString()}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', fontFamily: 'monospace', marginTop: '4px' }}>{lead.orderId}</div>
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontWeight: '700', color: '#0F172A' }}>{lead.customerName || '—'}</div>
                      {lead.customerPhone ? (
                        <div style={{ marginTop: '3px' }}>
                          <a href={`tel:${lead.customerPhone}`} style={{ color: '#0F766E', fontWeight: '600', textDecoration: 'none' }}>
                            {lead.customerPhone}
                          </a>
                        </div>
                      ) : null}
                      {lead.customerEmail ? (
                        <div style={{ marginTop: '2px', fontSize: '12px' }}>
                          <a href={`mailto:${lead.customerEmail}`} style={{ color: '#334155', textDecoration: 'none' }}>
                            {lead.customerEmail}
                          </a>
                        </div>
                      ) : null}
                    </td>

                    <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '4px 10px',
                          borderRadius: '999px',
                          fontSize: '11px',
                          fontWeight: '700',
                          background: submitted ? '#ECFDF5' : '#FEF3C7',
                          color: submitted ? '#047857' : '#92400E',
                          border: `1px solid ${submitted ? '#A7F3D0' : '#FDE68A'}`,
                        }}
                      >
                        {submitted ? '✅ Submitted Callback' : '⏳ Partial Draft'}
                      </span>
                    </td>

                    <td style={{ padding: '14px 16px', maxWidth: '250px' }}>
                      <div style={{ fontWeight: '700', color: '#0F172A' }}>{lead.service || 'Bookkeeping & Accountancy'}</div>
                      {needScope ? (
                        <div style={{ fontSize: '12px', color: '#475569', marginTop: '3px' }}>
                          <strong>Scope:</strong> {needScope}
                        </div>
                      ) : null}
                      {selectedTags ? (
                        <div style={{ fontSize: '11px', color: '#0F766E', marginTop: '3px' }}>
                          <strong>Tags:</strong> {selectedTags}
                        </div>
                      ) : null}
                      {!needScope && !selectedTags && lead.interestedPlan ? (
                        <div style={{ fontSize: '12px', color: '#475569', marginTop: '3px' }}>{lead.interestedPlan}</div>
                      ) : null}
                    </td>

                    <td style={{ padding: '14px 16px', fontSize: '12px' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '2px 8px',
                          borderRadius: '6px',
                          background: '#EFF6FF',
                          color: '#1D4ED8',
                          fontWeight: '700',
                          fontSize: '11px',
                        }}
                      >
                        {platform}
                      </span>
                      {lead.attribution?.campaign && lead.attribution.campaign !== 'none' ? (
                        <div style={{ color: '#475569', marginTop: '4px' }}>
                          Campaign: <strong>{lead.attribution.campaign}</strong>
                        </div>
                      ) : null}
                      {lead.attribution?.fbclid ? (
                        <div style={{ color: '#64748B', fontSize: '11px', marginTop: '2px' }}>fbclid tracked</div>
                      ) : null}
                    </td>

                    <td style={{ padding: '14px 16px', minWidth: '210px' }}>
                      <select
                        value={lead.callStatus || 'pending'}
                        disabled={updatingOrderId === lead.orderId}
                        onChange={(e) => onStatusChange(lead.orderId, e.target.value)}
                        style={{
                          width: '100%',
                          padding: '6px 8px',
                          borderRadius: '6px',
                          border: `1px solid ${callInfo.color}`,
                          background: callInfo.bg,
                          color: callInfo.color,
                          fontWeight: '700',
                          fontSize: '12px',
                          cursor: 'pointer',
                        }}
                      >
                        {Object.entries(CALL_STATUS).map(([key, info]) => (
                          <option key={key} value={key}>
                            {info.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        defaultValue={lead.callNotes || ''}
                        placeholder="Add callback notes..."
                        onBlur={(e) => onNotesBlur(lead.orderId, e.target.value)}
                        style={{
                          width: '100%',
                          marginTop: '6px',
                          padding: '6px 8px',
                          borderRadius: '6px',
                          border: '1px solid #E2E8F0',
                          fontSize: '12px',
                        }}
                      />
                    </td>

                    <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={() => onDeleteOrder(lead.orderId, lead.customerName || lead.customerPhone || lead.orderId)}
                        style={{
                          padding: '6px 10px',
                          borderRadius: '6px',
                          border: '1px solid #FECACA',
                          background: '#FEF2F2',
                          color: '#DC2626',
                          fontSize: '11px',
                          fontWeight: '700',
                          cursor: 'pointer',
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
