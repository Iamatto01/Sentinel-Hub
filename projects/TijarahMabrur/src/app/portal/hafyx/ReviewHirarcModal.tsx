'use client';

import {
  getRiskBand,
  getRiskBandStyle,
  HAZARD_CATEGORIES,
  HAZARD_CATEGORY_LABELS,
  POP_LEVEL_LABELS,
  findTable1Factor,
  type HazardCategoryValue,
} from '@/lib/hafyx-library';
import type { SerializedAssessment } from '@/lib/hafyx-validation';
import { Download, Printer, X } from 'lucide-react';

interface ReviewHirarcModalProps {
  assessment: SerializedAssessment;
  onClose: () => void;
  onJumpToStep: (activityId: string, category: HazardCategoryValue, step: number) => void;
}

export function ReviewHirarcModal({
  assessment,
  onClose,
  onJumpToStep,
}: ReviewHirarcModalProps) {
  let completeCats = 0;
  let totalCats = 0;
  let totalHazards = 0;
  let residualDone = 0;
  let highRiskCount = 0;
  let s45Count = 0;

  for (const act of assessment.activities) {
    for (const cat of HAZARD_CATEGORIES) {
      totalCats += 1;
      const isNa = Boolean(act.naCategories[cat]);
      const catHazards = act.hazards.filter((h) => h.category === cat);
      if (isNa || catHazards.length > 0) {
        completeCats += 1;
      }
      for (const h of catHazards) {
        totalHazards += 1;
        if (h.residualL && h.residualS) residualDone += 1;
        if (h.rmn >= 15) highRiskCount += 1;
        if (h.severity >= 4) s45Count += 1;
      }
    }
  }

  const overallPct = Math.round(
    ((completeCats + residualDone) / Math.max(1, totalCats + totalHazards)) * 100
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Review HIRARC Table"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(7, 28, 55, 0.56)',
        zIndex: 60,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
        padding: '24px 16px',
        overflowY: 'auto',
      }}
    >
      <div
        style={{
          background: '#ffffff',
          borderRadius: 16,
          width: '100%',
          maxWidth: 1320,
          padding: 24,
          boxShadow: '0 24px 60px rgba(7, 28, 55, 0.25)',
          display: 'grid',
          gap: 18,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 16,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--blue)' }}>
              LIVE 16-COLUMN HIRARC REGISTER · {assessment.referenceNo}
            </div>
            <h2 style={{ margin: '4px 0', fontSize: 24, color: 'var(--navy)' }}>
              Review HIRARC Table — {assessment.processName}
            </h2>
            <p style={{ margin: 0, fontSize: 15, color: 'var(--muted)' }}>
              Click any Pending cell to jump directly to that activity, hazard category, and wizard step.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <a
              href={`/api/hirarc/assessments/${assessment.id}/export?format=csv`}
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
              <Download size={18} />
              CSV Export
            </a>
            <a
              href={`/api/hirarc/assessments/${assessment.id}/export?format=print`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                minHeight: 44,
                padding: '0 16px',
                borderRadius: 10,
                background: 'var(--blue)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: 15,
              }}
            >
              <Printer size={18} />
              Print HIRARC &amp; SWP
            </a>
            <button
              type="button"
              onClick={onClose}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                minHeight: 44,
                padding: '0 16px',
                borderRadius: 10,
                border: '1px solid var(--line)',
                background: '#f8fafc',
                fontWeight: 700,
                fontSize: 15,
              }}
            >
              <X size={18} />
              Close
            </button>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: 12,
          }}
        >
          {[
            ['Overall', `${overallPct}%`],
            ['Categories', `${completeCats}/${totalCats}`],
            ['Hazards', String(totalHazards)],
            ['Residual Rated', `${residualDone}/${totalHazards}`],
            ['High Risk (15–25)', String(highRiskCount)],
            ['S4 / S5 Critical', String(s45Count)],
          ].map(([label, val]) => (
            <div
              key={label}
              style={{
                border: '1px solid var(--line)',
                borderRadius: 12,
                padding: '12px 14px',
                background: '#f8fafc',
              }}
            >
              <div style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 600 }}>{label}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--navy)', marginTop: 2 }}>
                {val}
              </div>
            </div>
          ))}
        </div>

        <div style={{ overflowX: 'auto', border: '1px solid var(--line)', borderRadius: 12 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
            <thead>
              <tr style={{ background: '#eef4fb', textAlign: 'left', color: 'var(--navy-2)' }}>
                {[
                  'No.',
                  'Activity',
                  'Category',
                  'Hazard',
                  'Event',
                  'Consequence',
                  'Existing Controls',
                  'L',
                  'S',
                  'RMN',
                  'Table 1',
                  'POP Controls',
                  'L′',
                  'S′',
                  'RMN′',
                  'Remarks',
                ].map((col) => (
                  <th
                    key={col}
                    style={{
                      padding: '10px 10px',
                      borderBottom: '1px solid var(--line)',
                      whiteSpace: 'nowrap',
                      fontSize: 14,
                    }}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {assessment.activities.length === 0 ? (
                <tr>
                  <td colSpan={16} style={{ padding: 20, textAlign: 'center', color: 'var(--muted)' }}>
                    No activities added to this assessment yet.
                  </td>
                </tr>
              ) : (
                assessment.activities.flatMap((act, idx) =>
                  HAZARD_CATEGORIES.map((cat) => {
                    const naEntry = act.naCategories[cat];
                    const catHazards = act.hazards.filter((h) => h.category === cat);
                    const catLabel = HAZARD_CATEGORY_LABELS[cat];

                    if (naEntry) {
                      return (
                        <tr key={`${act.id}-${cat}-na`} style={{ background: '#f8fafc' }}>
                          <td style={cellStyle}>{idx + 1}</td>
                          <td style={cellStyle}>{act.name}</td>
                          <td style={cellStyle}>{catLabel}</td>
                          <td colSpan={13} style={{ ...cellStyle, color: 'var(--muted)' }}>
                            <strong>N/A</strong> — {naEntry.reason}
                          </td>
                        </tr>
                      );
                    }

                    if (catHazards.length === 0) {
                      return (
                        <tr key={`${act.id}-${cat}-pending`}>
                          <td style={cellStyle}>{idx + 1}</td>
                          <td style={cellStyle}>{act.name}</td>
                          <td style={cellStyle}>{catLabel}</td>
                          <td colSpan={3} style={cellStyle}>
                            <button
                              type="button"
                              onClick={() => onJumpToStep(act.id, cat, 2)}
                              style={pendingBtnStyle}
                            >
                              Pending HEC →
                            </button>
                          </td>
                          <td style={cellStyle}>
                            <button
                              type="button"
                              onClick={() => onJumpToStep(act.id, cat, 3)}
                              style={pendingBtnStyle}
                            >
                              Pending →
                            </button>
                          </td>
                          <td style={cellStyle}>
                            <button
                              type="button"
                              onClick={() => onJumpToStep(act.id, cat, 3)}
                              style={pendingBtnStyle}
                            >
                              L
                            </button>
                          </td>
                          <td style={cellStyle}>
                            <button
                              type="button"
                              onClick={() => onJumpToStep(act.id, cat, 4)}
                              style={pendingBtnStyle}
                            >
                              S
                            </button>
                          </td>
                          <td style={cellStyle}>—</td>
                          <td style={cellStyle}>
                            <button
                              type="button"
                              onClick={() => onJumpToStep(act.id, cat, 3)}
                              style={pendingBtnStyle}
                            >
                              Table 1
                            </button>
                          </td>
                          <td style={cellStyle}>
                            <button
                              type="button"
                              onClick={() => onJumpToStep(act.id, cat, 6)}
                              style={pendingBtnStyle}
                            >
                              POP
                            </button>
                          </td>
                          <td style={cellStyle}>
                            <button
                              type="button"
                              onClick={() => onJumpToStep(act.id, cat, 7)}
                              style={pendingBtnStyle}
                            >
                              L′
                            </button>
                          </td>
                          <td style={cellStyle}>
                            <button
                              type="button"
                              onClick={() => onJumpToStep(act.id, cat, 7)}
                              style={pendingBtnStyle}
                            >
                              S′
                            </button>
                          </td>
                          <td style={cellStyle}>—</td>
                          <td style={cellStyle}></td>
                        </tr>
                      );
                    }

                    return catHazards.map((h) => {
                      const band = getRiskBand(h.rmn);
                      const bandStyle = getRiskBandStyle(band);
                      const resBand = getRiskBand(h.residualRmn);
                      const resStyle = getRiskBandStyle(resBand);

                      const table1Summary = h.table1Factors
                        .map((k) => {
                          const f = findTable1Factor(k);
                          return f ? `${f.key}: ${f.title}` : k;
                        })
                        .join('; ');

                      const popSummary = h.controls
                        .map((c) => `${POP_LEVEL_LABELS[c.popLevel]}: ${c.description}`)
                        .join(' | ');

                      return (
                        <tr key={h.id}>
                          <td style={cellStyle}>{idx + 1}</td>
                          <td style={cellStyle}>{act.name}</td>
                          <td style={cellStyle}>{catLabel}</td>
                          <td style={cellStyle}>{h.hazardText}</td>
                          <td style={cellStyle}>{h.eventText}</td>
                          <td style={cellStyle}>{h.consequenceText}</td>
                          <td style={cellStyle}>{h.existingControl || '—'}</td>
                          <td style={cellStyle}>{h.likelihood}</td>
                          <td style={cellStyle}>{h.severity}</td>
                          <td style={cellStyle}>
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '3px 9px',
                                borderRadius: 999,
                                fontWeight: 800,
                                fontSize: 13,
                                background: bandStyle.bg,
                                color: bandStyle.color,
                              }}
                            >
                              {h.rmn} · {band}
                            </span>
                          </td>
                          <td style={cellStyle}>{table1Summary || '—'}</td>
                          <td style={cellStyle}>{popSummary || '—'}</td>
                          <td style={cellStyle}>{h.residualL ?? '—'}</td>
                          <td style={cellStyle}>{h.residualS ?? '—'}</td>
                          <td style={cellStyle}>
                            {h.residualRmn ? (
                              <span
                                style={{
                                  display: 'inline-block',
                                  padding: '3px 9px',
                                  borderRadius: 999,
                                  fontWeight: 800,
                                  fontSize: 13,
                                  background: resStyle.bg,
                                  color: resStyle.color,
                                }}
                              >
                                {h.residualRmn} · {resBand}
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td style={cellStyle}>{h.remarks || '—'}</td>
                        </tr>
                      );
                    });
                  })
                )
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const cellStyle: React.CSSProperties = {
  padding: '10px 10px',
  borderBottom: '1px solid var(--line)',
  verticalAlign: 'top',
  minWidth: 70,
};

const pendingBtnStyle: React.CSSProperties = {
  minHeight: 44,
  padding: '6px 10px',
  borderRadius: 8,
  border: '1px dashed #93c5fd',
  background: '#eff6ff',
  color: '#1d4ed8',
  fontWeight: 700,
  fontSize: 14,
  whiteSpace: 'nowrap',
};
