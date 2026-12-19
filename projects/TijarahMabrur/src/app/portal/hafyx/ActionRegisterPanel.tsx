'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  CONTROL_STATUS_LABELS,
  CONTROL_STATUSES,
  getRiskBand,
  getRiskBandStyle,
  POP_LEVEL_LABELS,
  type ControlStatusValue,
} from '@/lib/hafyx-library';
import type { AssignableUserOption, SerializedActionItem } from '@/lib/hafyx-validation';

interface ActionRegisterPanelProps {
  assignableUsers: AssignableUserOption[];
  onRefreshAssessments: () => void;
}

export function ActionRegisterPanel({
  assignableUsers,
  onRefreshAssessments,
}: ActionRegisterPanelProps) {
  const [actions, setActions] = useState<SerializedActionItem[]>([]);
  const [users, setUsers] = useState<AssignableUserOption[]>(assignableUsers);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [ownerFilter, setOwnerFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadActions = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'ALL') params.set('status', statusFilter);
      if (ownerFilter) params.set('ownerId', ownerFilter);
      if (searchQuery.trim()) params.set('q', searchQuery.trim());

      const res = await fetch(`/api/hirarc/actions?${params.toString()}`, { cache: 'no-store' });
      const data = (await res.json()) as {
        actions?: SerializedActionItem[];
        assignableUsers?: AssignableUserOption[];
        error?: string;
      };
      if (!res.ok) {
        setErrorMsg(data.error || 'Unable to load action register');
        return;
      }
      setActions(data.actions ?? []);
      if (data.assignableUsers) setUsers(data.assignableUsers);
    } catch {
      setErrorMsg('Network error loading action register');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, ownerFilter, searchQuery]);

  useEffect(() => {
    void loadActions();
  }, [loadActions]);

  async function updateAction(
    controlId: string,
    patch: { status?: ControlStatusValue; ownerId?: string | null; dueDate?: string | null }
  ) {
    setSavingId(controlId);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/hirarc/actions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ controlId, ...patch }),
      });
      const data = (await res.json()) as { action?: SerializedActionItem; error?: string };
      if (!res.ok || !data.action) {
        setErrorMsg(data.error || 'Failed to update control action');
        return;
      }
      setActions((prev) => prev.map((a) => (a.id === controlId ? data.action! : a)));
      onRefreshAssessments();
    } catch {
      setErrorMsg('Network error updating control action');
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <h2 style={{ margin: '0 0 4px', fontSize: 26, color: 'var(--navy)' }}>
            Action Register
          </h2>
          <p style={{ margin: 0, fontSize: 16, color: 'var(--muted)' }}>
            Track POP controls, assign action owners, set due dates, and close out completed items.
          </p>
        </div>
        <button type="button" onClick={() => void loadActions()} style={secondaryBtnStyle}>
          Refresh Actions
        </button>
      </div>

      {/* Filters */}
      <div
        style={{
          ...cardStyle,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: 14,
        }}
      >
        <label style={fieldLabelStyle}>
          <span>Search Controls</span>
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Control, hazard, activity, reference..."
            style={inputStyle}
          />
        </label>

        <label style={fieldLabelStyle}>
          <span>Status</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={inputStyle}
          >
            <option value="ALL">All Statuses</option>
            {CONTROL_STATUSES.map((st) => (
              <option key={st} value={st}>
                {CONTROL_STATUS_LABELS[st]}
              </option>
            ))}
          </select>
        </label>

        <label style={fieldLabelStyle}>
          <span>Owner</span>
          <select
            value={ownerFilter}
            onChange={(e) => setOwnerFilter(e.target.value)}
            style={inputStyle}
          >
            <option value="">All Owners</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.fullName}
              </option>
            ))}
          </select>
        </label>
      </div>

      {errorMsg && (
        <div
          role="alert"
          style={{
            padding: '12px 16px',
            borderRadius: 12,
            background: '#fee2e2',
            color: '#991b1b',
            border: '1px solid #fca5a5',
            fontWeight: 600,
          }}
        >
          {errorMsg}
        </div>
      )}

      <div style={cardStyle}>
        {loading ? (
          <p style={{ margin: 0, fontSize: 16, color: 'var(--muted)' }}>
            Loading action register...
          </p>
        ) : actions.length === 0 ? (
          <p style={{ margin: 0, fontSize: 16, color: 'var(--muted)' }}>
            No control actions match the current filters.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--line)' }}>
                  <th style={thStyle}>Assessment / Activity</th>
                  <th style={thStyle}>POP Level</th>
                  <th style={thStyle}>Control Action</th>
                  <th style={thStyle}>Risk</th>
                  <th style={thStyle}>Owner</th>
                  <th style={thStyle}>Due Date</th>
                  <th style={thStyle}>Status</th>
                </tr>
              </thead>
              <tbody>
                {actions.map((item) => {
                  const band = getRiskBand(item.rmn);
                  const bandStyle = getRiskBandStyle(band);
                  const isBusy = savingId === item.id;
                  return (
                    <tr key={item.id} style={{ borderBottom: '1px solid #eef2f6' }}>
                      <td style={tdStyle}>
                        <strong>{item.assessmentReferenceNo}</strong>
                        <div style={{ fontSize: 14, color: 'var(--muted)' }}>
                          {item.activityName} · {item.hazardText}
                        </div>
                      </td>
                      <td style={tdStyle}>
                        <span
                          style={{
                            padding: '4px 10px',
                            borderRadius: 999,
                            background: '#eaf2ff',
                            color: '#0a315e',
                            fontWeight: 700,
                            fontSize: 13,
                          }}
                        >
                          {POP_LEVEL_LABELS[item.popLevel]}
                        </span>
                      </td>
                      <td style={tdStyle}>{item.description}</td>
                      <td style={tdStyle}>
                        <span
                          style={{
                            padding: '3px 9px',
                            borderRadius: 999,
                            background: bandStyle.bg,
                            color: bandStyle.color,
                            fontWeight: 700,
                            fontSize: 13,
                          }}
                        >
                          RMN {item.rmn}
                        </span>
                      </td>
                      <td style={tdStyle}>
                        <select
                          disabled={isBusy}
                          value={item.ownerId ?? ''}
                          onChange={(e) =>
                            void updateAction(item.id, { ownerId: e.target.value || null })
                          }
                          style={{ ...inputStyle, minWidth: 170 }}
                        >
                          <option value="">Unassigned</option>
                          {users.map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.fullName}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={tdStyle}>
                        <input
                          type="date"
                          disabled={isBusy}
                          value={item.dueDate ?? ''}
                          onChange={(e) =>
                            void updateAction(item.id, { dueDate: e.target.value || null })
                          }
                          style={{ ...inputStyle, minWidth: 155 }}
                        />
                      </td>
                      <td style={tdStyle}>
                        <select
                          disabled={isBusy}
                          value={item.status}
                          onChange={(e) =>
                            void updateAction(item.id, {
                              status: e.target.value as ControlStatusValue,
                            })
                          }
                          style={{ ...inputStyle, minWidth: 155 }}
                        >
                          {CONTROL_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {CONTROL_STATUS_LABELS[st]}
                            </option>
                          ))}
                        </select>
                        {item.completedAt && (
                          <div style={{ fontSize: 12, color: '#166534', marginTop: 4 }}>
                            Completed {item.completedAt.slice(0, 10)}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

const cardStyle: React.CSSProperties = {
  background: '#ffffff',
  border: '1px solid var(--line)',
  borderRadius: 16,
  padding: 20,
};

const fieldLabelStyle: React.CSSProperties = {
  display: 'grid',
  gap: 6,
  fontSize: 15,
  fontWeight: 600,
};

const inputStyle: React.CSSProperties = {
  minHeight: 44,
  padding: '6px 10px',
  borderRadius: 10,
  border: '1px solid var(--line)',
  background: '#ffffff',
  fontSize: 15,
  color: 'var(--text)',
};

const secondaryBtnStyle: React.CSSProperties = {
  minHeight: 44,
  padding: '0 16px',
  borderRadius: 10,
  border: '1px solid var(--line)',
  background: '#ffffff',
  fontWeight: 700,
  fontSize: 15,
};

const thStyle: React.CSSProperties = {
  padding: '10px 10px',
  fontSize: 14,
  color: 'var(--muted)',
};

const tdStyle: React.CSSProperties = {
  padding: '12px 10px',
  verticalAlign: 'top',
};
