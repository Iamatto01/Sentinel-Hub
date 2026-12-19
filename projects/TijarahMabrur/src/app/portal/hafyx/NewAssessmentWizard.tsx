'use client';

import { useState } from 'react';
import {
  getActivitySuggestions,
  getEquipmentSuggestions,
  getProcessesForIndustry,
  HAFYX_INDUSTRIES,
} from '@/lib/hafyx-library';
import type { SerializedAssessment } from '@/lib/hafyx-validation';

interface OrganisationOption {
  id: string;
  name: string;
}

interface NewAssessmentWizardProps {
  organisations: OrganisationOption[];
  defaultOrgId: string;
  defaultAssessorName: string;
  isStaff: boolean;
  onCreated: (assessment: SerializedAssessment) => void;
  onCancel: () => void;
}

export function NewAssessmentWizard({
  organisations,
  defaultOrgId,
  defaultAssessorName,
  isStaff,
  onCreated,
  onCancel,
}: NewAssessmentWizardProps) {
  const [orgId, setOrgId] = useState(defaultOrgId);
  const [department, setDepartment] = useState('');
  const [location, setLocation] = useState('');
  const [assessmentDate, setAssessmentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [assessorName, setAssessorName] = useState(defaultAssessorName);
  const [referenceNo, setReferenceNo] = useState('');
  const [description, setDescription] = useState('');

  const [industry, setIndustry] = useState('');
  const [customIndustry, setCustomIndustry] = useState('');
  const [selectedProcess, setSelectedProcess] = useState('');
  const [customProcess, setCustomProcess] = useState('');

  const [selectedEquipment, setSelectedEquipment] = useState<string[]>([]);
  const [customEquipment, setCustomEquipment] = useState('');

  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  const [customActivity, setCustomActivity] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const effectiveIndustry = customIndustry.trim() || industry;
  const processOptions = effectiveIndustry ? getProcessesForIndustry(effectiveIndustry) : [];
  const effectiveProcess =
    selectedProcess === '__OTHER__' ? customProcess.trim() : selectedProcess;
  const equipmentIdeas = getEquipmentSuggestions(effectiveProcess);
  const activityIdeas = getActivitySuggestions(effectiveProcess);

  const step1Done = Boolean(effectiveIndustry);
  const step2Done = Boolean(effectiveProcess);
  const step3Done = selectedEquipment.length > 0;
  const step4Done = selectedActivities.length > 0;
  const step5Ready = step1Done && step2Done && step4Done && Boolean(location.trim());

  function handleIndustryChange(nextVal: string) {
    setIndustry(nextVal);
    setSelectedProcess('');
    setCustomProcess('');
    setSelectedEquipment([]);
    setSelectedActivities([]);
  }

  function handleProcessChange(nextVal: string) {
    setSelectedProcess(nextVal);
    if (nextVal !== '__OTHER__') setCustomProcess('');
    setSelectedEquipment([]);
    setSelectedActivities([]);
  }

  function toggleEquipment(item: string) {
    setSelectedEquipment((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  }

  function addCustomEquipment() {
    const val = customEquipment.trim();
    if (val && !selectedEquipment.includes(val)) {
      setSelectedEquipment((prev) => [...prev, val]);
    }
    setCustomEquipment('');
  }

  function toggleActivity(item: string) {
    setSelectedActivities((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  }

  function addCustomActivity() {
    const val = customActivity.trim();
    if (val && !selectedActivities.includes(val)) {
      setSelectedActivities((prev) => [...prev, val]);
    }
    setCustomActivity('');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!effectiveIndustry) {
      setErrorMsg('Please select or enter an Industry / Business Type.');
      return;
    }
    if (!effectiveProcess) {
      setErrorMsg('Please select or enter a Process Name.');
      return;
    }
    if (!location.trim()) {
      setErrorMsg('Please enter the Workplace / Location.');
      return;
    }
    if (selectedActivities.length === 0) {
      setErrorMsg('Select at least one suggested work activity or add your own.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/hirarc/assessments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orgId: orgId || undefined,
          referenceNo: referenceNo.trim() || undefined,
          industry: effectiveIndustry,
          processName: effectiveProcess,
          department: department.trim() || undefined,
          location: location.trim(),
          assessmentDate,
          description: description.trim() || undefined,
          equipmentList: selectedEquipment,
          activities: selectedActivities.map((name) => ({
            name,
            equipment: selectedEquipment,
          })),
        }),
      });
      const data = (await res.json()) as { assessment?: SerializedAssessment; error?: string };
      if (!res.ok || !data.assessment) {
        setErrorMsg(data.error || 'Unable to create HIRARC assessment');
        return;
      }
      onCreated(data.assessment);
    } catch {
      setErrorMsg('Network error creating HIRARC assessment');
    } finally {
      setSubmitting(false);
    }
  }

  const stepsMeta = [
    { num: 1, label: '1. Industry', done: step1Done },
    { num: 2, label: '2. Process', done: step2Done },
    { num: 3, label: '3. Equipment', done: step3Done },
    { num: 4, label: '4. Activities', done: step4Done },
    { num: 5, label: '5. Confirm', done: step5Ready },
  ];

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: '0 0 4px', fontSize: 26, color: 'var(--navy)' }}>
            New HIRARC Assessment
          </h2>
          <p style={{ margin: 0, fontSize: 16, color: 'var(--muted)' }}>
            5-step guided setup with DOSH Malaysia industry, equipment, and activity intelligence.
          </p>
        </div>
        <button type="button" onClick={onCancel} style={secondaryBtnStyle}>
          Cancel
        </button>
      </div>

      {/* 5-Step Progress Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: 10,
        }}
      >
        {stepsMeta.map((s) => (
          <div
            key={s.num}
            style={{
              padding: '12px 14px',
              borderRadius: 12,
              border: `1px solid ${s.done ? '#86efac' : 'var(--line)'}`,
              background: s.done ? '#dcfce7' : '#ffffff',
              color: s.done ? '#166534' : 'var(--text)',
              fontWeight: 700,
              fontSize: 15,
            }}
          >
            {s.done ? '✓ ' : ''}
            {s.label}
          </div>
        ))}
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
            fontSize: 16,
          }}
        >
          {errorMsg}
        </div>
      )}

      {/* Metadata Card */}
      <div style={cardStyle}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 16,
          }}
        >
          {isStaff && (
            <label style={fieldLabelStyle}>
              <span>Client Organisation</span>
              <select value={orgId} onChange={(e) => setOrgId(e.target.value)} style={inputStyle}>
                <option value="">Select organisation</option>
                {organisations.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label style={fieldLabelStyle}>
            <span>Department</span>
            <input
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="e.g. Production"
              style={inputStyle}
            />
          </label>
          <label style={fieldLabelStyle}>
            <span>Workplace / Location *</span>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Workshop / Plant / Site"
              style={inputStyle}
            />
          </label>
          <label style={fieldLabelStyle}>
            <span>Assessment Date</span>
            <input
              type="date"
              value={assessmentDate}
              onChange={(e) => setAssessmentDate(e.target.value)}
              style={inputStyle}
            />
          </label>
          <label style={fieldLabelStyle}>
            <span>Risk Assessor</span>
            <input value={assessorName} disabled style={{ ...inputStyle, background: '#f8fafc' }} />
          </label>
          <label style={fieldLabelStyle}>
            <span>Reference No. (optional)</span>
            <input
              value={referenceNo}
              onChange={(e) => setReferenceNo(e.target.value)}
              placeholder="Auto-generated if blank"
              style={inputStyle}
            />
          </label>
        </div>
      </div>

      {/* Step 1: Industry */}
      <div style={cardStyle}>
        <div style={sectionHeaderStyle}>
          <div>
            <h3 style={sectionTitleStyle}>1. Industry / Business Type</h3>
            <p style={sectionSubStyle}>Choose from 22 industries or enter a custom industry.</p>
          </div>
          <span style={statusPillStyle(step1Done)}>{step1Done ? 'Complete' : 'Pending'}</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
          <label style={fieldLabelStyle}>
            <span>Industry</span>
            <select
              value={industry}
              onChange={(e) => handleIndustryChange(e.target.value)}
              style={inputStyle}
            >
              <option value="">Select industry</option>
              {HAFYX_INDUSTRIES.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </select>
          </label>
          <label style={fieldLabelStyle}>
            <span>Other / Custom Industry</span>
            <input
              value={customIndustry}
              onChange={(e) => {
                setCustomIndustry(e.target.value);
                setSelectedProcess('');
                setSelectedEquipment([]);
                setSelectedActivities([]);
              }}
              placeholder="Type industry if not listed"
              style={inputStyle}
            />
          </label>
        </div>
      </div>

      {/* Step 2: Process */}
      <div style={cardStyle}>
        <div style={sectionHeaderStyle}>
          <div>
            <h3 style={sectionTitleStyle}>2. Process</h3>
            <p style={sectionSubStyle}>
              Choose a typical process for the selected industry or add your own.
            </p>
          </div>
          <span style={statusPillStyle(step2Done)}>{step2Done ? 'Complete' : 'Pending'}</span>
        </div>
        <div style={{ display: 'grid', gap: 14 }}>
          <label style={fieldLabelStyle}>
            <span>Process Name</span>
            <select
              value={selectedProcess}
              onChange={(e) => handleProcessChange(e.target.value)}
              disabled={!effectiveIndustry}
              style={inputStyle}
            >
              <option value="">
                {effectiveIndustry ? 'Select process' : 'Select industry first'}
              </option>
              {processOptions.map((proc) => (
                <option key={proc} value={proc}>
                  {proc}
                </option>
              ))}
              {effectiveIndustry && <option value="__OTHER__">＋ Add Other Process</option>}
            </select>
          </label>
          {selectedProcess === '__OTHER__' && (
            <label style={fieldLabelStyle}>
              <span>Other / Custom Process</span>
              <input
                value={customProcess}
                onChange={(e) => setCustomProcess(e.target.value)}
                placeholder="Type the actual process name"
                style={inputStyle}
              />
            </label>
          )}
        </div>
      </div>

      {/* Step 3: Equipment */}
      <div style={cardStyle}>
        <div style={sectionHeaderStyle}>
          <div>
            <h3 style={sectionTitleStyle}>3. Machinery, Equipment &amp; Tools</h3>
            <p style={sectionSubStyle}>
              AI suggestions are based on the Process Name. Select equipment actually used or add your own.
            </p>
          </div>
          <span style={statusPillStyle(step3Done)}>
            {step3Done ? `${selectedEquipment.length} Selected` : 'Optional'}
          </span>
        </div>

        <div style={aiBoxStyle}>
          <strong style={{ fontSize: 15 }}>AI Equipment Suggestions</strong>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
            {equipmentIdeas.length === 0 ? (
              <span style={{ fontSize: 15, color: 'var(--muted)' }}>
                {effectiveProcess
                  ? 'No preset equipment for this process — add your own below.'
                  : 'Select or enter a process first.'}
              </span>
            ) : (
              equipmentIdeas.map((eq) => {
                const active = selectedEquipment.includes(eq);
                return (
                  <button
                    key={eq}
                    type="button"
                    onClick={() => toggleEquipment(eq)}
                    style={chipBtnStyle(active)}
                  >
                    {active ? '✓ ' : '＋ '}
                    {eq}
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
          <input
            value={customEquipment}
            onChange={(e) => setCustomEquipment(e.target.value)}
            placeholder="Add equipment, e.g. Forklift, Angle grinder"
            style={{ ...inputStyle, flex: '1 1 260px' }}
          />
          <button type="button" onClick={addCustomEquipment} style={secondaryBtnStyle}>
            ＋ Add Equipment
          </button>
        </div>

        {selectedEquipment.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            {selectedEquipment.map((eq) => (
              <span key={eq} style={selectedBadgeStyle}>
                {eq}
                <button
                  type="button"
                  onClick={() => toggleEquipment(eq)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: '#1e3a8a',
                    fontWeight: 800,
                    marginLeft: 8,
                    minHeight: 28,
                  }}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Step 4: Activities */}
      <div style={cardStyle}>
        <div style={sectionHeaderStyle}>
          <div>
            <h3 style={sectionTitleStyle}>4. Initial Work Activities *</h3>
            <p style={sectionSubStyle}>
              Select suggested work activities for this process or add workplace-specific activities.
            </p>
          </div>
          <span style={statusPillStyle(step4Done)}>
            {step4Done ? `${selectedActivities.length} Selected` : 'Pending'}
          </span>
        </div>

        <div style={aiBoxStyle}>
          <strong style={{ fontSize: 15 }}>AI Activity Suggestions</strong>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
            {activityIdeas.length === 0 ? (
              <span style={{ fontSize: 15, color: 'var(--muted)' }}>
                Select or enter a process first.
              </span>
            ) : (
              activityIdeas.map((act) => {
                const active = selectedActivities.includes(act);
                return (
                  <button
                    key={act}
                    type="button"
                    onClick={() => toggleActivity(act)}
                    style={chipBtnStyle(active)}
                  >
                    {active ? '✓ ' : '＋ '}
                    {act}
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
          <input
            value={customActivity}
            onChange={(e) => setCustomActivity(e.target.value)}
            placeholder="Add work activity, e.g. Grinding welded joint"
            style={{ ...inputStyle, flex: '1 1 260px' }}
          />
          <button type="button" onClick={addCustomActivity} style={secondaryBtnStyle}>
            ＋ Add Activity
          </button>
        </div>

        {selectedActivities.length > 0 && (
          <div style={{ display: 'grid', gap: 8, marginTop: 12 }}>
            {selectedActivities.map((act, idx) => (
              <div
                key={act}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 14px',
                  borderRadius: 10,
                  background: '#f8fafc',
                  border: '1px solid var(--line)',
                  fontSize: 15,
                }}
              >
                <span>
                  <strong>{idx + 1}.</strong> {act}
                </span>
                <button
                  type="button"
                  onClick={() => toggleActivity(act)}
                  style={{ ...secondaryBtnStyle, minHeight: 38, padding: '0 12px' }}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Step 5: Confirm */}
      <div style={cardStyle}>
        <div style={sectionHeaderStyle}>
          <div>
            <h3 style={sectionTitleStyle}>5. Confirm Assessment Setup</h3>
            <p style={sectionSubStyle}>Review setup details before saving to PostgreSQL.</p>
          </div>
          <span style={statusPillStyle(step5Ready)}>{step5Ready ? 'Ready' : 'Pending'}</span>
        </div>

        <label style={fieldLabelStyle}>
          <span>Process Description / Scope</span>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the actual process and operational scope..."
            style={{ ...inputStyle, minHeight: 90, padding: 12 }}
          />
        </label>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 12,
            marginTop: 16,
          }}
        >
          {[
            ['Industry', effectiveIndustry || '—'],
            ['Process', effectiveProcess || '—'],
            ['Equipment Selected', String(selectedEquipment.length)],
            ['Initial Activities', String(selectedActivities.length)],
          ].map(([k, v]) => (
            <div
              key={k}
              style={{
                border: '1px solid var(--line)',
                borderRadius: 10,
                padding: 12,
                background: '#f8fafc',
              }}
            >
              <div style={{ fontSize: 13, color: 'var(--muted)' }}>{k}</div>
              <strong style={{ fontSize: 16, color: 'var(--navy)' }}>{v}</strong>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 20 }}>
          <button type="button" onClick={onCancel} style={secondaryBtnStyle}>
            Cancel
          </button>
          <button type="submit" disabled={submitting} style={primaryBtnStyle}>
            {submitting ? 'Creating Assessment…' : 'Create Assessment & Continue →'}
          </button>
        </div>
      </div>
    </form>
  );
}

const cardStyle: React.CSSProperties = {
  background: '#ffffff',
  border: '1px solid var(--line)',
  borderRadius: 16,
  padding: 22,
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
};

const sectionHeaderStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  gap: 12,
  marginBottom: 14,
};

const sectionTitleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: 19,
  color: 'var(--navy)',
};

const sectionSubStyle: React.CSSProperties = {
  margin: '4px 0 0',
  fontSize: 15,
  color: 'var(--muted)',
};

const statusPillStyle = (ok: boolean): React.CSSProperties => ({
  padding: '5px 12px',
  borderRadius: 999,
  fontSize: 13,
  fontWeight: 700,
  background: ok ? '#dcfce7' : '#f1f5f9',
  color: ok ? '#166534' : '#475569',
});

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
});

const selectedBadgeStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  padding: '6px 12px',
  borderRadius: 999,
  background: '#eaf2ff',
  color: '#0a315e',
  fontWeight: 600,
  fontSize: 15,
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
