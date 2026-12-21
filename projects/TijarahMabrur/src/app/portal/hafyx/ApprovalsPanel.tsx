'use client';

import { useState } from 'react';
import type {
  ApprovalDecisionValue,
  ApprovalStageValue,
  SerializedAssessment,
} from '@/lib/hafyx-validation';
import { Lock } from 'lucide-react';

interface ApprovalsPanelProps {
  assessment: SerializedAssessment | null;
  canReviewOrApprove: boolean;
  onAssessmentUpdated: (assessment: SerializedAssessment) => void;
  onNewAssessment?: () => void;
  onBrowseAssessments?: () => void;
  hasAssessments?: boolean;
}

export function ApprovalsPanel({
  assessment,
  canReviewOrApprove,
  onAssessmentUpdated,
  onNewAssessment,
  onBrowseAssessments,
  hasAssessments = false,
}: ApprovalsPanelProps) {
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!assessment) {
    return (
      <div style={cardStyle}>
        <h2 style={{ margin: '0 0 8px', fontSize: 24, color: 'var(--navy)' }}>Approvals</h2>
        <p style={{ margin: '0 0 18px', fontSize: 16, color: 'var(--muted)' }}>
          Select an assessment first to manage Assessor → Reviewer → Approver sign-offs.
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
        </div>
      </div>
    );
  }

  const isLocked = assessment.status === 'APPROVED' || assessment.lockedAt !== null;

  async function submitDecision(stage: ApprovalStageValue, decision: ApprovalDecisionValue) {
    if (!assessment) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    if (
      (decision === 'REJECTED' || decision === 'REVISION_REQUESTED') &&
      comment.trim().length < 3
    ) {
      setErrorMsg('Please enter a comment explaining the revision or rejection reason.');
      return;
    }

    setBusy(true);
    try {
      const res = await fetch(`/api/hirarc/assessments/${assessment.id}/approvals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stage,
          decision,
          comment: comment.trim() || undefined,
        }),
      });
      const data = (await res.json()) as { assessment?: SerializedAssessment; error?: string };
      if (!res.ok || !data.assessment) {
        setErrorMsg(data.error || 'Unable to process approval decision');
        return;
      }
      setComment('');
      onAssessmentUpdated(data.assessment);
      setSuccessMsg(`Recorded ${stage} decision (${decision}). Status is now ${data.assessment.status}.`);
    } catch {
      setErrorMsg('Network error submitting approval decision');
    } finally {
      setBusy(false);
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
            Approval Workflow
          </h2>
          <p style={{ margin: 0, fontSize: 16, color: 'var(--muted)' }}>
            Assessor → Reviewer → Approver sign-off for {assessment.referenceNo} ({assessment.processName}).
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span
            style={{
              padding: '8px 14px',
              borderRadius: 999,
              fontWeight: 800,
              fontSize: 15,
              background:
                assessment.status === 'APPROVED'
                  ? '#dcfce7'
                  : assessment.status === 'REJECTED'
                    ? '#fee2e2'
                    : '#eaf2ff',
              color:
                assessment.status === 'APPROVED'
                  ? '#166534'
                  : assessment.status === 'REJECTED'
                    ? '#991b1b'
                    : '#0a315e',
            }}
          >
            Status: {assessment.status}
          </span>
          {isLocked && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                borderRadius: 999,
                background: '#071c37',
                color: '#ffffff',
                fontWeight: 800,
                fontSize: 14,
              }}
            >
              <Lock size={16} />
              Locked {assessment.lockedAt ? assessment.lockedAt.slice(0, 10) : ''}
            </span>
          )}
        </div>
      </div>

      {/* Stage Stepper */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 14,
        }}
      >
        {[
          {
            stage: '1. Assessor',
            desc: 'Prepare HIRARC & submit for review',
            done: ['SUBMITTED', 'REVIEWED', 'APPROVED'].includes(assessment.status),
            active: assessment.status === 'DRAFT' || assessment.status === 'REJECTED',
          },
          {
            stage: '2. Reviewer',
            desc: 'Verify hazards, Table 1 & POP controls',
            done: ['REVIEWED', 'APPROVED'].includes(assessment.status),
            active: assessment.status === 'SUBMITTED',
          },
          {
            stage: '3. Approver',
            desc: 'Final sign-off & lock assessment',
            done: assessment.status === 'APPROVED',
            active: assessment.status === 'REVIEWED',
          },
        ].map((item) => (
          <div
            key={item.stage}
            style={{
              background: item.done ? '#dcfce7' : item.active ? '#eaf2ff' : '#ffffff',
              border: `1px solid ${item.done ? '#86efac' : item.active ? 'var(--blue)' : 'var(--line)'}`,
              borderRadius: 14,
              padding: 16,
            }}
          >
            <div style={{ fontWeight: 800, fontSize: 17, color: 'var(--navy)' }}>
              {item.done ? '✓ ' : ''}
              {item.stage}
            </div>
            <div style={{ fontSize: 15, color: 'var(--muted)', marginTop: 4 }}>{item.desc}</div>
          </div>
        ))}
      </div>

      {errorMsg && <div style={errorBannerStyle}>{errorMsg}</div>}
      {successMsg && <div style={successBannerStyle}>{successMsg}</div>}

      {/* Action Box */}
      {!isLocked && (
        <div style={{ ...cardStyle, display: 'grid', gap: 14 }}>
          <label style={{ display: 'grid', gap: 6, fontSize: 15, fontWeight: 700 }}>
            <span>Decision Comment (required for Revision Request or Rejection)</span>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Enter review notes, verification remarks, or reason for revision/rejection..."
              style={{
                padding: 12,
                borderRadius: 10,
                border: '1px solid var(--line)',
                fontSize: 16,
              }}
            />
          </label>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {(assessment.status === 'DRAFT' || assessment.status === 'REJECTED') && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void submitDecision('ASSESSOR', 'SUBMITTED')}
                style={primaryBtnStyle}
              >
                Submit as Assessor →
              </button>
            )}

            {assessment.status === 'SUBMITTED' && canReviewOrApprove && (
              <>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void submitDecision('REVIEWER', 'APPROVED')}
                  style={primaryBtnStyle}
                >
                  Verify as Reviewer →
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void submitDecision('REVIEWER', 'REVISION_REQUESTED')}
                  style={secondaryBtnStyle}
                >
                  Request Revision
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void submitDecision('REVIEWER', 'REJECTED')}
                  style={dangerBtnStyle}
                >
                  Reject
                </button>
              </>
            )}

            {assessment.status === 'REVIEWED' && canReviewOrApprove && (
              <>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void submitDecision('APPROVER', 'APPROVED')}
                  style={approveBtnStyle}
                >
                  Approve &amp; Lock Assessment
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void submitDecision('APPROVER', 'REVISION_REQUESTED')}
                  style={secondaryBtnStyle}
                >
                  Request Revision
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void submitDecision('APPROVER', 'REJECTED')}
                  style={dangerBtnStyle}
                >
                  Reject
                </button>
              </>
            )}

            {(assessment.status === 'SUBMITTED' || assessment.status === 'REVIEWED') &&
              !canReviewOrApprove && (
                <p style={{ margin: 0, fontSize: 15, color: 'var(--muted)' }}>
                  Awaiting Organisation Admin or TMSB Staff Reviewer/Approver sign-off.
                </p>
              )}
          </div>
        </div>
      )}

      {/* History Table */}
      <div style={cardStyle}>
        <h3 style={{ margin: '0 0 12px', fontSize: 19, color: 'var(--navy)' }}>
          Approval Sign-Off History
        </h3>
        {assessment.approvalSteps.length === 0 ? (
          <p style={{ margin: 0, fontSize: 16, color: 'var(--muted)' }}>
            No approval decisions recorded yet.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--line)' }}>
                  <th style={thStyle}>Stage</th>
                  <th style={thStyle}>Decision</th>
                  <th style={thStyle}>Actor</th>
                  <th style={thStyle}>Comment</th>
                  <th style={thStyle}>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {assessment.approvalSteps.map((step) => (
                  <tr key={step.id} style={{ borderBottom: '1px solid #eef2f6' }}>
                    <td style={tdStyle}>
                      <strong>{step.stage}</strong>
                    </td>
                    <td style={tdStyle}>{step.decision}</td>
                    <td style={tdStyle}>
                      {step.actorName}
                      <div style={{ fontSize: 13, color: 'var(--muted)' }}>{step.actorEmail}</div>
                    </td>
                    <td style={tdStyle}>{step.comment || '—'}</td>
                    <td style={tdStyle}>{step.decidedAt.slice(0, 16).replace('T', ' ')}</td>
                  </tr>
                ))}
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

const primaryBtnStyle: React.CSSProperties = {
  minHeight: 44,
  padding: '0 18px',
  borderRadius: 10,
  border: 'none',
  background: 'var(--blue)',
  color: '#ffffff',
  fontWeight: 700,
  fontSize: 16,
};

const approveBtnStyle: React.CSSProperties = {
  minHeight: 44,
  padding: '0 18px',
  borderRadius: 10,
  border: 'none',
  background: 'var(--green)',
  color: '#ffffff',
  fontWeight: 700,
  fontSize: 16,
};

const secondaryBtnStyle: React.CSSProperties = {
  minHeight: 44,
  padding: '0 16px',
  borderRadius: 10,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--text)',
  fontWeight: 700,
  fontSize: 15,
};

const dangerBtnStyle: React.CSSProperties = {
  minHeight: 44,
  padding: '0 16px',
  borderRadius: 10,
  border: '1px solid #fca5a5',
  background: '#fee2e2',
  color: '#991b1b',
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

const errorBannerStyle: React.CSSProperties = {
  padding: '12px 16px',
  borderRadius: 12,
  background: '#fee2e2',
  color: '#991b1b',
  border: '1px solid #fca5a5',
  fontWeight: 600,
};

const successBannerStyle: React.CSSProperties = {
  padding: '12px 16px',
  borderRadius: 12,
  background: '#dcfce7',
  color: '#166534',
  border: '1px solid #86efac',
  fontWeight: 600,
};
