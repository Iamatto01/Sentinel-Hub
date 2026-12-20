'use client';

import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Building2,
  ExternalLink,
  FileSpreadsheet,
  Mail,
  MessageCircle,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import type { SerializedContact, SerializedRfq, V5DashboardSummary } from '@/lib/v5-rfq-server';
import {
  formatWhatsAppUrl,
  RFQ_STAGE_META,
  RFQ_STAGES,
  V5_INTRODUCERS,
  V5_JOB_CODES,
  V5_JOB_STATUSES,
  V5_OPEN_BY,
  V5_PRIORITIES,
  V5_SOURCES,
  V5_STATES,
  type RfqStageValue,
} from '@/lib/v5-rfq';
import { RfqSheetModal } from './RfqSheetModal';
import { V5DashboardCharts } from './V5DashboardCharts';

interface V5WorkspaceProps {
  initialRfqs: SerializedRfq[];
  initialContacts: SerializedContact[];
  initialDashboard: V5DashboardSummary;
  canDelete: boolean;
  currentUserName: string;
}

type WorkspaceTab = 'DASHBOARD' | RfqStageValue | 'DATABASE' | 'LISTS';

const formatRm = (n: number) =>
  `RM ${n.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const inputStyle = {
  minHeight: 44,
  padding: '8px 12px',
  borderRadius: 10,
  border: '1px solid var(--line)',
  fontSize: 15,
  background: '#ffffff',
  color: 'var(--text)',
};

export function V5Workspace({
  initialRfqs,
  initialContacts,
  initialDashboard,
  canDelete,
  currentUserName,
}: V5WorkspaceProps) {
  const [rfqs, setRfqs] = useState<SerializedRfq[]>(initialRfqs);
  const [contacts, setContacts] = useState<SerializedContact[]>(initialContacts);
  const [dashboard, setDashboard] = useState<V5DashboardSummary>(initialDashboard);

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('DASHBOARD');
  const [searchQuery, setSearchQuery] = useState('');
  const [jobCodeFilter, setJobCodeFilter] = useState('ALL');
  const [openByFilter, setOpenByFilter] = useState('ALL');
  const [levelFilter, setLevelFilter] = useState('ALL');

  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRfq, setEditingRfq] = useState<SerializedRfq | null>(null);
  const [defaultStageForNew, setDefaultStageForNew] = useState<RfqStageValue>('RFQ');

  // Add Contact form state (DATABASE tab)
  const [showAddContact, setShowAddContact] = useState(false);
  const [cName, setCName] = useState('');
  const [cMobile, setCMobile] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cCompany, setCCompany] = useState('');
  const [cLocation, setCLocation] = useState('');
  const [cState, setCState] = useState('');
  const [cMap, setCMap] = useState('');
  const [savingContact, setSavingContact] = useState(false);

  async function refreshAll() {
    setErrorBanner(null);
    const [rfqRes, contactRes] = await Promise.all([
      fetch('/api/rfq', { cache: 'no-store' }),
      fetch('/api/rfq/contacts', { cache: 'no-store' }),
    ]);

    if (rfqRes.ok) {
      const data = (await rfqRes.json()) as {
        rfqs: SerializedRfq[];
        dashboard: V5DashboardSummary;
      };
      setRfqs(data.rfqs);
      setDashboard(data.dashboard);
    }

    if (contactRes.ok) {
      const cData = (await contactRes.json()) as { contacts: SerializedContact[] };
      setContacts(cData.contacts);
    }
  }

  async function handleQuickMoveStage(rfq: SerializedRfq, nextStage: RfqStageValue) {
    if (rfq.stage === nextStage) return;
    setBusyId(rfq.id);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/rfq/${rfq.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: nextStage }),
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorBanner(d.error || 'Unable to move RFQ stage');
        return;
      }
      await refreshAll();
    } finally {
      setBusyId(null);
    }
  }

  async function handleQuickStatusChange(rfq: SerializedRfq, jobStatus: string) {
    setBusyId(rfq.id);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/rfq/${rfq.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobStatus }),
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorBanner(d.error || 'Unable to update job status');
        return;
      }
      await refreshAll();
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteRfq(rfq: SerializedRfq) {
    if (!confirm(`Delete ${rfq.rfqNo} (${rfq.clientName})?`)) return;
    setBusyId(rfq.id);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/rfq/${rfq.id}`, { method: 'DELETE' });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorBanner(d.error || 'Unable to delete RFQ');
        return;
      }
      await refreshAll();
    } finally {
      setBusyId(null);
    }
  }

  async function handleAddContact(e: FormEvent) {
    e.preventDefault();
    setSavingContact(true);
    setErrorBanner(null);
    try {
      const res = await fetch('/api/rfq/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cName,
          mobileNumber: cMobile,
          email: cEmail,
          companyName: cCompany,
          location: cLocation,
          state: cState,
          mapLink: cMap,
        }),
      });
      const d = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorBanner(d.error || 'Could not save contact');
        return;
      }
      setCName('');
      setCMobile('');
      setCEmail('');
      setCCompany('');
      setCLocation('');
      setCState('');
      setCMap('');
      setShowAddContact(false);
      await refreshAll();
    } finally {
      setSavingContact(false);
    }
  }

  async function handleDeleteContact(id: string) {
    if (!confirm('Remove this contact from V5 DATABASE?')) return;
    const res = await fetch(`/api/rfq/contacts?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      await refreshAll();
    }
  }

  const stageRows = useMemo(() => {
    if (activeTab === 'DASHBOARD' || activeTab === 'DATABASE' || activeTab === 'LISTS') {
      return [];
    }
    const q = searchQuery.trim().toLowerCase();
    return rfqs.filter((r) => {
      if (r.stage !== activeTab) return false;
      if (jobCodeFilter !== 'ALL' && r.jobCode !== jobCodeFilter) return false;
      if (openByFilter !== 'ALL' && r.openBy !== openByFilter) return false;
      if (levelFilter !== 'ALL' && r.priority !== levelFilter) return false;
      if (q) {
        const hay = [
          r.rfqNo,
          r.clientName,
          r.jobCode,
          r.jobTitle,
          r.location ?? '',
          r.state ?? '',
          r.jobStatus,
          r.introducer,
          r.openBy,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rfqs, activeTab, searchQuery, jobCodeFilter, openByFilter, levelFilter]);

  const filteredContacts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter((c) =>
      [c.name ?? '', c.mobileNumber ?? '', c.email ?? '', c.companyName, c.location ?? '', c.state ?? '']
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [contacts, searchQuery]);

  const targetProgress = Math.min(
    100,
    Math.round(((dashboard.stages.PYMT?.amount || 0) / dashboard.targetAmount) * 100)
  );

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 20, minWidth: 0 }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 14,
              fontWeight: 700,
              color: 'var(--blue)',
              textTransform: 'uppercase',
            }}
          >
            <FileSpreadsheet size={16} />
            <span>TMSB Staff Operations</span>
          </div>
          <h1 style={{ margin: '4px 0 4px', fontSize: 30, lineHeight: 1.2 }}>
            V5 DB &amp; V5 RFQ System
          </h1>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 16 }}>
            Pipeline tracking from RFQ → QUO → PO → INV → PYMT, costing, commissions, and client
            PIC directory.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingRfq(null);
            setDefaultStageForNew(
              RFQ_STAGES.includes(activeTab as RfqStageValue)
                ? (activeTab as RfqStageValue)
                : 'RFQ'
            );
            setModalOpen(true);
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            minHeight: 46,
            padding: '0 20px',
            borderRadius: 10,
            border: 'none',
            background: 'var(--blue)',
            color: '#ffffff',
            fontWeight: 700,
            fontSize: 16,
          }}
        >
          <Plus size={19} />
          <span>New RFQ</span>
        </button>
      </div>

      {/* Sheet Tabs (exact V5 DB tabs) */}
      <div
        role="tablist"
        aria-label="V5 DB tabs"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
          borderBottom: '2px solid var(--line)',
          paddingBottom: 12,
        }}
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'DASHBOARD'}
          onClick={() => setActiveTab('DASHBOARD')}
          style={{
            minHeight: 44,
            padding: '0 16px',
            borderRadius: 10,
            border: activeTab === 'DASHBOARD' ? '2px solid var(--navy)' : '1px solid var(--line)',
            background: activeTab === 'DASHBOARD' ? 'var(--navy)' : '#ffffff',
            color: activeTab === 'DASHBOARD' ? '#ffffff' : 'var(--text)',
            fontWeight: 700,
            fontSize: 15,
          }}
        >
          DASHBOARD
        </button>

        {RFQ_STAGES.map((st) => {
          const active = activeTab === st;
          const meta = RFQ_STAGE_META[st];
          const count = dashboard.stages[st]?.count ?? 0;
          return (
            <button
              key={st}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(st)}
              style={{
                minHeight: 44,
                padding: '0 14px',
                borderRadius: 10,
                border: active ? `2px solid ${meta.accent}` : '1px solid var(--line)',
                background: active ? meta.bg : '#ffffff',
                color: active ? meta.accent : 'var(--text)',
                fontWeight: 700,
                fontSize: 15,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <span>{st}</span>
              <span
                style={{
                  padding: '1px 8px',
                  borderRadius: 999,
                  fontSize: 13,
                  background: active ? meta.accent : '#edf2f7',
                  color: active ? '#ffffff' : 'var(--text)',
                }}
              >
                {count}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'DATABASE'}
          onClick={() => setActiveTab('DATABASE')}
          style={{
            minHeight: 44,
            padding: '0 16px',
            borderRadius: 10,
            border: activeTab === 'DATABASE' ? '2px solid #0891b2' : '1px solid var(--line)',
            background: activeTab === 'DATABASE' ? '#ecfeff' : '#ffffff',
            color: activeTab === 'DATABASE' ? '#0e7490' : 'var(--text)',
            fontWeight: 700,
            fontSize: 15,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <span>DATABASE</span>
          <span
            style={{
              padding: '1px 8px',
              borderRadius: 999,
              fontSize: 13,
              background: activeTab === 'DATABASE' ? '#0891b2' : '#edf2f7',
              color: activeTab === 'DATABASE' ? '#ffffff' : 'var(--text)',
            }}
          >
            {contacts.length}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'LISTS'}
          onClick={() => setActiveTab('LISTS')}
          style={{
            minHeight: 44,
            padding: '0 16px',
            borderRadius: 10,
            border: activeTab === 'LISTS' ? '2px solid #475569' : '1px solid var(--line)',
            background: activeTab === 'LISTS' ? '#f1f5f9' : '#ffffff',
            color: 'var(--text)',
            fontWeight: 700,
            fontSize: 15,
          }}
        >
          LISTS
        </button>
      </div>

      {errorBanner ? (
        <div
          role="alert"
          style={{
            padding: '12px 16px',
            borderRadius: 10,
            background: 'var(--red-soft)',
            color: '#991b1b',
            fontWeight: 700,
            fontSize: 15,
          }}
        >
          {errorBanner}
        </div>
      ) : null}

      {/* ==================== TAB 1: DASHBOARD ==================== */}
      {activeTab === 'DASHBOARD' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 20, minWidth: 0 }}>
          {/* Year & Target Banner */}
          <div
            style={{
              background: 'linear-gradient(135deg, var(--navy) 0%, var(--navy-2) 100%)',
              color: '#ffffff',
              borderRadius: 16,
              padding: 24,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 18,
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontSize: 14, color: '#93c5fd', fontWeight: 700 }}>
                TMSB DASHBOARD {dashboard.year}
              </div>
              <div style={{ fontSize: 28, fontWeight: 800, marginTop: 4 }}>
                Target: {formatRm(dashboard.targetAmount)}
              </div>
              <div style={{ fontSize: 15, color: '#dbeafe', marginTop: 4 }}>
                Payment Received: {formatRm(dashboard.stages.PYMT?.amount ?? 0)} ({targetProgress}%)
              </div>
            </div>

            <div>
              <div
                style={{
                  height: 14,
                  background: 'rgba(255,255,255,0.18)',
                  borderRadius: 999,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${targetProgress}%`,
                    height: '100%',
                    background: '#22c55e',
                    borderRadius: 999,
                  }}
                />
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 14,
                  color: '#cbd5e1',
                  marginTop: 8,
                }}
              >
                <span>Total Leads: {dashboard.totalLeadCount}</span>
                <span>Total Pipeline: {formatRm(dashboard.totalLeadAmount)}</span>
              </div>
            </div>
          </div>

          {/* Stage Cards (RFQ, QUO, PO, INV, PYMT, KIV, LOST) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
              gap: 14,
            }}
          >
            {RFQ_STAGES.map((st) => {
              const meta = RFQ_STAGE_META[st];
              const stat = dashboard.stages[st];
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setActiveTab(st)}
                  style={{
                    textAlign: 'left',
                    background: '#ffffff',
                    border: '1px solid var(--line)',
                    borderTop: `4px solid ${meta.accent}`,
                    borderRadius: 14,
                    padding: 16,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span style={{ fontWeight: 800, fontSize: 16, color: meta.accent }}>{st}</span>
                    <span
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        padding: '2px 9px',
                        borderRadius: 999,
                        background: meta.bg,
                        color: meta.accent,
                      }}
                    >
                      {stat.count}
                    </span>
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 800, marginTop: 10 }}>
                    {formatRm(stat.amount)}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Financial Totals & OPEN BY Leaderboard */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: 18,
            }}
          >
            <div
              style={{
                background: '#ffffff',
                border: '1px solid var(--line)',
                borderRadius: 16,
                padding: 20,
              }}
            >
              <h2 style={{ margin: '0 0 14px', fontSize: 20 }}>Financial Summary</h2>
              <div style={{ display: 'grid', gap: 12, fontSize: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--muted)' }}>Total Quote (All Leads)</span>
                  <strong>{formatRm(dashboard.totalLeadAmount)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--muted)' }}>Total Cost</span>
                  <strong>{formatRm(dashboard.totalCost)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--muted)' }}>Total Commission</span>
                  <strong>{formatRm(dashboard.totalCommission)}</strong>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    paddingTop: 10,
                    borderTop: '1px solid var(--line)',
                  }}
                >
                  <span style={{ fontWeight: 700 }}>Company Net Profit</span>
                  <strong style={{ color: 'var(--green)' }}>
                    {formatRm(dashboard.totalNetProfit)}
                  </strong>
                </div>
              </div>
            </div>

            <div
              style={{
                background: '#ffffff',
                border: '1px solid var(--line)',
                borderRadius: 16,
                padding: 20,
              }}
            >
              <h2 style={{ margin: '0 0 14px', fontSize: 20 }}>OPEN BY (Staff Breakdown)</h2>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
                  <thead>
                    <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--line)' }}>
                      <th style={{ padding: '8px 6px' }}>Staff</th>
                      <th style={{ padding: '8px 6px' }}>Leads</th>
                      <th style={{ padding: '8px 6px', textAlign: 'right' }}>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.openBySummary.map((row) => (
                      <tr key={row.name} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '8px 6px', fontWeight: 700 }}>{row.name}</td>
                        <td style={{ padding: '8px 6px' }}>{row.count}</td>
                        <td style={{ padding: '8px 6px', textAlign: 'right', fontWeight: 600 }}>
                          {formatRm(row.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <V5DashboardCharts
            dashboard={dashboard}
            onNewRfq={() => {
              setEditingRfq(null);
              setDefaultStageForNew('RFQ');
              setModalOpen(true);
            }}
            onSelectStage={(stage) => setActiveTab(stage)}
          />
        </div>
      ) : null}

      {/* ==================== TAB 2..8: STAGE TABLES ==================== */}
      {RFQ_STAGES.includes(activeTab as RfqStageValue) ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16, minWidth: 0 }}>
          {/* Stage Banner + Filters */}
          <div
            style={{
              background: '#ffffff',
              border: '1px solid var(--line)',
              borderRadius: 16,
              padding: 18,
              display: 'grid',
              gap: 14,
            }}
          >
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div>
                <h2 style={{ margin: 0, fontSize: 22 }}>
                  {RFQ_STAGE_META[activeTab as RfqStageValue].fullTitle}
                </h2>
                <div style={{ fontSize: 15, color: 'var(--muted)', marginTop: 2 }}>
                  Showing {stageRows.length} records
                </div>
              </div>
              <div
                style={{
                  padding: '10px 18px',
                  borderRadius: 12,
                  background: RFQ_STAGE_META[activeTab as RfqStageValue].bg,
                  color: RFQ_STAGE_META[activeTab as RfqStageValue].accent,
                  fontWeight: 800,
                  fontSize: 18,
                }}
              >
                {activeTab} AMOUNT: {formatRm(stageRows.reduce((s, r) => s + r.totalQuote, 0))}
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(200px, 1.5fr) repeat(3, minmax(140px, 0.7fr))',
                gap: 10,
              }}
            >
              <div style={{ position: 'relative' }}>
                <Search
                  size={18}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--muted)',
                  }}
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search RFQ ID, client, title, location..."
                  style={{ ...inputStyle, width: '100%', paddingLeft: 38 }}
                />
              </div>

              <select
                aria-label="Filter by Job Code"
                value={jobCodeFilter}
                onChange={(e) => setJobCodeFilter(e.target.value)}
                style={inputStyle}
              >
                <option value="ALL">All Job Codes</option>
                {V5_JOB_CODES.map((jc) => (
                  <option key={jc} value={jc}>
                    {jc}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by Open By"
                value={openByFilter}
                onChange={(e) => setOpenByFilter(e.target.value)}
                style={inputStyle}
              >
                <option value="ALL">All Open By</option>
                {V5_OPEN_BY.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by Priority"
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                style={inputStyle}
              >
                <option value="ALL">All Levels</option>
                {V5_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Stage Data Table */}
          <div
            style={{
              background: '#ffffff',
              border: '1px solid var(--line)',
              borderRadius: 16,
              padding: 18,
              overflowX: 'auto',
            }}
          >
            {stageRows.length === 0 ? (
              <p style={{ margin: 0, padding: 20, textAlign: 'center', color: 'var(--muted)' }}>
                No records in {activeTab} match your filter.
              </p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14.5 }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--line)' }}>
                    <th style={{ padding: '10px 8px' }}>NO</th>
                    <th style={{ padding: '10px 8px' }}>RFQ ID</th>
                    <th style={{ padding: '10px 8px' }}>CLIENT NAME</th>
                    <th style={{ padding: '10px 8px' }}>JOB CODE</th>
                    <th style={{ padding: '10px 8px' }}>JOB TITLE</th>
                    <th style={{ padding: '10px 8px', textAlign: 'right' }}>AMOUNT</th>
                    <th style={{ padding: '10px 8px' }}>LOCATION / STATE</th>
                    <th style={{ padding: '10px 8px' }}>DATE</th>
                    <th style={{ padding: '10px 8px' }}>JOB STATUS</th>
                    <th style={{ padding: '10px 8px' }}>LEVEL</th>
                    <th style={{ padding: '10px 8px' }}>OPEN BY</th>
                    <th style={{ padding: '10px 8px' }}>MOVE TO</th>
                  </tr>
                </thead>
                <tbody>
                  {stageRows.map((row, idx) => (
                    <tr key={row.id} style={{ borderBottom: '1px solid #edf1f5' }}>
                      <td style={{ padding: '10px 8px', fontWeight: 600 }}>{idx + 1}</td>
                      <td style={{ padding: '10px 8px', whiteSpace: 'nowrap' }}>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingRfq(row);
                            setModalOpen(true);
                          }}
                          style={{
                            border: 'none',
                            background: 'transparent',
                            color: 'var(--blue)',
                            fontWeight: 700,
                            padding: 0,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          <span>{row.rfqNo}</span>
                          <ArrowUpRight size={14} />
                        </button>
                      </td>
                      <td style={{ padding: '10px 8px', fontWeight: 700 }}>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingRfq(row);
                            setModalOpen(true);
                          }}
                          style={{
                            border: 'none',
                            background: 'transparent',
                            textAlign: 'left',
                            padding: 0,
                            fontWeight: 700,
                            color: 'var(--text)',
                          }}
                        >
                          {row.clientName}
                        </button>
                      </td>
                      <td style={{ padding: '10px 8px' }}>{row.jobCode}</td>
                      <td style={{ padding: '10px 8px' }}>{row.jobTitle || '—'}</td>
                      <td
                        style={{
                          padding: '10px 8px',
                          textAlign: 'right',
                          fontWeight: 700,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {formatRm(row.totalQuote)}
                      </td>
                      <td style={{ padding: '10px 8px' }}>
                        {[row.location, row.state].filter(Boolean).join(', ') || '—'}
                      </td>
                      <td style={{ padding: '10px 8px', whiteSpace: 'nowrap' }}>{row.rfqDate}</td>
                      <td style={{ padding: '10px 8px' }}>
                        <select
                          aria-label={`Job status for ${row.rfqNo}`}
                          disabled={busyId === row.id}
                          value={row.jobStatus}
                          onChange={(e) => handleQuickStatusChange(row, e.target.value)}
                          style={{
                            minHeight: 38,
                            padding: '4px 8px',
                            borderRadius: 8,
                            border: '1px solid var(--line)',
                            fontSize: 13.5,
                            maxWidth: 195,
                          }}
                        >
                          {!V5_JOB_STATUSES.includes(
                            row.jobStatus as (typeof V5_JOB_STATUSES)[number]
                          ) ? (
                            <option value={row.jobStatus}>{row.jobStatus}</option>
                          ) : null}
                          {V5_JOB_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: '10px 8px' }}>
                        <span
                          style={{
                            padding: '3px 9px',
                            borderRadius: 999,
                            fontSize: 13,
                            fontWeight: 700,
                            background:
                              row.priority === 'Urgent'
                                ? 'var(--red-soft)'
                                : row.priority === 'High'
                                  ? 'var(--yellow-soft)'
                                  : '#f1f5f9',
                            color:
                              row.priority === 'Urgent'
                                ? '#991b1b'
                                : row.priority === 'High'
                                  ? '#854d0e'
                                  : '#334155',
                          }}
                        >
                          {row.priority}
                        </span>
                      </td>
                      <td style={{ padding: '10px 8px' }}>{row.openBy}</td>
                      <td style={{ padding: '10px 8px' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, minWidth: 210 }}>
                          {RFQ_STAGES.filter((s) => s !== row.stage).map((target) => (
                            <button
                              key={target}
                              type="button"
                              disabled={busyId === row.id}
                              onClick={() => handleQuickMoveStage(row, target)}
                              style={{
                                minHeight: 32,
                                padding: '0 7px',
                                borderRadius: 6,
                                border: '1px solid var(--line)',
                                background: '#ffffff',
                                fontSize: 12,
                                fontWeight: 700,
                                color: RFQ_STAGE_META[target].accent,
                              }}
                            >
                              {target}
                            </button>
                          ))}
                          {canDelete ? (
                            <button
                              type="button"
                              disabled={busyId === row.id}
                              onClick={() => handleDeleteRfq(row)}
                              aria-label={`Delete ${row.rfqNo}`}
                              style={{
                                minHeight: 32,
                                padding: '0 7px',
                                borderRadius: 6,
                                border: '1px solid #fecaca',
                                background: '#fff5f5',
                                fontSize: 12,
                                fontWeight: 700,
                                color: 'var(--red)',
                              }}
                            >
                              DEL
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      ) : null}

      {/* ==================== TAB 9: DATABASE (CLIENT CONTACTS) ==================== */}
      {activeTab === 'DATABASE' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16, minWidth: 0 }}>
          <div
            style={{
              background: '#ffffff',
              border: '1px solid var(--line)',
              borderRadius: 16,
              padding: 18,
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Users size={22} color="var(--blue)" />
              <div>
                <strong style={{ fontSize: 19 }}>Client &amp; PIC Directory</strong>
                <div style={{ fontSize: 14, color: 'var(--muted)' }}>
                  TOTAL PIC: {contacts.length}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search PIC, company, phone, state..."
                style={{ ...inputStyle, minWidth: 260 }}
              />
              <button
                type="button"
                onClick={() => setShowAddContact((v) => !v)}
                style={{
                  minHeight: 44,
                  padding: '0 16px',
                  borderRadius: 10,
                  border: '1px solid var(--blue)',
                  background: '#ffffff',
                  color: 'var(--blue)',
                  fontWeight: 700,
                  fontSize: 15,
                }}
              >
                {showAddContact ? 'Cancel' : '+ Add Contact'}
              </button>
            </div>
          </div>

          {showAddContact ? (
            <form
              onSubmit={handleAddContact}
              style={{
                background: '#ffffff',
                border: '1px solid var(--line)',
                borderRadius: 16,
                padding: 20,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: 12,
              }}
            >
              <input
                required
                placeholder="Company Name *"
                value={cCompany}
                onChange={(e) => setCCompany(e.target.value)}
                style={inputStyle}
              />
              <input
                placeholder="PIC Name"
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                style={inputStyle}
              />
              <input
                placeholder="Mobile Number"
                value={cMobile}
                onChange={(e) => setCMobile(e.target.value)}
                style={inputStyle}
              />
              <input
                type="email"
                placeholder="Email"
                value={cEmail}
                onChange={(e) => setCEmail(e.target.value)}
                style={inputStyle}
              />
              <input
                placeholder="Location"
                value={cLocation}
                onChange={(e) => setCLocation(e.target.value)}
                style={inputStyle}
              />
              <input
                placeholder="State"
                value={cState}
                onChange={(e) => setCState(e.target.value)}
                style={inputStyle}
              />
              <input
                placeholder="Google Maps Link (optional)"
                value={cMap}
                onChange={(e) => setCMap(e.target.value)}
                style={inputStyle}
              />
              <button
                type="submit"
                disabled={savingContact}
                style={{
                  minHeight: 44,
                  borderRadius: 10,
                  border: 'none',
                  background: 'var(--blue)',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: 15,
                }}
              >
                {savingContact ? 'Saving...' : 'Save Contact'}
              </button>
            </form>
          ) : null}

          <div
            style={{
              background: '#ffffff',
              border: '1px solid var(--line)',
              borderRadius: 16,
              padding: 16,
              overflowX: 'auto',
              minWidth: 0,
            }}
          >
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--line)' }}>
                  <th style={{ padding: '9px 6px', width: 42 }}>NO</th>
                  <th style={{ padding: '9px 6px' }}>NAME</th>
                  <th style={{ padding: '9px 6px' }}>MOBILE NUMBER</th>
                  <th style={{ padding: '9px 6px' }}>EMAIL</th>
                  <th style={{ padding: '9px 6px' }}>COMPANY NAME</th>
                  <th style={{ padding: '9px 6px' }}>LOCATION</th>
                  <th style={{ padding: '9px 6px' }}>STATE</th>
                  <th style={{ padding: '9px 6px', whiteSpace: 'nowrap' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredContacts.map((c, idx) => {
                  const wa = formatWhatsAppUrl(c.mobileNumber);
                  return (
                    <tr key={c.id} style={{ borderBottom: '1px solid #edf1f5' }}>
                      <td style={{ padding: '9px 6px' }}>{idx + 1}</td>
                      <td style={{ padding: '9px 6px', fontWeight: 600 }}>{c.name || '—'}</td>
                      <td style={{ padding: '9px 6px', whiteSpace: 'nowrap' }}>
                        {wa ? (
                          <a
                            href={wa}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              color: '#15803d',
                              fontWeight: 600,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 5,
                            }}
                          >
                            <MessageCircle size={15} />
                            <span>{c.mobileNumber}</span>
                          </a>
                        ) : (
                          c.mobileNumber || '—'
                        )}
                      </td>
                      <td style={{ padding: '9px 6px', maxWidth: 210, overflowWrap: 'anywhere' }}>
                        {c.email && c.email !== '-' ? (
                          <a
                            href={`mailto:${c.email}`}
                            style={{
                              color: 'var(--blue)',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 5,
                            }}
                          >
                            <Mail size={14} style={{ flexShrink: 0 }} />
                            <span>{c.email}</span>
                          </a>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td style={{ padding: '9px 6px', fontWeight: 700, maxWidth: 210, overflowWrap: 'anywhere' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <Building2 size={15} color="var(--muted)" style={{ flexShrink: 0 }} />
                          <span>{c.companyName}</span>
                        </span>
                      </td>
                      <td style={{ padding: '9px 6px', overflowWrap: 'anywhere' }}>{c.location || '—'}</td>
                      <td style={{ padding: '9px 6px', whiteSpace: 'nowrap' }}>{c.state || '—'}</td>
                      <td style={{ padding: '9px 6px', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'inline-flex', gap: 8 }}>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingRfq({
                                id: '',
                                rfqNo: '',
                                stage: 'RFQ',
                                clientName: c.companyName,
                                jobCode: 'DOSH',
                                jobTitle: '',
                                location: c.location,
                                state: c.state,
                                personInCharge: c.name,
                                contactNumber: c.mobileNumber,
                                email: c.email,
                                introducer: '-',
                                source: 'TMSB',
                                openBy: currentUserName.split(' ')[0] || 'Leena',
                                jobStatus: 'NEW TASK',
                                priority: 'Low',
                                rfqDate: new Date().toISOString().slice(0, 10),
                                folderUrl: null,
                                unitPmt: 0,
                                unitPma: 0,
                                unitPmd: 0,
                                unitGeneral: 0,
                                unitOther: 0,
                                discountRate: 0,
                                depositRate: 0,
                                paymentStatus: null,
                                paymentDate: null,
                                introducerCommRate: 0,
                                salesCommRate: 0,
                                teamworkCommRate: 0,
                                totalQuote: 0,
                                totalCost: 0,
                                totalCommission: 0,
                                netProfit: 0,
                                details: {
                                  issues: [''],
                                  progressUpdates: [''],
                                  summaryRemarks: [''],
                                  summaryImages: [],
                                  terms: ['', '', '', '', ''],
                                  quoteItems: [
                                    { id: 'q_1', item: '', qty: 1, price: 0, day: 1 },
                                    {
                                      id: 'q_fixed_1',
                                      item: 'Accomodation & Manpower',
                                      qty: 1,
                                      price: 0,
                                      day: 1,
                                      fixed: true,
                                    },
                                    {
                                      id: 'q_fixed_2',
                                      item: 'Mob Demob & Transportation',
                                      qty: 1,
                                      price: 0,
                                      day: 1,
                                      fixed: true,
                                    },
                                  ],
                                  supplierCosts: [{ id: 's_1', item: '', qty: 1, price: 0, day: 1 }],
                                  companyCosts: [{ id: 'c_1', item: '', qty: 1, price: 0, day: 1 }],
                                },
                                updatedAt: '',
                              });
                              setModalOpen(true);
                            }}
                            style={{
                              minHeight: 36,
                              padding: '0 10px',
                              borderRadius: 8,
                              border: '1px solid var(--blue)',
                              background: '#ffffff',
                              color: 'var(--blue)',
                              fontWeight: 700,
                              fontSize: 13,
                            }}
                          >
                            + RFQ
                          </button>

                          {c.mapLink ? (
                            <a
                              href={c.mapLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="Open map"
                              style={{
                                minHeight: 36,
                                padding: '0 8px',
                                borderRadius: 8,
                                border: '1px solid var(--line)',
                                display: 'inline-flex',
                                alignItems: 'center',
                              }}
                            >
                              <ExternalLink size={14} />
                            </a>
                          ) : null}

                          {canDelete ? (
                            <button
                              type="button"
                              onClick={() => handleDeleteContact(c.id)}
                              aria-label={`Delete ${c.companyName}`}
                              style={{
                                minHeight: 36,
                                padding: '0 8px',
                                borderRadius: 8,
                                border: '1px solid #fecaca',
                                background: '#ffffff',
                                color: 'var(--red)',
                              }}
                            >
                              <Trash2 size={14} />
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* ==================== TAB 10: LISTS (MASTER LOOKUPS) ==================== */}
      {activeTab === 'LISTS' ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: 16,
          }}
        >
          {[
            { title: 'JOB CODE', items: V5_JOB_CODES },
            { title: 'SOURCE', items: V5_SOURCES },
            { title: 'OPEN BY', items: V5_OPEN_BY },
            { title: 'INTRODUCER', items: V5_INTRODUCERS },
            { title: 'STATE', items: V5_STATES },
            { title: 'JOB STATUS', items: V5_JOB_STATUSES },
          ].map((col) => (
            <div
              key={col.title}
              style={{
                background: '#ffffff',
                border: '1px solid var(--line)',
                borderRadius: 14,
                padding: 18,
              }}
            >
              <h3 style={{ margin: '0 0 12px', fontSize: 17, color: 'var(--blue)' }}>
                {col.title}
              </h3>
              <ol style={{ margin: 0, paddingLeft: 20, fontSize: 14.5, lineHeight: 1.7 }}>
                {col.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      ) : null}

      {modalOpen ? (
        <RfqSheetModal
          rfq={editingRfq && editingRfq.id ? editingRfq : null}
          prefill={editingRfq && !editingRfq.id ? editingRfq : null}
          defaultStage={defaultStageForNew}
          contacts={contacts}
          onClose={() => {
            setModalOpen(false);
            setEditingRfq(null);
          }}
          onSaved={async () => {
            setModalOpen(false);
            setEditingRfq(null);
            await refreshAll();
          }}
        />
      ) : null}
    </div>
  );
}
