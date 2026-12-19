'use client';

import { useEffect, useMemo, useState } from 'react';
import { Cog, Download, FileText, Plus, Search } from 'lucide-react';
import {
  CATEGORY_LABELS,
  MACHINE_CATEGORIES,
  type MachineCategoryValue,
  type SerializedMachine,
} from '@/lib/machinery-validation';
import { MachineryFormModal } from './MachineryFormModal';
import { MachineryDetailModal } from './MachineryDetailModal';

interface SiteOption {
  id: string;
  orgId: string;
  name: string;
}

interface OrganisationOption {
  id: string;
  name: string;
}

interface MachineryWorkspaceProps {
  initialMachines: SerializedMachine[];
  initialSites: SiteOption[];
  initialCounts: { PMT: number; PMA: number; PMD: number; total: number };
  organisations: OrganisationOption[];
  defaultOrgId: string;
  isStaff: boolean;
  canDelete: boolean;
}

type CategoryTab = MachineCategoryValue | 'ALL';

export function MachineryWorkspace({
  initialMachines,
  initialSites,
  initialCounts,
  organisations,
  defaultOrgId,
  isStaff,
  canDelete,
}: MachineryWorkspaceProps) {
  const [machines, setMachines] = useState<SerializedMachine[]>(initialMachines);
  const [sites, setSites] = useState<SiteOption[]>(initialSites);
  const [counts, setCounts] = useState(initialCounts);

  const [activeTab, setActiveTab] = useState<CategoryTab>(isStaff ? 'ALL' : 'PMT');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [orgFilter, setOrgFilter] = useState(isStaff ? '' : defaultOrgId);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingMachine, setEditingMachine] = useState<SerializedMachine | null>(null);
  const [detailMachine, setDetailMachine] = useState<SerializedMachine | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('add') === '1') {
      setEditingMachine(null);
      setFormModalOpen(true);
    }
    const viewId = params.get('view');
    if (viewId) {
      const target = initialMachines.find((m) => m.id === viewId);
      if (target) setDetailMachine(target);
    }
  }, [initialMachines]);

  const customerSummaries = useMemo(() => {
    if (!isStaff) return [];
    return organisations.map((org) => {
      const orgMachines = machines.filter((m) => m.orgId === org.id);
      return {
        id: org.id,
        name: org.name,
        total: orgMachines.length,
        pmt: orgMachines.filter((m) => m.category === 'PMT').length,
        pma: orgMachines.filter((m) => m.category === 'PMA').length,
        pmd: orgMachines.filter((m) => m.category === 'PMD').length,
        green: orgMachines.filter((m) => m.expiry.status === 'GREEN').length,
        yellow: orgMachines.filter((m) => m.expiry.status === 'YELLOW').length,
        red: orgMachines.filter((m) => m.expiry.status === 'RED').length,
      };
    });
  }, [isStaff, organisations, machines]);

  async function refreshFromServer() {
    setErrorBanner(null);
    const res = await fetch('/api/machinery', { cache: 'no-store' });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setErrorBanner(data.error || 'Failed to refresh machinery list');
      return;
    }
    const data = (await res.json()) as {
      machines: SerializedMachine[];
      sites: SiteOption[];
      counts: { PMT: number; PMA: number; PMD: number; total: number };
    };
    setMachines(data.machines);
    setSites(data.sites);
    setCounts(data.counts);

    if (detailMachine) {
      const updatedDetail = data.machines.find((m) => m.id === detailMachine.id) ?? null;
      setDetailMachine(updatedDetail);
    }
  }

  const visibleMachines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return machines.filter((m) => {
      if (isStaff && orgFilter && m.orgId !== orgFilter) return false;
      if (activeTab !== 'ALL' && m.category !== activeTab) return false;

      if (statusFilter !== 'ALL') {
        if (statusFilter === 'INACTIVE') {
          if (m.inUse) return false;
        } else if (m.expiry.status !== statusFilter) {
          return false;
        }
      }

      if (q) {
        const hay = [
          m.registrationNo,
          m.serialNo,
          m.name,
          m.machineType,
          m.maker ?? '',
          m.model ?? '',
          m.siteName ?? '',
          m.organisationName,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [machines, isStaff, orgFilter, activeTab, statusFilter, searchQuery]);

  const exportUrl = useMemo(() => {
    const params = new URLSearchParams();
    params.set('category', activeTab);
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (statusFilter !== 'ALL') params.set('status', statusFilter);
    if (isStaff && orgFilter) params.set('orgId', orgFilter);
    return `/api/machinery/export?${params.toString()}`;
  }, [activeTab, searchQuery, statusFilter, isStaff, orgFilter]);

  async function handleToggleInUse(machine: SerializedMachine) {
    setBusyId(machine.id);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/machinery/${machine.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inUse: !machine.inUse }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        machine?: SerializedMachine;
        error?: string;
      };
      if (!res.ok || !data.machine) {
        setErrorBanner(data.error || 'Could not update machine status');
        return;
      }
      setMachines((prev) => prev.map((m) => (m.id === data.machine!.id ? data.machine! : m)));
      if (detailMachine?.id === data.machine.id) {
        setDetailMachine(data.machine);
      }
    } finally {
      setBusyId(null);
    }
  }

  function getExpiryPill(machine: SerializedMachine) {
    const { status, daysRemaining } = machine.expiry;
    const label =
      status === 'GREEN'
        ? `Valid (${daysRemaining}d)`
        : status === 'YELLOW'
          ? `Due soon (${daysRemaining}d)`
          : daysRemaining === null
            ? 'No CF Date'
            : daysRemaining === 0
              ? 'Expires today'
              : `Expired (${Math.abs(daysRemaining)}d ago)`;

    const palette =
      status === 'GREEN'
        ? { bg: 'var(--green-soft)', fg: '#166534', dot: 'var(--green)' }
        : status === 'YELLOW'
          ? { bg: 'var(--yellow-soft)', fg: '#854d0e', dot: 'var(--yellow)' }
          : { bg: 'var(--red-soft)', fg: '#991b1b', dot: 'var(--red)' };

    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 7,
          padding: '5px 11px',
          borderRadius: 999,
          fontSize: 14,
          fontWeight: 700,
          background: palette.bg,
          color: palette.fg,
          whiteSpace: 'nowrap',
        }}
      >
        <span
          aria-hidden="true"
          style={{
            width: 9,
            height: 9,
            borderRadius: '50%',
            background: palette.dot,
          }}
        />
        {label}
      </span>
    );
  }

  const regColumnHeader =
    activeTab === 'ALL' ? 'Reg. No.' : CATEGORY_LABELS[activeTab].regLabel;

  return (
    <div style={{ display: 'grid', gap: 22 }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 16,
        }}
      >
        <div>
          <h1 style={{ margin: '0 0 6px', fontSize: 30, lineHeight: 1.2 }}>
            {isStaff ? 'Customer & Machinery Summary' : 'Machinery Register'}
          </h1>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 16 }}>
            {isStaff
              ? 'Overview of every client company and their registered PMT, PMA, and PMD machinery. Click a customer card to filter.'
              : 'Manage PMT, PMA, and PMD assets, check certificate expiry status, and store the 7 compliance files per machine.'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <a
            href={exportUrl}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              minHeight: 46,
              padding: '0 18px',
              borderRadius: 10,
              border: '1px solid var(--line)',
              background: '#ffffff',
              color: 'var(--text)',
              fontWeight: 700,
              fontSize: 16,
            }}
          >
            <Download size={18} />
            <span>Export CSV</span>
          </a>

          {!isStaff ? (
            <button
              type="button"
              onClick={() => {
                setEditingMachine(null);
                setFormModalOpen(true);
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
              <span>Add Machinery</span>
            </button>
          ) : null}
        </div>
      </div>

      {isStaff && customerSummaries.length > 0 ? (
        <section
          aria-label="Customer summary"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 14,
          }}
        >
          {customerSummaries.map((cust) => {
            const selected = orgFilter === cust.id;
            return (
              <button
                key={cust.id}
                type="button"
                onClick={() => setOrgFilter(selected ? '' : cust.id)}
                style={{
                  textAlign: 'left',
                  background: selected ? '#eff6ff' : '#ffffff',
                  border: selected ? '2px solid var(--blue)' : '1px solid var(--line)',
                  borderRadius: 14,
                  padding: 16,
                  display: 'grid',
                  gap: 10,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <strong style={{ fontSize: 17, color: 'var(--text)' }}>{cust.name}</strong>
                  <span
                    style={{
                      padding: '3px 10px',
                      borderRadius: 999,
                      background: selected ? 'var(--blue)' : '#edf2f7',
                      color: selected ? '#ffffff' : 'var(--text)',
                      fontSize: 14,
                      fontWeight: 700,
                    }}
                  >
                    {cust.total} units
                  </span>
                </div>
                <div style={{ fontSize: 14, color: 'var(--muted)', fontWeight: 600 }}>
                  PMT: {cust.pmt} · PMA: {cust.pma} · PMD: {cust.pmd}
                </div>
                <div style={{ display: 'flex', gap: 10, fontSize: 13.5, fontWeight: 700 }}>
                  <span style={{ color: '#166534' }}>Valid: {cust.green}</span>
                  <span style={{ color: '#854d0e' }}>Due Soon: {cust.yellow}</span>
                  <span style={{ color: '#991b1b' }}>Expired: {cust.red}</span>
                </div>
              </button>
            );
          })}
        </section>
      ) : null}

      {errorBanner ? (
        <div
          role="alert"
          style={{
            padding: '14px 18px',
            borderRadius: 12,
            background: 'var(--red-soft)',
            color: '#991b1b',
            fontSize: 16,
            fontWeight: 600,
          }}
        >
          {errorBanner}
        </div>
      ) : null}

      {/* Category Tabs */}
      <div
        role="tablist"
        aria-label="Machinery categories"
        style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}
      >
        {MACHINE_CATEGORIES.map((cat) => {
          const active = activeTab === cat;
          return (
            <button
              key={cat}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setActiveTab(cat)}
              style={{
                minHeight: 46,
                padding: '0 18px',
                borderRadius: 12,
                border: active ? '2px solid var(--blue)' : '1px solid var(--line)',
                background: active ? 'var(--blue-soft)' : '#ffffff',
                color: active ? '#0b4ec9' : 'var(--text)',
                fontWeight: 700,
                fontSize: 16,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <span>{CATEGORY_LABELS[cat].title}</span>
              <span
                style={{
                  padding: '2px 9px',
                  borderRadius: 999,
                  fontSize: 14,
                  background: active ? 'var(--blue)' : '#edf2f7',
                  color: active ? '#ffffff' : 'var(--text)',
                }}
              >
                {counts[cat]}
              </span>
            </button>
          );
        })}

        <button
          role="tab"
          aria-selected={activeTab === 'ALL'}
          type="button"
          onClick={() => setActiveTab('ALL')}
          style={{
            minHeight: 46,
            padding: '0 18px',
            borderRadius: 12,
            border: activeTab === 'ALL' ? '2px solid var(--blue)' : '1px solid var(--line)',
            background: activeTab === 'ALL' ? 'var(--blue-soft)' : '#ffffff',
            color: activeTab === 'ALL' ? '#0b4ec9' : 'var(--text)',
            fontWeight: 700,
            fontSize: 16,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <span>All</span>
          <span
            style={{
              padding: '2px 9px',
              borderRadius: 999,
              fontSize: 14,
              background: activeTab === 'ALL' ? 'var(--blue)' : '#edf2f7',
              color: activeTab === 'ALL' ? '#ffffff' : 'var(--text)',
            }}
          >
            {counts.total}
          </span>
        </button>
      </div>

      {/* Search & Filters */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid var(--line)',
          borderRadius: 16,
          padding: 18,
          display: 'grid',
          gridTemplateColumns: isStaff
            ? 'minmax(240px, 1.6fr) minmax(190px, 0.8fr) minmax(200px, 0.9fr)'
            : 'minmax(240px, 1.6fr) minmax(200px, 0.8fr)',
          gap: 12,
        }}
      >
        <div style={{ position: 'relative' }}>
          <Search
            size={19}
            style={{
              position: 'absolute',
              left: 14,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--muted)',
              pointerEvents: 'none',
            }}
          />
          <input
            type="search"
            aria-label="Search machinery"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search registration no., serial no., name, or location..."
            style={{
              width: '100%',
              minHeight: 46,
              padding: '0 14px 0 42px',
              borderRadius: 10,
              border: '1px solid var(--line)',
              fontSize: 16,
              color: 'var(--text)',
              background: '#ffffff',
            }}
          />
        </div>

        <select
          aria-label="Filter by expiry or usage status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{
            minHeight: 46,
            padding: '0 12px',
            borderRadius: 10,
            border: '1px solid var(--line)',
            fontSize: 16,
            color: 'var(--text)',
            background: '#ffffff',
          }}
        >
          <option value="ALL">All statuses</option>
          <option value="GREEN">Valid (&gt;60 days)</option>
          <option value="YELLOW">Expiring soon (1–60 days)</option>
          <option value="RED">Expired / Missing CF</option>
          <option value="INACTIVE">Not in use</option>
        </select>

        {isStaff ? (
          <select
            aria-label="Filter by client organisation"
            value={orgFilter}
            onChange={(e) => setOrgFilter(e.target.value)}
            style={{
              minHeight: 46,
              padding: '0 12px',
              borderRadius: 10,
              border: '1px solid var(--line)',
              fontSize: 16,
              color: 'var(--text)',
              background: '#ffffff',
            }}
          >
            <option value="">All client companies</option>
            {organisations.map((org) => (
              <option key={org.id} value={org.id}>
                {org.name}
              </option>
            ))}
          </select>
        ) : null}
      </div>

      {/* Machinery Table */}
      <section
        style={{
          background: '#ffffff',
          border: '1px solid var(--line)',
          borderRadius: 16,
          padding: 20,
        }}
      >
        {visibleMachines.length === 0 ? (
          <div
            style={{
              padding: '36px 20px',
              textAlign: 'center',
              border: '1px dashed var(--line)',
              borderRadius: 12,
              background: '#fbfcfe',
            }}
          >
            <p style={{ margin: '0 0 14px', fontSize: 17, fontWeight: 600 }}>
              No machinery records match the current filter.
            </p>
            {!isStaff ? (
              <button
                type="button"
                onClick={() => {
                  setEditingMachine(null);
                  setFormModalOpen(true);
                }}
                style={{
                  minHeight: 44,
                  padding: '0 18px',
                  borderRadius: 10,
                  border: '1px solid var(--line)',
                  background: '#ffffff',
                  fontWeight: 700,
                  fontSize: 16,
                }}
              >
                + Add Machinery
              </button>
            ) : null}
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--line)' }}>
                  <th style={{ padding: '12px 10px' }}>Photo</th>
                  <th style={{ padding: '12px 10px' }}>{regColumnHeader}</th>
                  <th style={{ padding: '12px 10px' }}>Machinery Name &amp; Type</th>
                  <th style={{ padding: '12px 10px' }}>Serial No.</th>
                  <th style={{ padding: '12px 10px' }}>Location</th>
                  {isStaff ? <th style={{ padding: '12px 10px' }}>Client</th> : null}
                  <th style={{ padding: '12px 10px' }}>CF Expiry</th>
                  <th style={{ padding: '12px 10px' }}>Files</th>
                  <th style={{ padding: '12px 10px' }}>Usage</th>
                  <th style={{ padding: '12px 10px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleMachines.map((m) => (
                  <tr key={m.id} style={{ borderBottom: '1px solid #edf1f5' }}>
                    <td style={{ padding: '12px 10px' }}>
                      <button
                        type="button"
                        onClick={() => setDetailMachine(m)}
                        aria-label={`View details for ${m.name}`}
                        style={{
                          width: 56,
                          height: 56,
                          padding: 0,
                          borderRadius: 10,
                          border: '1px solid var(--line)',
                          background: '#f3f6fb',
                          overflow: 'hidden',
                          display: 'grid',
                          placeItems: 'center',
                        }}
                      >
                        {m.photoUrl ? (
                          <img
                            src={m.photoUrl}
                            alt={m.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        ) : (
                          <Cog size={24} color="#64748b" />
                        )}
                      </button>
                    </td>

                    <td style={{ padding: '12px 10px', fontWeight: 700, whiteSpace: 'nowrap' }}>
                      {activeTab === 'ALL' ? `${m.category} · ${m.registrationNo}` : m.registrationNo}
                    </td>

                    <td style={{ padding: '12px 10px' }}>
                      <div style={{ fontWeight: 700, fontSize: 16 }}>{m.name}</div>
                      <div style={{ color: 'var(--muted)', fontSize: 15 }}>{m.machineType}</div>
                    </td>

                    <td style={{ padding: '12px 10px', whiteSpace: 'nowrap' }}>{m.serialNo}</td>
                    <td style={{ padding: '12px 10px' }}>{m.siteName ?? '—'}</td>
                    {isStaff ? (
                      <td style={{ padding: '12px 10px' }}>{m.organisationName}</td>
                    ) : null}

                    <td style={{ padding: '12px 10px' }}>
                      <div style={{ marginBottom: 4, fontWeight: 600 }}>
                        {m.cfExpiryDate ?? 'Not set'}
                      </div>
                      {getExpiryPill(m)}
                    </td>

                    <td style={{ padding: '12px 10px', whiteSpace: 'nowrap' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          fontWeight: 600,
                        }}
                      >
                        <FileText size={16} color="var(--muted)" />
                        <span>{m.documents.length}</span>
                      </span>
                    </td>

                    <td style={{ padding: '12px 10px' }}>
                      <button
                        type="button"
                        disabled={busyId === m.id}
                        onClick={() => handleToggleInUse(m)}
                        style={{
                          minHeight: 44,
                          padding: '0 14px',
                          borderRadius: 10,
                          border: '1px solid var(--line)',
                          background: m.inUse ? '#ecfdf5' : '#f8fafc',
                          color: m.inUse ? '#166534' : 'var(--muted)',
                          fontWeight: 700,
                          fontSize: 15,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {m.inUse ? 'In Use' : 'Not in Use'}
                      </button>
                    </td>

                    <td style={{ padding: '12px 10px' }}>
                      <button
                        type="button"
                        onClick={() => setDetailMachine(m)}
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
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {formModalOpen ? (
        <MachineryFormModal
          machine={editingMachine}
          defaultCategory={activeTab === 'ALL' ? 'PMT' : activeTab}
          organisations={organisations}
          defaultOrgId={orgFilter || defaultOrgId}
          sites={sites}
          isStaff={isStaff}
          onClose={() => {
            setFormModalOpen(false);
            setEditingMachine(null);
          }}
          onSaved={async () => {
            setFormModalOpen(false);
            setEditingMachine(null);
            await refreshFromServer();
          }}
        />
      ) : null}

      {detailMachine ? (
        <MachineryDetailModal
          machine={detailMachine}
          canDelete={canDelete}
          onClose={() => setDetailMachine(null)}
          onEdit={() => {
            setEditingMachine(detailMachine);
            setDetailMachine(null);
            setFormModalOpen(true);
          }}
          onUpdated={async () => {
            await refreshFromServer();
          }}
          onDeleted={async () => {
            setDetailMachine(null);
            await refreshFromServer();
          }}
        />
      ) : null}
    </div>
  );
}
