'use client';

import { useEffect, useState } from 'react';
import {
  buildCriticalPrecautions,
  buildRiskMatrix,
  calculateAssessmentProgress,
  CHEMICAL_SCOPE_REMINDER,
  computeLikelihoodFromFactors,
  computeRmn,
  CONTROL_STATUS_LABELS,
  CONTROL_STATUSES,
  DOSH_TABLE1_FACTORS,
  findTable1Factor,
  formatTable1OptionLabel,
  getExistingControlSuggestions,
  getHecSuggestions,
  getLikelihoodLabel,
  getPopSuggestions,
  getRiskBand,
  getRiskBandStyle,
  HAZARD_CATEGORIES,
  HAZARD_CATEGORY_LABELS,
  POP_LEVEL_LABELS,
  POP_LEVELS,
  SEVERITY_SCALE,
  type ControlStatusValue,
  type HazardCategoryValue,
  type PopLevelValue,
} from '@/lib/hafyx-library';
import type {
  AssignableUserOption,
  SerializedActivity,
  SerializedAssessment,
} from '@/lib/hafyx-validation';

interface DraftControlRow {
  popLevel: PopLevelValue;
  description: string;
  status: ControlStatusValue;
  ownerId: string;
  dueDate: string;
}

const WIZARD_STEPS = [
  { step: 1, title: 'Activity & Category', guide: 'Assess all five hazard categories for each activity in order: Physical → Chemical → Biological → Ergonomic → Psychosocial. Mark N/A with a reason when not applicable.' },
  { step: 2, title: 'Hazard / Event / Consequence', guide: 'Hazard = source/condition. Event = what can happen. Consequence = resulting injury or ill health.' },
  { step: 3, title: 'Existing Controls & Table 1', guide: 'Record existing controls first. Then select the applicable DOSH Table 1 factor(s); Likelihood is assigned automatically.' },
  { step: 4, title: 'Severity & 5×5 Matrix', guide: 'Severity is the credible consequence. S4/S5 activates critical-control precautions.' },
  { step: 5, title: 'Initial Risk Review', guide: 'Confirm Hazard → Event → Consequence, existing controls, Table 1, L, S, and RMN before selecting POP controls.' },
  { step: 6, title: 'POP Controls', guide: 'Consider controls in order: Elimination → Substitution → Engineering → Administrative → PPE. Assign owner and due date for tracking in the Action Register.' },
  { step: 7, title: 'Residual Risk & Remarks', guide: 'Reassess residual L′ and S′ assuming controls are implemented, verify critical precautions, and save to PostgreSQL.' },
] as const;

interface RiskAssessmentWizardProps {
  assessment: SerializedAssessment;
  assignableUsers: AssignableUserOption[];
  selectedActivityId: string | null;
  selectedCategory: HazardCategoryValue;
  wizardStep: number;
  onSelectActivity: (activityId: string) => void;
  onSelectCategory: (category: HazardCategoryValue) => void;
  onStepChange: (step: number) => void;
  onAssessmentUpdated: (assessment: SerializedAssessment) => void;
  onOpenReview: () => void;
  onOpenSwp: (activityId: string) => void;
}

export function RiskAssessmentWizard({
  assessment,
  assignableUsers,
  selectedActivityId,
  selectedCategory,
  wizardStep,
  onSelectActivity,
  onSelectCategory,
  onStepChange,
  onAssessmentUpdated,
  onOpenReview,
  onOpenSwp,
}: RiskAssessmentWizardProps) {
  const isLocked = assessment.status === 'APPROVED' || assessment.lockedAt !== null;

  const activeActivity: SerializedActivity | null =
    assessment.activities.find((a) => a.id === selectedActivityId) ??
    assessment.activities[0] ??
    null;

  const existingHazard = activeActivity?.hazards.find((h) => h.category === selectedCategory) ?? null;
  const naEntry = activeActivity?.naCategories[selectedCategory] ?? null;

  const [newActivityName, setNewActivityName] = useState('');
  const [naReason, setNaReason] = useState('');

  // Hazard form state for Steps 2..7
  const [hazardText, setHazardText] = useState('');
  const [eventText, setEventText] = useState('');
  const [consequenceText, setConsequenceText] = useState('');
  const [existingControl, setExistingControl] = useState('');
  const [table1Keys, setTable1Keys] = useState<[string, string, string]>(['', '', '']);
  const [supportNotes, setSupportNotes] = useState('');
  const [severity, setSeverity] = useState<number>(0);
  const [popNA, setPopNA] = useState(false);
  const [popNAReason, setPopNAReason] = useState('');
  const [controls, setControls] = useState<DraftControlRow[]>([]);
  const [residualL, setResidualL] = useState<number>(0);
  const [residualS, setResidualS] = useState<number>(0);
  const [remarks, setRemarks] = useState('');

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saveBanner, setSaveBanner] = useState<string | null>(null);

  // Sync local form state whenever activity, category, or existingHazard changes
  useEffect(() => {
    setErrorMsg(null);
    setSaveBanner(null);
    setNaReason(naEntry?.reason ?? '');

    if (existingHazard) {
      setHazardText(existingHazard.hazardText);
      setEventText(existingHazard.eventText);
      setConsequenceText(existingHazard.consequenceText);
      setExistingControl(existingHazard.existingControl ?? '');
      setTable1Keys([
        existingHazard.table1Factors[0] ?? '',
        existingHazard.table1Factors[1] ?? '',
        existingHazard.table1Factors[2] ?? '',
      ]);
      setSupportNotes(existingHazard.supportNotes ?? '');
      setSeverity(existingHazard.severity);
      setPopNA(false);
      setPopNAReason('');
      setControls(
        existingHazard.controls.map((c) => ({
          popLevel: c.popLevel,
          description: c.description,
          status: c.status,
          ownerId: c.ownerId ?? '',
          dueDate: c.dueDate ?? '',
        }))
      );
      setResidualL(existingHazard.residualL ?? 0);
      setResidualS(existingHazard.residualS ?? 0);
      setRemarks(existingHazard.remarks ?? '');
    } else {
      setHazardText('');
      setEventText('');
      setConsequenceText('');
      setExistingControl('');
      setTable1Keys(['', '', '']);
      setSupportNotes('');
      setSeverity(0);
      setPopNA(false);
      setPopNAReason('');
      setControls([]);
      setResidualL(0);
      setResidualS(0);
      setRemarks('');
    }
  }, [activeActivity?.id, selectedCategory, existingHazard?.id, naEntry?.reason]);

  const activeTable1Keys = table1Keys.filter(Boolean);
  const table1Result = computeLikelihoodFromFactors(activeTable1Keys);
  const likelihood = table1Result.likelihood ?? 0;
  const rmn = computeRmn(likelihood, severity);
  const rmnBand = getRiskBand(rmn);
  const rmnStyle = getRiskBandStyle(rmnBand);

  const resRmn = computeRmn(residualL, residualS);
  const resBand = getRiskBand(resRmn);
  const resStyle = getRiskBandStyle(resBand);

  const criticalNotes = buildCriticalPrecautions(
    severity,
    existingControl,
    controls.map((c) => c.description)
  );

  const progressPct = calculateAssessmentProgress(
    assessment.activities.map((act) => ({
      id: act.id,
      name: act.name,
      equipment: act.equipment,
      naCategories: act.naCategories,
      hazards: act.hazards.map((h) => ({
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
    }))
  );

  async function handleAddActivity() {
    if (!newActivityName.trim()) {
      setErrorMsg('Enter an activity name before adding.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/hirarc/assessments/${assessment.id}/activities`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'ADD_ACTIVITY', name: newActivityName.trim() }),
      });
      const data = (await res.json()) as {
        assessment?: SerializedAssessment;
        activityId?: string;
        error?: string;
      };
      if (!res.ok || !data.assessment) {
        setErrorMsg(data.error || 'Failed to add activity');
        return;
      }
      setNewActivityName('');
      onAssessmentUpdated(data.assessment);
      if (data.activityId) onSelectActivity(data.activityId);
    } catch {
      setErrorMsg('Network error adding activity');
    } finally {
      setBusy(false);
    }
  }

  async function handleMarkCategoryNa() {
    if (!activeActivity) return;
    if (naReason.trim().length < 3) {
      setErrorMsg('Enter a clear reason (at least 3 characters) before marking N/A.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/hirarc/assessments/${assessment.id}/activities`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'MARK_CATEGORY_NA',
          activityId: activeActivity.id,
          category: selectedCategory,
          reason: naReason.trim(),
        }),
      });
      const data = (await res.json()) as { assessment?: SerializedAssessment; error?: string };
      if (!res.ok || !data.assessment) {
        setErrorMsg(data.error || 'Failed to mark category N/A');
        return;
      }
      onAssessmentUpdated(data.assessment);

      // Move to next pending category if any
      const updatedAct = data.assessment.activities.find((a) => a.id === activeActivity.id);
      if (updatedAct) {
        const nextCat = HAZARD_CATEGORIES.find(
          (c) => !updatedAct.naCategories[c] && !updatedAct.hazards.some((h) => h.category === c)
        );
        if (nextCat) onSelectCategory(nextCat);
      }
    } catch {
      setErrorMsg('Network error marking category N/A');
    } finally {
      setBusy(false);
    }
  }

  async function handleClearCategoryNa() {
    if (!activeActivity) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/hirarc/assessments/${assessment.id}/activities`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'CLEAR_CATEGORY_NA',
          activityId: activeActivity.id,
          category: selectedCategory,
        }),
      });
      const data = (await res.json()) as { assessment?: SerializedAssessment; error?: string };
      if (!res.ok || !data.assessment) {
        setErrorMsg(data.error || 'Failed to reopen category');
        return;
      }
      onAssessmentUpdated(data.assessment);
    } catch {
      setErrorMsg('Network error reopening category');
    } finally {
      setBusy(false);
    }
  }

  function addExistingControlSuggestion(text: string) {
    const lines = existingControl
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!lines.includes(text)) lines.push(text);
    setExistingControl(lines.join('\n'));
  }

  function addPopControlRow(popLevel: PopLevelValue, description = '') {
    if (
      description &&
      controls.some((c) => c.popLevel === popLevel && c.description.trim() === description.trim())
    ) {
      return;
    }
    setControls((prev) => [
      ...prev,
      { popLevel, description, status: 'PROPOSED', ownerId: '', dueDate: '' },
    ]);
  }

  function updateControlRow(index: number, patch: Partial<DraftControlRow>) {
    setControls((prev) => prev.map((row, idx) => (idx === index ? { ...row, ...patch } : row)));
  }

  function removeControlRow(index: number) {
    setControls((prev) => prev.filter((_, idx) => idx !== index));
  }

  function validateStep(targetStep: number): string | null {
    if (targetStep === 1 && !activeActivity) return 'Select or add an activity first.';
    if (targetStep === 2) {
      if (!hazardText.trim() || !eventText.trim() || !consequenceText.trim()) {
        return 'Complete Hazard, Event, and Consequence before continuing.';
      }
    }
    if (targetStep === 3) {
      if (!existingControl.trim()) return 'Record at least one Existing Control.';
      if (activeTable1Keys.length === 0 || !likelihood) {
        return 'Select at least one DOSH Table 1 factor so Likelihood is computed.';
      }
    }
    if (targetStep === 4) {
      if (!severity) return 'Select a Severity score (S1–S5).';
    }
    if (targetStep === 6) {
      if (popNA) {
        if (popNAReason.trim().length < 3) return 'Enter a reason before marking POP as N/A.';
      } else if (controls.filter((c) => c.description.trim()).length === 0) {
        return 'Add at least one POP control or mark POP as N/A.';
      }
    }
    if (targetStep === 7) {
      if (!residualL || !residualS) return 'Select both Residual Likelihood (L′) and Severity (S′).';
    }
    return null;
  }

  async function saveHazardToDb(advanceAfterSave: boolean) {
    if (!activeActivity) return;
    for (const s of [2, 3, 4, 6, 7]) {
      const msg = validateStep(s);
      if (msg) {
        setErrorMsg(msg);
        onStepChange(s);
        return;
      }
    }

    setBusy(true);
    setErrorMsg(null);
    setSaveBanner(null);
    try {
      const res = await fetch(`/api/hirarc/assessments/${assessment.id}/hazards`, {
        method: existingHazard ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hazardId: existingHazard?.id,
          activityId: activeActivity.id,
          category: selectedCategory,
          hazardText: hazardText.trim(),
          eventText: eventText.trim(),
          consequenceText: consequenceText.trim(),
          existingControl: existingControl.trim(),
          table1Factors: activeTable1Keys,
          supportNotes: supportNotes.trim() || null,
          likelihood,
          severity,
          residualL,
          residualS,
          remarks: (remarks.trim() || criticalNotes.join('\n')) || null,
          popNA,
          popNAReason: popNA ? popNAReason.trim() : undefined,
          controls: popNA
            ? []
            : controls
                .filter((c) => c.description.trim().length > 0)
                .map((c) => ({
                  popLevel: c.popLevel,
                  description: c.description.trim(),
                  status: c.status,
                  ownerId: c.ownerId || null,
                  dueDate: c.dueDate || null,
                })),
          saveSwpSnapshot: true,
        }),
      });

      const data = (await res.json()) as { assessment?: SerializedAssessment; error?: string };
      if (!res.ok || !data.assessment) {
        setErrorMsg(data.error || 'Unable to save hazard record');
        return;
      }

      onAssessmentUpdated(data.assessment);
      setSaveBanner('Saved hazard, POP controls & SWP snapshot to PostgreSQL.');

      if (advanceAfterSave) {
        const updatedAct = data.assessment.activities.find((a) => a.id === activeActivity.id);
        const nextCat = updatedAct
          ? HAZARD_CATEGORIES.find(
              (c) => !updatedAct.naCategories[c] && !updatedAct.hazards.some((h) => h.category === c)
            )
          : undefined;

        if (nextCat) {
          onSelectCategory(nextCat);
          onStepChange(1);
        } else {
          onOpenReview();
        }
      }
    } catch {
      setErrorMsg('Network error saving hazard record');
    } finally {
      setBusy(false);
    }
  }

  function handleNext() {
    const err = validateStep(wizardStep);
    if (err) {
      setErrorMsg(err);
      return;
    }
    setErrorMsg(null);
    if (wizardStep < 7) {
      onStepChange(wizardStep + 1);
    } else {
      void saveHazardToDb(true);
    }
  }

  const currentStepMeta = WIZARD_STEPS[wizardStep - 1] ?? WIZARD_STEPS[0];
  const matrixRows = buildRiskMatrix();

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      {/* Top Bar */}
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
          <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--blue)' }}>
            STEP {wizardStep} OF 7 · {assessment.referenceNo}
          </div>
          <h2 style={{ margin: '4px 0', fontSize: 26, color: 'var(--navy)' }}>
            {currentStepMeta.title}
          </h2>
          <p style={{ margin: 0, fontSize: 16, color: 'var(--muted)' }}>
            {assessment.processName} · {activeActivity ? activeActivity.name : 'No activity'} ·{' '}
            {HAZARD_CATEGORY_LABELS[selectedCategory]}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {activeActivity && (
            <button
              type="button"
              onClick={() => onOpenSwp(activeActivity.id)}
              style={primaryOutlineBtnStyle}
            >
              Generate Draft SWP
            </button>
          )}
          <button type="button" onClick={onOpenReview} style={secondaryBtnStyle}>
            Review HIRARC Table
          </button>
        </div>
      </div>

      {isLocked && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 12,
            background: '#eaf2ff',
            border: '1px solid #bfdbfe',
            color: '#0a315e',
            fontWeight: 700,
            fontSize: 16,
          }}
        >
          This assessment is APPROVED &amp; LOCKED. Edits are disabled; you may still review all 7 steps, export CSV/Print, or track controls in the Action Register.
        </div>
      )}

      {/* 7-Step Horizontal Stepper */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))',
          gap: 8,
        }}
      >
        {WIZARD_STEPS.map((s) => {
          const isCurrent = s.step === wizardStep;
          const isDone = s.step < wizardStep;
          return (
            <button
              key={s.step}
              type="button"
              onClick={() => {
                setErrorMsg(null);
                onStepChange(s.step);
              }}
              style={{
                minHeight: 48,
                padding: '8px 10px',
                borderRadius: 10,
                border: `1px solid ${isCurrent ? 'var(--blue)' : isDone ? '#86efac' : 'var(--line)'}`,
                background: isCurrent ? 'var(--blue)' : isDone ? '#dcfce7' : '#ffffff',
                color: isCurrent ? '#ffffff' : isDone ? '#166534' : 'var(--text)',
                fontWeight: 700,
                fontSize: 14,
                textAlign: 'left',
              }}
            >
              {isDone ? '✓ ' : `${s.step}. `}
              {s.title}
            </button>
          );
        })}
      </div>

      {errorMsg && (
        <div role="alert" style={errorBannerStyle}>
          {errorMsg}
        </div>
      )}
      {saveBanner && <div style={successBannerStyle}>{saveBanner}</div>}

      {/* Main Layout: Step Card + Right Sidebar */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))',
          gap: 20,
          alignItems: 'start',
        }}
      >
        <div style={{ ...cardStyle, minWidth: 0, overflowX: 'auto' }}>
          {/* STEP 1: Activity & Category */}
          {wizardStep === 1 && (
            <div style={{ display: 'grid', gap: 18 }}>
              <label style={fieldLabelStyle}>
                <span>Select Activity</span>
                <select
                  value={activeActivity?.id ?? ''}
                  onChange={(e) => onSelectActivity(e.target.value)}
                  style={inputStyle}
                >
                  {assessment.activities.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.seq}. {a.name}
                    </option>
                  ))}
                </select>
              </label>

              {!isLocked && (
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <input
                    value={newActivityName}
                    onChange={(e) => setNewActivityName(e.target.value)}
                    placeholder="Add another work activity..."
                    style={{ ...inputStyle, flex: '1 1 240px' }}
                  />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleAddActivity()}
                    style={secondaryBtnStyle}
                  >
                    ＋ Add Activity
                  </button>
                </div>
              )}

              <div>
                <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 10 }}>
                  5 Hazard Categories for {activeActivity?.name ?? 'Activity'}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {HAZARD_CATEGORIES.map((cat) => {
                    const hasHaz = activeActivity?.hazards.some((h) => h.category === cat) ?? false;
                    const isNa = Boolean(activeActivity?.naCategories[cat]);
                    const isActive = cat === selectedCategory;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => onSelectCategory(cat)}
                        style={{
                          minHeight: 44,
                          padding: '8px 14px',
                          borderRadius: 999,
                          border: `2px solid ${isActive ? 'var(--blue)' : hasHaz ? '#86efac' : isNa ? '#cbd5e1' : 'var(--line)'}`,
                          background: isActive
                            ? 'var(--blue-soft)'
                            : hasHaz
                              ? '#dcfce7'
                              : isNa
                                ? '#f1f5f9'
                                : '#ffffff',
                          color: isActive ? '#0a315e' : hasHaz ? '#166534' : 'var(--text)',
                          fontWeight: 700,
                          fontSize: 15,
                        }}
                      >
                        {hasHaz ? '✓ ' : isNa ? 'N/A · ' : ''}
                        {HAZARD_CATEGORY_LABELS[cat]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {naEntry ? (
                <div
                  style={{
                    padding: 16,
                    borderRadius: 12,
                    background: '#f8fafc',
                    border: '1px solid var(--line)',
                    display: 'grid',
                    gap: 10,
                  }}
                >
                  <strong style={{ fontSize: 16 }}>
                    {HAZARD_CATEGORY_LABELS[selectedCategory]} is marked N/A
                  </strong>
                  <p style={{ margin: 0, fontSize: 15, color: 'var(--muted)' }}>
                    Reason: {naEntry.reason}
                  </p>
                  {!isLocked && (
                    <div>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleClearCategoryNa()}
                        style={secondaryBtnStyle}
                      >
                        Reopen Category for Assessment
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                !isLocked &&
                activeActivity && (
                  <div
                    style={{
                      padding: 16,
                      borderRadius: 12,
                      background: '#fffbeb',
                      border: '1px solid #fde68a',
                      display: 'grid',
                      gap: 10,
                    }}
                  >
                    <strong style={{ fontSize: 16 }}>
                      Is {HAZARD_CATEGORY_LABELS[selectedCategory]} Not Applicable?
                    </strong>
                    <p style={{ margin: 0, fontSize: 15, color: '#78350f' }}>
                      If this category does not apply to {activeActivity.name}, record a reason and mark N/A instead of skipping it.
                    </p>
                    <input
                      value={naReason}
                      onChange={(e) => setNaReason(e.target.value)}
                      placeholder={`Explain why ${HAZARD_CATEGORY_LABELS[selectedCategory]} is not applicable...`}
                      style={inputStyle}
                    />
                    <div>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleMarkCategoryNa()}
                        style={secondaryBtnStyle}
                      >
                        Mark {HAZARD_CATEGORY_LABELS[selectedCategory]} as N/A
                      </button>
                    </div>
                  </div>
                )
              )}
            </div>
          )}

          {/* STEP 2: Hazard / Event / Consequence */}
          {wizardStep === 2 && (
            <div style={{ display: 'grid', gap: 18 }}>
              <div style={aiBoxStyle}>
                <strong style={{ fontSize: 16 }}>
                  AI HEC Suggestions — {HAZARD_CATEGORY_LABELS[selectedCategory]}
                </strong>
                <p style={{ margin: '4px 0 10px', fontSize: 15, color: 'var(--muted)' }}>
                  Click a suggestion to populate Hazard, Event, and Consequence, or type your own below.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {getHecSuggestions(
                    selectedCategory,
                    activeActivity?.name ?? '',
                    activeActivity?.equipment ?? [],
                    assessment.processName
                  ).map((item) => (
                    <button
                      key={item.hazard}
                      type="button"
                      disabled={isLocked}
                      onClick={() => {
                        setHazardText(item.hazard);
                        setEventText(item.event);
                        setConsequenceText(item.consequence);
                      }}
                      style={chipBtnStyle(hazardText === item.hazard)}
                    >
                      {item.hazard}
                    </button>
                  ))}
                </div>
                {selectedCategory === 'CHEMICAL' && (
                  <div
                    style={{
                      marginTop: 12,
                      padding: 12,
                      borderRadius: 10,
                      background: '#fff7ed',
                      border: '1px solid #fdba74',
                      fontSize: 15,
                      color: '#9a3412',
                    }}
                  >
                    <strong>Chemical Scope Reminder:</strong> {CHEMICAL_SCOPE_REMINDER}
                  </div>
                )}
              </div>

              <label style={fieldLabelStyle}>
                <span>1. Hazard (Source / Condition) *</span>
                <input
                  value={hazardText}
                  disabled={isLocked}
                  onChange={(e) => setHazardText(e.target.value)}
                  placeholder="Source or hazardous condition"
                  style={inputStyle}
                />
              </label>

              <label style={fieldLabelStyle}>
                <span>2. Event (What can happen?) *</span>
                <input
                  value={eventText}
                  disabled={isLocked}
                  onChange={(e) => setEventText(e.target.value)}
                  placeholder="Contact, exposure, release, fall..."
                  style={inputStyle}
                />
              </label>

              <label style={fieldLabelStyle}>
                <span>3. Consequence (Resulting injury / harm) *</span>
                <input
                  value={consequenceText}
                  disabled={isLocked}
                  onChange={(e) => setConsequenceText(e.target.value)}
                  placeholder="Injury, ill health, property damage..."
                  style={inputStyle}
                />
              </label>
            </div>
          )}

          {/* STEP 3: Existing Controls & Table 1 Likelihood */}
          {wizardStep === 3 && (
            <div style={{ display: 'grid', gap: 18 }}>
              <div style={aiBoxStyle}>
                <strong style={{ fontSize: 16 }}>1. Existing Controls Suggestions</strong>
                <p style={{ margin: '4px 0 10px', fontSize: 15, color: 'var(--muted)' }}>
                  Select controls already in place at the workplace.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {getExistingControlSuggestions(hazardText, activeActivity?.equipment ?? []).map(
                    (ctrl) => (
                      <button
                        key={ctrl}
                        type="button"
                        disabled={isLocked}
                        onClick={() => addExistingControlSuggestion(ctrl)}
                        style={chipBtnStyle(existingControl.includes(ctrl))}
                      >
                        ＋ {ctrl}
                      </button>
                    )
                  )}
                </div>
              </div>

              <label style={fieldLabelStyle}>
                <span>Existing Controls — Assessor Input *</span>
                <textarea
                  rows={4}
                  disabled={isLocked}
                  value={existingControl}
                  onChange={(e) => setExistingControl(e.target.value)}
                  placeholder="List existing controls currently implemented, one per line..."
                  style={{ ...inputStyle, minHeight: 110, padding: 12 }}
                />
              </label>

              <div style={{ display: 'grid', gap: 12 }}>
                <strong style={{ fontSize: 16 }}>
                  2. DOSH Table 1 — Detailed Factor Selection (39 Factors)
                </strong>
                {[0, 1, 2].map((idx) => (
                  <label key={idx} style={fieldLabelStyle}>
                    <span>Table 1 Factor {idx + 1}{idx === 0 ? ' *' : ' (Optional)'}</span>
                    <select
                      disabled={isLocked}
                      value={table1Keys[idx]}
                      onChange={(e) => {
                        const next: [string, string, string] = [...table1Keys] as [
                          string,
                          string,
                          string,
                        ];
                        next[idx] = e.target.value;
                        setTable1Keys(next);
                      }}
                      style={inputStyle}
                    >
                      <option value="">{idx === 0 ? 'Select DOSH Table 1 factor' : 'None'}</option>
                      {DOSH_TABLE1_FACTORS.map((f) => (
                        <option key={f.key} value={f.key}>
                          {formatTable1OptionLabel(f)}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>

              {table1Result.factors.length > 0 && (
                <div style={aiBoxStyle}>
                  <strong style={{ fontSize: 16 }}>Selected Table 1 Factor(s)</strong>
                  <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
                    {table1Result.factors.map((f) => (
                      <div key={f.key} style={{ fontSize: 15 }}>
                        <strong>
                          {f.key} · Factor {f.factor}({f.sub}) — {f.title}:
                        </strong>{' '}
                        {f.description}
                      </div>
                    ))}
                  </div>
                  {table1Result.mixedLevels && (
                    <div
                      style={{
                        marginTop: 10,
                        padding: 10,
                        borderRadius: 8,
                        background: '#fef9c3',
                        color: '#854d0e',
                        fontSize: 15,
                      }}
                    >
                      Mixed Likelihood factors selected: conservative rating uses highest Likelihood (L{likelihood}).
                    </div>
                  )}
                </div>
              )}

              <div
                style={{
                  padding: 16,
                  borderRadius: 12,
                  border: '1px solid var(--line)',
                  background: '#f8fafc',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontSize: 14, color: 'var(--muted)', fontWeight: 700 }}>
                    AUTOMATIC LIKELIHOOD (FROM TABLE 1)
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--navy)' }}>
                    {likelihood ? `L${likelihood} — ${getLikelihoodLabel(likelihood)}` : 'Not selected'}
                  </div>
                </div>
              </div>

              <label style={fieldLabelStyle}>
                <span>Supporting Explanation</span>
                <textarea
                  rows={3}
                  disabled={isLocked}
                  value={supportNotes}
                  onChange={(e) => setSupportNotes(e.target.value)}
                  placeholder="Explain why the selected Table 1 factor(s) apply to actual exposure & existing controls..."
                  style={{ ...inputStyle, minHeight: 90, padding: 12 }}
                />
              </label>
            </div>
          )}

          {/* STEP 4: Severity & 5x5 Matrix */}
          {wizardStep === 4 && (
            <div style={{ display: 'grid', gap: 18 }}>
              <div style={{ display: 'grid', gap: 10 }}>
                {SEVERITY_SCALE.map((item) => {
                  const selected = severity === item.score;
                  return (
                    <button
                      key={item.score}
                      type="button"
                      disabled={isLocked}
                      onClick={() => setSeverity(item.score)}
                      style={{
                        minHeight: 58,
                        padding: '12px 16px',
                        borderRadius: 12,
                        border: `2px solid ${selected ? 'var(--blue)' : 'var(--line)'}`,
                        background: selected ? 'var(--blue-soft)' : '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 16,
                        textAlign: 'left',
                      }}
                    >
                      <span
                        style={{
                          minWidth: 44,
                          height: 44,
                          borderRadius: 10,
                          background: selected ? 'var(--blue)' : '#e2e8f0',
                          color: selected ? '#ffffff' : 'var(--navy)',
                          display: 'grid',
                          placeItems: 'center',
                          fontWeight: 800,
                          fontSize: 16,
                        }}
                      >
                        S{item.score}
                      </span>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: 16, color: 'var(--navy)' }}>
                          {item.label}
                        </div>
                        <div style={{ fontSize: 15, color: 'var(--muted)' }}>{item.description}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 5x5 LxS Matrix */}
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 10,
                    flexWrap: 'wrap',
                    gap: 10,
                  }}
                >
                  <strong style={{ fontSize: 17, color: 'var(--navy)' }}>
                    5×5 Risk Matrix (L × S)
                  </strong>
                  <span
                    style={{
                      padding: '6px 14px',
                      borderRadius: 999,
                      fontWeight: 800,
                      fontSize: 15,
                      background: rmnStyle.bg,
                      color: rmnStyle.color,
                      border: `1px solid ${rmnStyle.border}`,
                    }}
                  >
                    RMN: {rmn ?? '—'} · {rmnStyle.label}
                  </span>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '64px repeat(5, minmax(50px, 1fr))',
                    gap: 6,
                  }}
                >
                  <div style={matrixHeadStyle}>L \ S</div>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <div key={s} style={matrixHeadStyle}>
                      S{s}
                    </div>
                  ))}
                  {matrixRows.map((row) => (
                    <div key={row[0].likelihood} style={{ display: 'contents' }}>
                      <div style={matrixHeadStyle}>L{row[0].likelihood}</div>
                      {row.map((cell) => {
                        const style = getRiskBandStyle(cell.band);
                        const active =
                          cell.likelihood === likelihood && cell.severity === severity;
                        return (
                          <div
                            key={`${cell.likelihood}-${cell.severity}`}
                            style={{
                              minHeight: 44,
                              borderRadius: 8,
                              background: style.bg,
                              color: style.color,
                              border: active ? '3px solid #071c37' : `1px solid ${style.border}`,
                              display: 'grid',
                              placeItems: 'center',
                              fontWeight: active ? 900 : 700,
                              fontSize: 16,
                            }}
                          >
                            {cell.rmn}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Initial Risk Review */}
          {wizardStep === 5 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 18 }}>
              <div style={{ display: 'grid', gap: 12 }}>
                <div>
                  <div style={reviewLabelStyle}>Hazard</div>
                  <div style={{ fontSize: 16 }}>{hazardText || '—'}</div>
                </div>
                <div>
                  <div style={reviewLabelStyle}>Event</div>
                  <div style={{ fontSize: 16 }}>{eventText || '—'}</div>
                </div>
                <div>
                  <div style={reviewLabelStyle}>Consequence</div>
                  <div style={{ fontSize: 16 }}>{consequenceText || '—'}</div>
                </div>
              </div>
              <div style={{ display: 'grid', gap: 12 }}>
                <div>
                  <div style={reviewLabelStyle}>Existing Controls</div>
                  <div style={{ fontSize: 16, whiteSpace: 'pre-line' }}>
                    {existingControl || '—'}
                  </div>
                </div>
                <div>
                  <div style={reviewLabelStyle}>DOSH Table 1 Factors</div>
                  <div style={{ fontSize: 15 }}>
                    {table1Result.factors.map((f) => `${f.key}: ${f.description}`).join(' / ') || '—'}
                  </div>
                </div>
                <div
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    background: rmnStyle.bg,
                    border: `1px solid ${rmnStyle.border}`,
                    color: rmnStyle.color,
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 700 }}>INITIAL RISK SCORE</div>
                  <div style={{ fontSize: 26, fontWeight: 900 }}>
                    RMN {rmn ?? '—'} (L{likelihood || '—'} × S{severity || '—'}) · {rmnBand}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: POP Controls with Owner & Due Date */}
          {wizardStep === 6 && (
            <div style={{ display: 'grid', gap: 18 }}>
              <div style={aiBoxStyle}>
                <label style={fieldLabelStyle}>
                  <span>Additional Controls / POP Requirement</span>
                  <select
                    disabled={isLocked}
                    value={popNA ? 'na' : 'controls'}
                    onChange={(e) => setPopNA(e.target.value === 'na')}
                    style={inputStyle}
                  >
                    <option value="controls">Additional Controls Required (POP Hierarchy)</option>
                    <option value="na">N/A — No Additional Controls Required</option>
                  </select>
                </label>

                {popNA && (
                  <label style={{ ...fieldLabelStyle, marginTop: 12 }}>
                    <span>N/A Reason *</span>
                    <textarea
                      rows={3}
                      disabled={isLocked}
                      value={popNAReason}
                      onChange={(e) => setPopNAReason(e.target.value)}
                      placeholder="Explain why no additional POP control is required..."
                      style={{ ...inputStyle, minHeight: 80, padding: 12 }}
                    />
                  </label>
                )}
              </div>

              {!popNA && (
                <div style={{ display: 'grid', gap: 16 }}>
                  {POP_LEVELS.map((level, idx) => {
                    const suggestions = getPopSuggestions(level, {
                      hazardText,
                      eventText,
                      consequenceText,
                      existingControl,
                      equipment: activeActivity?.equipment ?? [],
                    });
                    return (
                      <div
                        key={level}
                        style={{
                          border: '1px solid var(--line)',
                          borderRadius: 12,
                          padding: 14,
                          background: '#fafcff',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 10,
                            flexWrap: 'wrap',
                            marginBottom: 8,
                          }}
                        >
                          <strong style={{ fontSize: 16, color: 'var(--navy)' }}>
                            {idx + 1}. {POP_LEVEL_LABELS[level]}
                          </strong>
                          {!isLocked && (
                            <button
                              type="button"
                              onClick={() => addPopControlRow(level, '')}
                              style={{ ...secondaryBtnStyle, minHeight: 44 }}
                            >
                              ＋ Custom {POP_LEVEL_LABELS[level]}
                            </button>
                          )}
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                          {suggestions.map((sug) => (
                            <button
                              key={sug}
                              type="button"
                              disabled={isLocked}
                              onClick={() => addPopControlRow(level, sug)}
                              style={chipBtnStyle(
                                controls.some(
                                  (c) => c.popLevel === level && c.description === sug
                                )
                              )}
                            >
                              ＋ {sug}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}

                  <div style={{ display: 'grid', gap: 12 }}>
                    <strong style={{ fontSize: 17, color: 'var(--navy)' }}>
                      Selected Controls ({controls.length}) — Owner &amp; Due Date
                    </strong>
                    {controls.length === 0 ? (
                      <p style={{ margin: 0, color: 'var(--muted)', fontSize: 15 }}>
                        Click any suggestion above or add a custom POP control.
                      </p>
                    ) : (
                      controls.map((ctrl, idx) => (
                        <div
                          key={`${ctrl.popLevel}-${idx}`}
                          style={{
                            border: '1px solid var(--line)',
                            borderRadius: 12,
                            padding: 14,
                            background: '#ffffff',
                            display: 'grid',
                            gap: 10,
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: 10,
                            }}
                          >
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
                              {POP_LEVEL_LABELS[ctrl.popLevel]}
                            </span>
                            {!isLocked && (
                              <button
                                type="button"
                                onClick={() => removeControlRow(idx)}
                                style={{ ...secondaryBtnStyle, minHeight: 44 }}
                              >
                                Remove
                              </button>
                            )}
                          </div>
                          <input
                            value={ctrl.description}
                            disabled={isLocked}
                            onChange={(e) =>
                              updateControlRow(idx, { description: e.target.value })
                            }
                            placeholder="Control description..."
                            style={inputStyle}
                          />
                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                              gap: 10,
                            }}
                          >
                            <label style={fieldLabelStyle}>
                              <span>Status</span>
                              <select
                                disabled={isLocked}
                                value={ctrl.status}
                                onChange={(e) =>
                                  updateControlRow(idx, {
                                    status: e.target.value as ControlStatusValue,
                                  })
                                }
                                style={inputStyle}
                              >
                                {CONTROL_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {CONTROL_STATUS_LABELS[st]}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <label style={fieldLabelStyle}>
                              <span>Action Owner</span>
                              <select
                                disabled={isLocked}
                                value={ctrl.ownerId}
                                onChange={(e) => updateControlRow(idx, { ownerId: e.target.value })}
                                style={inputStyle}
                              >
                                <option value="">Unassigned</option>
                                {assignableUsers.map((u) => (
                                  <option key={u.id} value={u.id}>
                                    {u.fullName} ({u.roleLabel})
                                  </option>
                                ))}
                              </select>
                            </label>
                            <label style={fieldLabelStyle}>
                              <span>Due Date</span>
                              <input
                                type="date"
                                disabled={isLocked}
                                value={ctrl.dueDate}
                                onChange={(e) => updateControlRow(idx, { dueDate: e.target.value })}
                                style={inputStyle}
                              />
                            </label>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 7: Residual Risk & Remarks */}
          {wizardStep === 7 && (
            <div style={{ display: 'grid', gap: 18 }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: 16,
                }}
              >
                <label style={fieldLabelStyle}>
                  <span>Residual Likelihood (L′) *</span>
                  <select
                    disabled={isLocked}
                    value={residualL || ''}
                    onChange={(e) => setResidualL(Number(e.target.value) || 0)}
                    style={inputStyle}
                  >
                    <option value="">Select L′</option>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        L′{n} — {getLikelihoodLabel(n)}
                      </option>
                    ))}
                  </select>
                </label>

                <label style={fieldLabelStyle}>
                  <span>Residual Severity (S′) *</span>
                  <select
                    disabled={isLocked}
                    value={residualS || ''}
                    onChange={(e) => setResidualS(Number(e.target.value) || 0)}
                    style={inputStyle}
                  >
                    <option value="">Select S′</option>
                    {SEVERITY_SCALE.map((s) => (
                      <option key={s.score} value={s.score}>
                        S′{s.score} — {s.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div
                style={{
                  padding: 16,
                  borderRadius: 12,
                  background: resStyle.bg,
                  border: `1px solid ${resStyle.border}`,
                  color: resStyle.color,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>RESIDUAL RISK RATING</div>
                  <strong style={{ fontSize: 22 }}>
                    RMN′ {resRmn ?? '—'} · {resStyle.label}
                  </strong>
                </div>
                <div style={{ fontSize: 15, fontWeight: 700 }}>
                  Initial RMN: {rmn ?? '—'} → Residual RMN′: {resRmn ?? '—'}
                </div>
              </div>

              {criticalNotes.length > 0 && (
                <div
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    borderLeft: '4px solid var(--red)',
                    background: '#fff5f5',
                    color: '#991b1b',
                    fontSize: 15,
                  }}
                >
                  <strong>Critical Precautions (S4 / S5)</strong>
                  <ul style={{ margin: '8px 0 0', paddingLeft: 20 }}>
                    {criticalNotes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </div>
              )}

              <label style={fieldLabelStyle}>
                <span>Remarks / Critical Precautions</span>
                <textarea
                  rows={4}
                  disabled={isLocked}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder={
                    criticalNotes.length > 0
                      ? criticalNotes.join('\n')
                      : 'Record monitoring notes or critical precautions...'
                  }
                  style={{ ...inputStyle, minHeight: 110, padding: 12 }}
                />
              </label>
            </div>
          )}

          {/* Footer Navigation Buttons */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              marginTop: 22,
              paddingTop: 18,
              borderTop: '1px solid var(--line)',
              flexWrap: 'wrap',
            }}
          >
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                if (wizardStep > 1) onStepChange(wizardStep - 1);
              }}
              disabled={wizardStep === 1}
              style={secondaryBtnStyle}
            >
              ← Back
            </button>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {!isLocked && wizardStep >= 2 && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void saveHazardToDb(false)}
                  style={secondaryBtnStyle}
                >
                  {busy ? 'Saving…' : 'Save Draft'}
                </button>
              )}
              {wizardStep < 7 ? (
                <button type="button" onClick={handleNext} style={primaryBtnStyle}>
                  Next: {WIZARD_STEPS[wizardStep]?.title} →
                </button>
              ) : (
                !isLocked && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleNext}
                    style={primaryBtnStyle}
                  >
                    {busy ? 'Saving…' : 'Save & Continue →'}
                  </button>
                )
              )}
            </div>
          </div>
        </div>

        {/* Right Aside: Progress Ring, Quick Guide, Live Compact Preview */}
        <aside style={{ display: 'grid', gap: 16 }}>
          <div style={cardStyle}>
            <h3 style={{ margin: '0 0 14px', fontSize: 18, color: 'var(--navy)' }}>
              Assessment Progress
            </h3>
            <div
              style={{
                width: 112,
                height: 112,
                borderRadius: '50%',
                margin: '0 auto',
                background: `conic-gradient(var(--blue) ${progressPct}%, #e2e8f0 0)`,
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <div
                style={{
                  width: 84,
                  height: 84,
                  borderRadius: '50%',
                  background: '#ffffff',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 22,
                  fontWeight: 800,
                  color: 'var(--navy)',
                }}
              >
                {progressPct}%
              </div>
            </div>
            <div style={{ textAlign: 'center', fontSize: 15, color: 'var(--muted)', marginTop: 10 }}>
              Step {wizardStep} of 7 · {currentStepMeta.title}
            </div>
          </div>

          <div style={cardStyle}>
            <h3 style={{ margin: '0 0 8px', fontSize: 18, color: 'var(--navy)' }}>Quick Guide</h3>
            <p style={{ margin: 0, fontSize: 15, color: 'var(--muted)', lineHeight: 1.5 }}>
              {currentStepMeta.guide}
            </p>
          </div>

          <div style={cardStyle}>
            <h3 style={{ margin: '0 0 8px', fontSize: 18, color: 'var(--navy)' }}>
              HIRARC Preview
            </h3>
            <div style={{ display: 'grid', gap: 8, fontSize: 15 }}>
              {activeActivity ? (
                HAZARD_CATEGORIES.map((cat) => {
                  const haz = activeActivity.hazards.find((h) => h.category === cat);
                  const na = activeActivity.naCategories[cat];
                  return (
                    <div
                      key={cat}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        padding: '6px 0',
                        borderBottom: '1px solid #eef2f6',
                      }}
                    >
                      <span>{HAZARD_CATEGORY_LABELS[cat]}</span>
                      <strong>
                        {haz ? `RMN ${haz.rmn}` : na ? 'N/A' : 'Pending'}
                      </strong>
                    </div>
                  );
                })
              ) : (
                <span style={{ color: 'var(--muted)' }}>No activity selected.</span>
              )}
            </div>
            <button
              type="button"
              onClick={onOpenReview}
              style={{ ...secondaryBtnStyle, width: '100%', marginTop: 12 }}
            >
              Open Full HIRARC Table
            </button>
          </div>
        </aside>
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
  color: 'var(--text)',
};

const inputStyle: React.CSSProperties = {
  minHeight: 44,
  padding: '8px 12px',
  borderRadius: 10,
  border: '1px solid var(--line)',
  background: '#ffffff',
  fontSize: 16,
  color: 'var(--text)',
  width: '100%',
};

const aiBoxStyle: React.CSSProperties = {
  background: '#f6f9ff',
  border: '1px solid #d7e5ff',
  borderRadius: 12,
  padding: 14,
};

const chipBtnStyle = (selected: boolean): React.CSSProperties => ({
  minHeight: 44,
  padding: '8px 14px',
  borderRadius: 999,
  border: `1px solid ${selected ? 'var(--blue)' : '#cbd5e1'}`,
  background: selected ? 'var(--blue)' : '#ffffff',
  color: selected ? '#ffffff' : 'var(--text)',
  fontWeight: 600,
  fontSize: 15,
  textAlign: 'left',
});

const matrixHeadStyle: React.CSSProperties = {
  minHeight: 40,
  display: 'grid',
  placeItems: 'center',
  fontWeight: 800,
  fontSize: 14,
  background: '#f1f5f9',
  color: 'var(--navy)',
  borderRadius: 8,
};

const reviewLabelStyle: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 700,
  color: 'var(--muted)',
  textTransform: 'uppercase',
};

const primaryBtnStyle: React.CSSProperties = {
  minHeight: 44,
  padding: '0 20px',
  borderRadius: 10,
  border: 'none',
  background: 'var(--blue)',
  color: '#ffffff',
  fontWeight: 700,
  fontSize: 16,
};

const primaryOutlineBtnStyle: React.CSSProperties = {
  minHeight: 44,
  padding: '0 16px',
  borderRadius: 10,
  border: '1px solid var(--blue)',
  background: '#eaf2ff',
  color: '#0a315e',
  fontWeight: 700,
  fontSize: 15,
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

const errorBannerStyle: React.CSSProperties = {
  padding: '12px 16px',
  borderRadius: 12,
  background: '#fee2e2',
  color: '#991b1b',
  border: '1px solid #fca5a5',
  fontWeight: 600,
  fontSize: 16,
};

const successBannerStyle: React.CSSProperties = {
  padding: '12px 16px',
  borderRadius: 12,
  background: '#dcfce7',
  color: '#166534',
  border: '1px solid #86efac',
  fontWeight: 600,
  fontSize: 16,
};
