'use client';

import { useState } from 'react';
import { buildSwpDocumentData } from '@/lib/hafyx-library';
import type { SerializedAssessment } from '@/lib/hafyx-validation';
import { Printer, RefreshCw } from 'lucide-react';

interface SwpGeneratorPanelProps {
  assessment: SerializedAssessment | null;
  selectedActivityId: string | null;
  onSelectActivity: (activityId: string) => void;
  onAssessmentUpdated: (assessment: SerializedAssessment) => void;
  onNewAssessment?: () => void;
  onBrowseAssessments?: () => void;
  onOpenRisk?: () => void;
  onLoadDemo?: () => void;
  hasAssessments?: boolean;
}

export function SwpGeneratorPanel({
  assessment,
  selectedActivityId,
  onSelectActivity,
  onAssessmentUpdated,
  onNewAssessment,
  onBrowseAssessments,
  onOpenRisk,
  onLoadDemo,
  hasAssessments = false,
}: SwpGeneratorPanelProps) {
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!assessment) {
    return (
      <div style={cardStyle}>
        <h2 style={{ margin: '0 0 8px', fontSize: 22, color: 'var(--navy)' }}>SWP Generator</h2>
        <p style={{ margin: '0 0 18px', fontSize: 16, color: 'var(--muted)' }}>
          Select or create an assessment first to generate a 19-section DOSH-aligned Safe Work Procedure.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {onNewAssessment ? (
            <button
              type="button"
              onClick={onNewAssessment}
              style={{
                minHeight: 44,
                padding: '0 18px',
                borderRadius: 10,
                border: 'none',
                background: 'var(--blue)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: 15,
                cursor: 'pointer',
              }}
            >
              ＋ Start New Assessment
            </button>
          ) : null}
          {hasAssessments && onBrowseAssessments ? (
            <button
              type="button"
              onClick={onBrowseAssessments}
              style={{
                minHeight: 44,
                padding: '0 18px',
                borderRadius: 10,
                border: '1px solid var(--line)',
                background: '#ffffff',
                color: 'var(--navy)',
                fontWeight: 700,
                fontSize: 15,
                cursor: 'pointer',
              }}
            >
              Select from My Assessments
            </button>
          ) : null}
          {!hasAssessments && onLoadDemo ? (
            <button
              type="button"
              onClick={onLoadDemo}
              style={{
                minHeight: 44,
                padding: '0 18px',
                borderRadius: 10,
                border: '1px solid var(--line)',
                background: '#ffffff',
                color: 'var(--navy)',
                fontWeight: 700,
                fontSize: 15,
                cursor: 'pointer',
              }}
            >
              ★ Load Complete Demo
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  const activeActivity =
    assessment.activities.find((a) => a.id === selectedActivityId) ??
    assessment.activities[0] ??
    null;

  if (!activeActivity) {
    return (
      <div style={cardStyle}>
        <h2 style={{ margin: '0 0 8px', fontSize: 22, color: 'var(--navy)' }}>SWP Generator</h2>
        <p style={{ margin: '0 0 18px', fontSize: 16, color: 'var(--muted)' }}>
          Add at least one activity in the Risk Assessment wizard before generating an SWP.
        </p>
        {onOpenRisk ? (
          <button
            type="button"
            onClick={onOpenRisk}
            style={{
              minHeight: 44,
              padding: '0 18px',
              borderRadius: 10,
              border: 'none',
              background: 'var(--blue)',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: 15,
              cursor: 'pointer',
            }}
          >
            Open Risk Assessment
          </button>
        ) : null}
      </div>
    );
  }

  const reviewerStep = [...assessment.approvalSteps]
    .reverse()
    .find((s) => s.stage === 'REVIEWER' && s.decision === 'APPROVED');
  const approverStep = [...assessment.approvalSteps]
    .reverse()
    .find((s) => s.stage === 'APPROVER' && s.decision === 'APPROVED');

  const swpDoc = buildSwpDocumentData(
    {
      referenceNo: assessment.referenceNo,
      revision: assessment.revision,
      status: assessment.status,
      processName: assessment.processName,
      department: assessment.department,
      location: assessment.location,
      assessmentDate: assessment.assessmentDate,
      assessorName: assessment.assessorName,
      reviewerName: reviewerStep?.actorName ?? null,
      approverName: approverStep?.actorName ?? null,
      equipmentList: assessment.equipmentList,
    },
    {
      id: activeActivity.id,
      name: activeActivity.name,
      equipment: activeActivity.equipment,
      naCategories: activeActivity.naCategories,
      hazards: activeActivity.hazards.map((h) => ({
        category: h.category,
        hazardText: h.hazardText,
        eventText: h.eventText,
        consequenceText: h.consequenceText,
        existingControl: h.existingControl,
        likelihood: h.likelihood,
        severity: h.severity,
        rmn: h.rmn,
        residualL: h.residualL,
        residualS: h.residualS,
        residualRmn: h.residualRmn,
        controls: h.controls.map((c) => ({
          popLevel: c.popLevel,
          description: c.description,
          status: c.status,
        })),
      })),
    }
  );

  async function saveSnapshot() {
    if (!assessment || !activeActivity) return;
    setSaving(true);
    setBanner(null);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/hirarc/assessments/${assessment.id}/swp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activityId: activeActivity.id }),
      });
      const data = (await res.json()) as { assessment?: SerializedAssessment; error?: string };
      if (!res.ok || !data.assessment) {
        setErrorMsg(data.error || 'Failed to save SWP snapshot');
        return;
      }
      onAssessmentUpdated(data.assessment);
      setBanner('19-section SWP snapshot saved to PostgreSQL.');
    } catch {
      setErrorMsg('Network error saving SWP snapshot');
    } finally {
      setSaving(false);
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
            SWP Generator (19 Sections)
          </h2>
          <p style={{ margin: 0, fontSize: 16, color: 'var(--muted)' }}>
            DOSH-aligned Safe Work Procedure generated dynamically from {assessment.referenceNo}.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            disabled={saving}
            onClick={() => void saveSnapshot()}
            style={primaryBtnStyle}
          >
            <RefreshCw size={18} />
            {saving ? 'Saving SWP…' : 'Save SWP Snapshot'}
          </button>
          <a
            href={`/api/hirarc/assessments/${assessment.id}/export?format=print&activityId=${encodeURIComponent(activeActivity.id)}`}
            target="_blank"
            rel="noopener noreferrer"
            style={secondaryLinkStyle}
          >
            <Printer size={18} />
            Print / PDF View
          </a>
        </div>
      </div>

      {/* Activity Switcher */}
      <div style={{ ...cardStyle, display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
        <label style={{ display: 'grid', gap: 6, fontSize: 15, fontWeight: 700, flex: '1 1 280px' }}>
          <span>Select Activity for SWP</span>
          <select
            value={activeActivity.id}
            onChange={(e) => onSelectActivity(e.target.value)}
            style={inputStyle}
          >
            {assessment.activities.map((act) => (
              <option key={act.id} value={act.id}>
                {act.seq}. {act.name}
              </option>
            ))}
          </select>
        </label>

        <div>
          <span
            style={{
              display: 'inline-block',
              padding: '8px 14px',
              borderRadius: 999,
              fontWeight: 800,
              fontSize: 14,
              background: swpDoc.isFinal ? '#dcfce7' : '#fef9c3',
              color: swpDoc.isFinal ? '#166534' : '#854d0e',
            }}
          >
            {swpDoc.statusLabel}
          </span>
        </div>
      </div>

      {banner && <div style={successBannerStyle}>{banner}</div>}
      {errorMsg && <div style={errorBannerStyle}>{errorMsg}</div>}

      {/* SWP Document Sheet */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid var(--line)',
          borderRadius: 16,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            background: 'linear-gradient(135deg, var(--navy) 0%, var(--navy-2) 100%)',
            color: '#ffffff',
            padding: '22px 24px',
          }}
        >
          <div style={{ fontSize: 14, color: '#93c5fd', fontWeight: 700 }}>
            DOSH MALAYSIA SAFE WORK PROCEDURE (19 SECTIONS)
          </div>
          <h3 style={{ margin: '6px 0', fontSize: 24 }}>{swpDoc.title}</h3>
          <div style={{ fontSize: 16, color: '#dbeafe' }}>
            {swpDoc.meta.processName} · {swpDoc.meta.hirarcReference}
          </div>
        </div>

        {/* 19 Sections */}
        <div style={{ display: 'grid' }}>
          {swpDoc.sections.map((sec) => (
            <div
              key={sec.number}
              style={{
                padding: '18px 24px',
                borderTop: '1px solid var(--line)',
              }}
            >
              <h4 style={{ margin: '0 0 10px', fontSize: 18, color: 'var(--navy)' }}>
                {sec.number}. {sec.title}
              </h4>

              {sec.text && (
                <p style={{ margin: 0, fontSize: 16, color: 'var(--text)', lineHeight: 1.55 }}>
                  {sec.text}
                </p>
              )}

              {sec.rows && sec.rows.length > 0 && (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
                    <thead>
                      <tr style={{ background: '#eef4fb', textAlign: 'left' }}>
                        <th style={thStyle}>Phase</th>
                        <th style={thStyle}>Work Sequence</th>
                        <th style={thStyle}>Hazard / Event</th>
                        <th style={thStyle}>Required Safe Method / Control</th>
                        <th style={thStyle}>Responsible Person</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sec.rows.map((r, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid var(--line)' }}>
                          <td style={tdStyle}>
                            <strong>{r.phase}</strong>
                          </td>
                          <td style={tdStyle}>{r.workSequence}</td>
                          <td style={tdStyle}>{r.hazardEvent}</td>
                          <td style={tdStyle}>{r.safeMethodControl}</td>
                          <td style={tdStyle}>{r.responsiblePerson}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {sec.items && (
                sec.items.length > 0 ? (
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: 22,
                      display: 'grid',
                      gap: 6,
                      fontSize: 16,
                    }}
                  >
                    {sec.items.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '4px 10px',
                      borderRadius: 8,
                      background: '#fef9c3',
                      color: '#854d0e',
                      fontSize: 14,
                      fontWeight: 700,
                    }}
                  >
                    Pending / Not Yet Assessed
                  </span>
                )
              )}
            </div>
          ))}

          {/* Supporting HIRARC Table */}
          <div style={{ padding: '18px 24px', borderTop: '1px solid var(--line)', background: '#f8fafc' }}>
            <h4 style={{ margin: '0 0 10px', fontSize: 18, color: 'var(--navy)' }}>
              HIRARC Information Used for This SWP
            </h4>
            {swpDoc.hazardsTable.length === 0 ? (
              <p style={{ margin: 0, fontSize: 16, color: 'var(--muted)' }}>
                No hazards assessed for this activity yet.
              </p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
                  <thead>
                    <tr style={{ background: '#eef4fb', textAlign: 'left' }}>
                      <th style={thStyle}>Category</th>
                      <th style={thStyle}>Hazard</th>
                      <th style={thStyle}>Event</th>
                      <th style={thStyle}>Consequence</th>
                      <th style={thStyle}>Existing Controls</th>
                      <th style={thStyle}>L</th>
                      <th style={thStyle}>S</th>
                      <th style={thStyle}>RMN</th>
                    </tr>
                  </thead>
                  <tbody>
                    {swpDoc.hazardsTable.map((row, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid var(--line)', background: '#ffffff' }}>
                        <td style={tdStyle}>{row.category}</td>
                        <td style={tdStyle}>{row.hazard}</td>
                        <td style={tdStyle}>{row.event}</td>
                        <td style={tdStyle}>{row.consequence}</td>
                        <td style={tdStyle}>{row.existingControl}</td>
                        <td style={tdStyle}>{row.l}</td>
                        <td style={tdStyle}>{row.s}</td>
                        <td style={tdStyle}>
                          <strong>{row.rmn}</strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {!swpDoc.isFinal && swpDoc.missingFields.length > 0 && (
              <div
                style={{
                  marginTop: 12,
                  padding: '8px 12px',
                  borderRadius: 8,
                  background: '#fef9c3',
                  color: '#854d0e',
                  fontSize: 15,
                  fontWeight: 700,
                }}
              >
                Pending for Final SWP: {swpDoc.missingFields.join(', ')}
              </div>
            )}
          </div>
        </div>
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

const inputStyle: React.CSSProperties = {
  minHeight: 44,
  padding: '8px 12px',
  borderRadius: 10,
  border: '1px solid var(--line)',
  background: '#ffffff',
  fontSize: 16,
};

const primaryBtnStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  minHeight: 44,
  padding: '0 18px',
  borderRadius: 10,
  border: 'none',
  background: 'var(--blue)',
  color: '#ffffff',
  fontWeight: 700,
  fontSize: 15,
};

const secondaryLinkStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  minHeight: 44,
  padding: '0 16px',
  borderRadius: 10,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--text)',
  fontWeight: 700,
  fontSize: 15,
};

const thStyle: React.CSSProperties = {
  padding: '10px 10px',
  border: '1px solid var(--line)',
  fontSize: 14,
  color: 'var(--navy-2)',
};

const tdStyle: React.CSSProperties = {
  padding: '10px 10px',
  border: '1px solid var(--line)',
  verticalAlign: 'top',
};

const successBannerStyle: React.CSSProperties = {
  padding: '12px 16px',
  borderRadius: 12,
  background: '#dcfce7',
  color: '#166534',
  border: '1px solid #86efac',
  fontWeight: 600,
};

const errorBannerStyle: React.CSSProperties = {
  padding: '12px 16px',
  borderRadius: 12,
  background: '#fee2e2',
  color: '#991b1b',
  border: '1px solid #fca5a5',
  fontWeight: 600,
};
