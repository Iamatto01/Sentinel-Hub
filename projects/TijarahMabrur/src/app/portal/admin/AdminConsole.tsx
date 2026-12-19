'use client';

import { useMemo, useState } from 'react';
import { Building2, ClipboardList, Inbox, Plus, RefreshCw, ShieldCheck, Users } from 'lucide-react';
import {
  CLIENT_ROLES,
  CONTRACT_STATUSES,
  LEAD_STATUSES,
  STAFF_ROLES,
  type ClientRoleValue,
  type ContractStatusValue,
  type LeadStatusValue,
  type SerializedAdminOrganisation,
  type SerializedAdminUser,
  type SerializedAuditLog,
  type SerializedLead,
  type StaffRoleValue,
} from '@/lib/training-validation';

interface AdminConsoleProps {
  initialOrganisations: SerializedAdminOrganisation[];
  initialUsers: SerializedAdminUser[];
  initialLeads: SerializedLead[];
  initialAuditLogs: SerializedAuditLog[];
  currentStaffRole: StaffRoleValue;
}

type AdminTab = 'clients' | 'users' | 'leads' | 'audit';

function formatDateTime(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-MY', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDateOnly(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-MY', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function AdminConsole({
  initialOrganisations,
  initialUsers,
  initialLeads,
  initialAuditLogs,
  currentStaffRole,
}: AdminConsoleProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('clients');
  const [organisations, setOrganisations] =
    useState<SerializedAdminOrganisation[]>(initialOrganisations);
  const [users, setUsers] = useState<SerializedAdminUser[]>(initialUsers);
  const [leads, setLeads] = useState<SerializedLead[]>(initialLeads);
  const [auditLogs, setAuditLogs] = useState<SerializedAuditLog[]>(initialAuditLogs);

  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  // Create Organisation modal state
  const [orgModalOpen, setOrgModalOpen] = useState(false);
  const [orgName, setOrgName] = useState('');
  const [orgSsmNo, setOrgSsmNo] = useState('');
  const [orgAddress, setOrgAddress] = useState('');
  const [orgContractStatus, setOrgContractStatus] = useState<ContractStatusValue>('ACTIVE');
  const [orgContractExpiry, setOrgContractExpiry] = useState('');
  const [orgSiteName, setOrgSiteName] = useState('');
  const [orgSiteAddress, setOrgSiteAddress] = useState('');

  // Create User modal state
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [userFullName, setUserFullName] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [userStaffRole, setUserStaffRole] = useState<StaffRoleValue>('NONE');
  const [userOrgId, setUserOrgId] = useState('');
  const [userClientRole, setUserClientRole] = useState<ClientRoleValue>('CLIENT_USER');

  // Filters
  const [leadStatusFilter, setLeadStatusFilter] = useState<string>('ALL');
  const [auditSearch, setAuditSearch] = useState('');

  async function refreshOrganisations() {
    const res = await fetch('/api/admin/organisations', { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as { organisations: SerializedAdminOrganisation[] };
      setOrganisations(data.organisations);
    }
  }

  async function refreshUsers() {
    const res = await fetch('/api/admin/users', { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as { users: SerializedAdminUser[] };
      setUsers(data.users);
    }
  }

  async function refreshLeads() {
    const res = await fetch('/api/admin/leads', { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as { leads: SerializedLead[] };
      setLeads(data.leads);
    }
  }

  async function refreshAudit() {
    const res = await fetch('/api/admin/audit?limit=150', { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as { logs: SerializedAuditLog[] };
      setAuditLogs(data.logs);
    }
  }

  async function handleCreateOrganisation(e: React.FormEvent) {
    e.preventDefault();
    setBusyKey('create-org');
    setErrorBanner(null);
    setSuccessBanner(null);

    try {
      const res = await fetch('/api/admin/organisations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: orgName,
          ssmNo: orgSsmNo || undefined,
          address: orgAddress || undefined,
          contractStatus: orgContractStatus,
          contractExpiry: orgContractExpiry || undefined,
          initialSiteName: orgSiteName || undefined,
          initialSiteAddress: orgSiteAddress || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        organisation?: SerializedAdminOrganisation;
      };
      if (!res.ok || !data.organisation) {
        setErrorBanner(data.error || 'Unable to create organisation');
        return;
      }
      setOrgModalOpen(false);
      setOrgName('');
      setOrgSsmNo('');
      setOrgAddress('');
      setOrgContractStatus('ACTIVE');
      setOrgContractExpiry('');
      setOrgSiteName('');
      setOrgSiteAddress('');
      setSuccessBanner(`Created client organisation "${data.organisation.name}".`);
      await Promise.all([refreshOrganisations(), refreshAudit()]);
    } finally {
      setBusyKey(null);
    }
  }

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setBusyKey('create-user');
    setErrorBanner(null);
    setSuccessBanner(null);

    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userEmail,
          fullName: userFullName,
          phone: userPhone || undefined,
          password: userPassword,
          staffRole: userStaffRole,
          orgId: userOrgId || undefined,
          clientRole: userClientRole,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        user?: SerializedAdminUser;
      };
      if (!res.ok || !data.user) {
        setErrorBanner(data.error || 'Unable to create user');
        return;
      }
      setUserModalOpen(false);
      setUserEmail('');
      setUserFullName('');
      setUserPhone('');
      setUserPassword('');
      setUserStaffRole('NONE');
      setUserOrgId('');
      setUserClientRole('CLIENT_USER');
      setSuccessBanner(`Created user account for ${data.user.email}.`);
      await Promise.all([refreshUsers(), refreshOrganisations(), refreshAudit()]);
    } finally {
      setBusyKey(null);
    }
  }

  async function handleLeadStatusChange(leadId: string, nextStatus: LeadStatusValue) {
    setBusyKey(`lead-${leadId}`);
    setErrorBanner(null);
    setSuccessBanner(null);

    try {
      const res = await fetch('/api/admin/leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: leadId, status: nextStatus }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorBanner(data.error || 'Unable to update lead status');
        return;
      }
      await Promise.all([refreshLeads(), refreshAudit()]);
    } finally {
      setBusyKey(null);
    }
  }

  async function handleDeleteLead(leadId: string, contactName: string) {
    if (!window.confirm(`Delete lead from ${contactName}? This cannot be undone.`)) return;
    setBusyKey(`lead-${leadId}`);
    setErrorBanner(null);
    setSuccessBanner(null);
    try {
      const res = await fetch(`/api/admin/leads/${leadId}`, { method: 'DELETE' });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorBanner(data.error || 'Unable to delete lead');
        return;
      }
      await Promise.all([refreshLeads(), refreshAudit()]);
      setSuccessBanner(`Deleted lead from ${contactName}.`);
    } finally {
      setBusyKey(null);
    }
  }

  const filteredLeads = useMemo(() => {
    if (leadStatusFilter === 'ALL') return leads;
    return leads.filter((l) => l.status === leadStatusFilter);
  }, [leads, leadStatusFilter]);

  const filteredAuditLogs = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    if (!q) return auditLogs;
    return auditLogs.filter(
      (log) =>
        log.action.toLowerCase().includes(q) ||
        log.entityType.toLowerCase().includes(q) ||
        (log.actor?.email ?? '').toLowerCase().includes(q) ||
        (log.actor?.fullName ?? '').toLowerCase().includes(q) ||
        (log.organisation?.name ?? '').toLowerCase().includes(q)
    );
  }, [auditLogs, auditSearch]);

  const selectableStaffRoles = STAFF_ROLES.filter(
    (role) => role !== 'SUPER_ADMIN' || currentStaffRole === 'SUPER_ADMIN'
  );

  const inputStyle: React.CSSProperties = {
    width: '100%',
    minHeight: 44,
    padding: '8px 12px',
    borderRadius: 10,
    border: '1px solid var(--line)',
    background: '#ffffff',
    fontSize: 16,
    color: 'var(--text)',
  };

  const leadBadgeStyle = (status: string): React.CSSProperties => {
    if (status === 'QUALIFIED') return { background: 'var(--green-soft)', color: '#166534' };
    if (status === 'CONTACTED') return { background: 'var(--blue-soft)', color: '#1e40af' };
    if (status === 'CLOSED') return { background: '#f1f5f9', color: '#475569' };
    return { background: 'var(--yellow-soft)', color: '#854d0e' };
  };

  return (
    <div style={{ display: 'grid', gap: 22 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--blue)', fontWeight: 700, fontSize: 14 }}>
            <ShieldCheck size={18} />
            <span>TMSB Administration ({currentStaffRole})</span>
          </div>
          <h1 style={{ margin: '4px 0 6px', fontSize: 30, lineHeight: 1.2 }}>Admin Console</h1>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 16 }}>
            Manage client organisations, invite-only user access, inbound leads, and security audit trails.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setOrgModalOpen(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              minHeight: 44,
              padding: '0 16px',
              borderRadius: 10,
              border: '1px solid var(--line)',
              background: '#ffffff',
              fontWeight: 700,
              fontSize: 15,
            }}
          >
            <Plus size={17} />
            <span>New Client Org</span>
          </button>
          <button
            type="button"
            onClick={() => setUserModalOpen(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              minHeight: 44,
              padding: '0 16px',
              borderRadius: 10,
              border: 'none',
              background: 'var(--blue)',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: 15,
            }}
          >
            <Plus size={17} />
            <span>Invite / Create User</span>
          </button>
        </div>
      </div>

      {errorBanner && (
        <div
          role="alert"
          style={{
            background: 'var(--red-soft)',
            color: '#991b1b',
            borderRadius: 12,
            padding: '12px 16px',
            fontWeight: 600,
          }}
        >
          {errorBanner}
        </div>
      )}

      {successBanner && (
        <div
          role="status"
          style={{
            background: 'var(--green-soft)',
            color: '#166534',
            borderRadius: 12,
            padding: '12px 16px',
            fontWeight: 600,
          }}
        >
          {successBanner}
        </div>
      )}

      <div
        role="tablist"
        aria-label="Admin Console Sections"
        style={{ display: 'flex', gap: 10, flexWrap: 'wrap', borderBottom: '1px solid var(--line)', paddingBottom: 12 }}
      >
        {(
          [
            { key: 'clients', label: `Clients (${organisations.length})`, icon: Building2 },
            { key: 'users', label: `Users (${users.length})`, icon: Users },
            { key: 'leads', label: `Leads Inbox (${leads.length})`, icon: Inbox },
            { key: 'audit', label: `Audit Log (${auditLogs.length})`, icon: ClipboardList },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.key)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                minHeight: 44,
                padding: '0 18px',
                borderRadius: 10,
                border: '1px solid var(--line)',
                background: active ? 'var(--navy)' : '#ffffff',
                color: active ? '#ffffff' : 'var(--text)',
                fontWeight: 700,
                fontSize: 15,
              }}
            >
              <Icon size={17} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* CLIENTS TAB */}
      {activeTab === 'clients' && (
        <section
          style={{
            background: '#ffffff',
            border: '1px solid var(--line)',
            borderRadius: 16,
            padding: 22,
          }}
        >
          {organisations.length === 0 ? (
            <p style={{ margin: 0, color: 'var(--muted)' }}>No client organisations found.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--line)' }}>
                    <th style={{ padding: '10px 8px' }}>Organisation</th>
                    <th style={{ padding: '10px 8px' }}>SSM No.</th>
                    <th style={{ padding: '10px 8px' }}>Sites</th>
                    <th style={{ padding: '10px 8px' }}>Contract</th>
                    <th style={{ padding: '10px 8px' }}>Usage</th>
                  </tr>
                </thead>
                <tbody>
                  {organisations.map((org) => (
                    <tr key={org.id} style={{ borderBottom: '1px solid #edf1f5' }}>
                      <td style={{ padding: '12px 8px' }}>
                        <div style={{ fontWeight: 700 }}>{org.name}</div>
                        {org.address && (
                          <div style={{ fontSize: 13, color: 'var(--muted)' }}>{org.address}</div>
                        )}
                      </td>
                      <td style={{ padding: '12px 8px' }}>{org.ssmNo ?? '—'}</td>
                      <td style={{ padding: '12px 8px' }}>
                        {org.sites.length === 0
                          ? 'No sites'
                          : org.sites.map((s) => s.name).join(', ')}
                      </td>
                      <td style={{ padding: '12px 8px' }}>
                        <span
                          style={{
                            padding: '3px 10px',
                            borderRadius: 999,
                            fontWeight: 700,
                            fontSize: 13,
                            background:
                              org.contractStatus === 'ACTIVE'
                                ? 'var(--green-soft)'
                                : 'var(--yellow-soft)',
                            color: org.contractStatus === 'ACTIVE' ? '#166534' : '#854d0e',
                          }}
                        >
                          {org.contractStatus}
                        </span>
                        <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>
                          Exp: {formatDateOnly(org.contractExpiry)}
                        </div>
                      </td>
                      <td style={{ padding: '12px 8px', fontSize: 14, color: 'var(--muted)' }}>
                        {org.counts.memberships} users · {org.counts.machines} machines ·{' '}
                        {org.counts.jobs} jobs · {org.counts.assessments} HIRARC
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* USERS TAB */}
      {activeTab === 'users' && (
        <section
          style={{
            background: '#ffffff',
            border: '1px solid var(--line)',
            borderRadius: 16,
            padding: 22,
          }}
        >
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--line)' }}>
                  <th style={{ padding: '10px 8px' }}>Name &amp; Email</th>
                  <th style={{ padding: '10px 8px' }}>Staff Role</th>
                  <th style={{ padding: '10px 8px' }}>Client Memberships</th>
                  <th style={{ padding: '10px 8px' }}>Security</th>
                  <th style={{ padding: '10px 8px' }}>Last Login</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} style={{ borderBottom: '1px solid #edf1f5' }}>
                    <td style={{ padding: '12px 8px' }}>
                      <div style={{ fontWeight: 700 }}>{u.fullName}</div>
                      <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                        {u.email}
                        {u.phone ? ` · ${u.phone}` : ''}
                      </div>
                    </td>
                    <td style={{ padding: '12px 8px' }}>
                      <span
                        style={{
                          padding: '3px 10px',
                          borderRadius: 999,
                          fontWeight: 700,
                          fontSize: 13,
                          background: u.staffRole === 'NONE' ? '#f1f5f9' : 'var(--blue-soft)',
                          color: u.staffRole === 'NONE' ? '#475569' : '#1e40af',
                        }}
                      >
                        {u.staffRole}
                      </span>
                    </td>
                    <td style={{ padding: '12px 8px' }}>
                      {u.memberships.length === 0 ? (
                        <span style={{ color: 'var(--muted)' }}>—</span>
                      ) : (
                        u.memberships.map((m) => (
                          <div key={m.id} style={{ fontSize: 14 }}>
                            {m.orgName} ({m.role})
                          </div>
                        ))
                      )}
                    </td>
                    <td style={{ padding: '12px 8px', fontSize: 14 }}>
                      <span style={{ fontWeight: 600, color: u.isActive ? '#166534' : '#991b1b' }}>
                        {u.isActive ? 'Active' : 'Disabled'}
                      </span>
                      {' · '}
                      <span style={{ color: 'var(--muted)' }}>
                        {u.totpEnabled ? '2FA On' : '2FA Off'}
                      </span>
                    </td>
                    <td style={{ padding: '12px 8px', fontSize: 14, color: 'var(--muted)' }}>
                      {formatDateTime(u.lastLoginAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* LEADS INBOX TAB */}
      {activeTab === 'leads' && (
        <section
          style={{
            background: '#ffffff',
            border: '1px solid var(--line)',
            borderRadius: 16,
            padding: 22,
            display: 'grid',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {(['ALL', ...LEAD_STATUSES] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setLeadStatusFilter(status)}
                  style={{
                    minHeight: 40,
                    padding: '0 14px',
                    borderRadius: 999,
                    border: '1px solid var(--line)',
                    background: leadStatusFilter === status ? 'var(--blue)' : '#ffffff',
                    color: leadStatusFilter === status ? '#ffffff' : 'var(--text)',
                    fontWeight: 600,
                    fontSize: 14,
                  }}
                >
                  {status}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={refreshLeads}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                minHeight: 40,
                padding: '0 14px',
                borderRadius: 8,
                border: '1px solid var(--line)',
                background: '#ffffff',
                fontWeight: 600,
              }}
            >
              <RefreshCw size={15} />
              <span>Refresh</span>
            </button>
          </div>

          {filteredLeads.length === 0 ? (
            <p style={{ margin: 0, color: 'var(--muted)' }}>No leads in this view.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--line)' }}>
                    <th style={{ padding: '10px 8px' }}>Contact</th>
                    <th style={{ padding: '10px 8px' }}>Company &amp; Source</th>
                    <th style={{ padding: '10px 8px' }}>Enquiry Message</th>
                    <th style={{ padding: '10px 8px' }}>Received</th>
                    <th style={{ padding: '10px 8px' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLeads.map((lead) => (
                    <tr key={lead.id} style={{ borderBottom: '1px solid #edf1f5' }}>
                      <td style={{ padding: '12px 8px' }}>
                        <div style={{ fontWeight: 700 }}>{lead.contactName}</div>
                        <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                          {lead.email}
                          {lead.phone ? ` · ${lead.phone}` : ''}
                        </div>
                      </td>
                      <td style={{ padding: '12px 8px' }}>
                        <div>{lead.companyName ?? '—'}</div>
                        <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                          Source: {lead.source}
                          {lead.position ? ` · ${lead.position}` : ''}
                        </div>
                      </td>
                      <td style={{ padding: '12px 8px', maxWidth: 320 }}>
                        {lead.message || '—'}
                      </td>
                      <td style={{ padding: '12px 8px', fontSize: 14, color: 'var(--muted)' }}>
                        {formatDateTime(lead.createdAt)}
                      </td>
                      <td style={{ padding: '12px 8px' }}>
                        <select
                          aria-label={`Lead status for ${lead.contactName}`}
                          disabled={busyKey === `lead-${lead.id}`}
                          value={lead.status}
                          onChange={(e) =>
                            handleLeadStatusChange(lead.id, e.target.value as LeadStatusValue)
                          }
                          style={{
                            minHeight: 40,
                            padding: '4px 10px',
                            borderRadius: 8,
                            border: '1px solid var(--line)',
                            fontWeight: 700,
                            fontSize: 14,
                            ...leadBadgeStyle(lead.status),
                          }}
                        >
                          {LEAD_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          disabled={busyKey === `lead-${lead.id}`}
                          onClick={() => handleDeleteLead(lead.id, lead.contactName)}
                          style={{
                            marginLeft: 8,
                            minHeight: 40,
                            padding: '4px 12px',
                            borderRadius: 8,
                            border: '1px solid var(--red)',
                            background: '#ffffff',
                            color: 'var(--red)',
                            fontWeight: 700,
                            fontSize: 14,
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* AUDIT LOG TAB */}
      {activeTab === 'audit' && (
        <section
          style={{
            background: '#ffffff',
            border: '1px solid var(--line)',
            borderRadius: 16,
            padding: 22,
            display: 'grid',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <input
              type="search"
              placeholder="Filter by action, entity, actor email, or organisation..."
              value={auditSearch}
              onChange={(e) => setAuditSearch(e.target.value)}
              style={{ ...inputStyle, maxWidth: 420 }}
            />
            <button
              type="button"
              onClick={refreshAudit}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                minHeight: 44,
                padding: '0 14px',
                borderRadius: 8,
                border: '1px solid var(--line)',
                background: '#ffffff',
                fontWeight: 600,
              }}
            >
              <RefreshCw size={15} />
              <span>Refresh</span>
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--line)' }}>
                  <th style={{ padding: '10px 8px' }}>Timestamp</th>
                  <th style={{ padding: '10px 8px' }}>Action</th>
                  <th style={{ padding: '10px 8px' }}>Entity</th>
                  <th style={{ padding: '10px 8px' }}>Actor</th>
                  <th style={{ padding: '10px 8px' }}>Organisation</th>
                  <th style={{ padding: '10px 8px' }}>IP</th>
                </tr>
              </thead>
              <tbody>
                {filteredAuditLogs.map((log) => (
                  <tr key={log.id} style={{ borderBottom: '1px solid #edf1f5' }}>
                    <td style={{ padding: '10px 8px', whiteSpace: 'nowrap', color: 'var(--muted)' }}>
                      {formatDateTime(log.createdAt)}
                    </td>
                    <td style={{ padding: '10px 8px', fontWeight: 700 }}>{log.action}</td>
                    <td style={{ padding: '10px 8px' }}>
                      {log.entityType}
                      {log.entityId ? (
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>{log.entityId}</div>
                      ) : null}
                    </td>
                    <td style={{ padding: '10px 8px' }}>
                      {log.actor ? (
                        <>
                          <div style={{ fontWeight: 600 }}>{log.actor.fullName}</div>
                          <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                            {log.actor.email}
                          </div>
                        </>
                      ) : (
                        <span style={{ color: 'var(--muted)' }}>Public / System</span>
                      )}
                    </td>
                    <td style={{ padding: '10px 8px' }}>
                      {log.organisation?.name ?? '—'}
                    </td>
                    <td style={{ padding: '10px 8px', color: 'var(--muted)' }}>
                      {log.ipAddress ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Create Organisation Modal */}
      {orgModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Create Client Organisation"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(7, 28, 55, 0.55)',
            display: 'grid',
            placeItems: 'center',
            padding: 20,
            zIndex: 50,
          }}
        >
          <form
            onSubmit={handleCreateOrganisation}
            style={{
              width: '100%',
              maxWidth: 560,
              background: '#ffffff',
              borderRadius: 16,
              padding: 24,
              display: 'grid',
              gap: 12,
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: 22 }}>Create Client Organisation</h2>
              <button
                type="button"
                onClick={() => setOrgModalOpen(false)}
                style={{
                  minHeight: 40,
                  padding: '0 12px',
                  borderRadius: 8,
                  border: '1px solid var(--line)',
                  background: '#ffffff',
                }}
              >
                Close
              </button>
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                Organisation Name
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder="e.g. Petronas Chemicals Sdn Bhd"
                style={inputStyle}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                  SSM Registration No.
                </label>
                <input
                  type="text"
                  value={orgSsmNo}
                  onChange={(e) => setOrgSsmNo(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                  Contract Status
                </label>
                <select
                  value={orgContractStatus}
                  onChange={(e) => setOrgContractStatus(e.target.value as ContractStatusValue)}
                  style={inputStyle}
                >
                  {CONTRACT_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                Contract Expiry Date (optional)
              </label>
              <input
                type="date"
                value={orgContractExpiry}
                onChange={(e) => setOrgContractExpiry(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                Registered Address (optional)
              </label>
              <input
                type="text"
                value={orgAddress}
                onChange={(e) => setOrgAddress(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div
              style={{
                borderTop: '1px solid var(--line)',
                paddingTop: 12,
                display: 'grid',
                gap: 10,
              }}
            >
              <strong style={{ fontSize: 15 }}>Initial Site / Plant (optional)</strong>
              <input
                type="text"
                placeholder="Site Name (e.g. Shah Alam Plant 1)"
                value={orgSiteName}
                onChange={(e) => setOrgSiteName(e.target.value)}
                style={inputStyle}
              />
              <input
                type="text"
                placeholder="Site Address"
                value={orgSiteAddress}
                onChange={(e) => setOrgSiteAddress(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
              <button
                type="button"
                onClick={() => setOrgModalOpen(false)}
                style={{
                  minHeight: 44,
                  padding: '0 16px',
                  borderRadius: 10,
                  border: '1px solid var(--line)',
                  background: '#ffffff',
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyKey === 'create-org'}
                style={{
                  minHeight: 44,
                  padding: '0 20px',
                  borderRadius: 10,
                  border: 'none',
                  background: 'var(--blue)',
                  color: '#ffffff',
                  fontWeight: 700,
                }}
              >
                {busyKey === 'create-org' ? 'Creating...' : 'Create Organisation'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Invite / Create User Modal */}
      {userModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Invite / Create User"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(7, 28, 55, 0.55)',
            display: 'grid',
            placeItems: 'center',
            padding: 20,
            zIndex: 50,
          }}
        >
          <form
            onSubmit={handleCreateUser}
            style={{
              width: '100%',
              maxWidth: 560,
              background: '#ffffff',
              borderRadius: 16,
              padding: 24,
              display: 'grid',
              gap: 12,
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: 22 }}>Invite / Create Portal User</h2>
              <button
                type="button"
                onClick={() => setUserModalOpen(false)}
                style={{
                  minHeight: 40,
                  padding: '0 12px',
                  borderRadius: 8,
                  border: '1px solid var(--line)',
                  background: '#ffffff',
                }}
              >
                Close
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={userFullName}
                  onChange={(e) => setUserFullName(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                  Phone (optional)
                </label>
                <input
                  type="tel"
                  value={userPhone}
                  onChange={(e) => setUserPhone(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                  Temporary Password (min 10 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={10}
                  value={userPassword}
                  onChange={(e) => setUserPassword(e.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                TMSB Staff Role
              </label>
              <select
                value={userStaffRole}
                onChange={(e) => setUserStaffRole(e.target.value as StaffRoleValue)}
                style={inputStyle}
              >
                {selectableStaffRoles.map((role) => (
                  <option key={role} value={role}>
                    {role === 'NONE' ? 'NONE (Client Portal User)' : role}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                  Assign Client Organisation (optional)
                </label>
                <select
                  value={userOrgId}
                  onChange={(e) => setUserOrgId(e.target.value)}
                  style={inputStyle}
                >
                  <option value="">No organisation membership</option>
                  {organisations.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                  Client Role
                </label>
                <select
                  disabled={!userOrgId}
                  value={userClientRole}
                  onChange={(e) => setUserClientRole(e.target.value as ClientRoleValue)}
                  style={inputStyle}
                >
                  {CLIENT_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
              <button
                type="button"
                onClick={() => setUserModalOpen(false)}
                style={{
                  minHeight: 44,
                  padding: '0 16px',
                  borderRadius: 10,
                  border: '1px solid var(--line)',
                  background: '#ffffff',
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyKey === 'create-user'}
                style={{
                  minHeight: 44,
                  padding: '0 20px',
                  borderRadius: 10,
                  border: 'none',
                  background: 'var(--blue)',
                  color: '#ffffff',
                  fontWeight: 700,
                }}
              >
                {busyKey === 'create-user' ? 'Creating...' : 'Create User'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
