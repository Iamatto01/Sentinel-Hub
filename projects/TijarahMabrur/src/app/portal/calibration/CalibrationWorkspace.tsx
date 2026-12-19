'use client';

import { useMemo, useState } from 'react';
import { Activity, CheckCircle2, Plus, Printer, Search, Trash2, XCircle } from 'lucide-react';
import {
  CALIBRATION_INSTRUMENTS,
  CALIBRATION_INSTRUMENT_LABELS,
  computeCalibrationResult,
  type CalibrationEvaluation,
  type CalibrationInstrumentValue,
  type SerializedCalibrationCert,
} from '@/lib/field-service-validation';

interface MachineOption {
  id: string;
  orgId: string;
  organisationName: string;
  name: string;
  registrationNo: string;
  serialNo: string;
}

interface JobOption {
  id: string;
  orgId: string;
  jobNo: string;
}

interface OrganisationOption {
  id: string;
  name: string;
}

interface CalibrationWorkspaceProps {
  initialCertificates: SerializedCalibrationCert[];
  machines: MachineOption[];
  jobs: JobOption[];
  organisations: OrganisationOption[];
  isStaff: boolean;
}

interface SafetyValveRow {
  popPressure: string;
  reseatPressure: string;
}

interface GaugePointRow {
  targetLabel: string;
  reference: string;
  uutUp: string;
  uutDown: string;
}

function buildDefaultGaugePoints(fullScale: number): GaugePointRow[] {
  const fracs = [0, 0.25, 0.5, 0.75, 1];
  return fracs.map((f) => {
    const val = Math.round(fullScale * f * 100) / 100;
    return {
      targetLabel: `${Math.round(f * 100)}% FS`,
      reference: String(val),
      uutUp: String(val),
      uutDown: String(val),
    };
  });
}

export function CalibrationWorkspace({
  initialCertificates,
  machines,
  jobs,
  organisations,
  isStaff,
}: CalibrationWorkspaceProps) {
  const [certificates, setCertificates] = useState<SerializedCalibrationCert[]>(initialCertificates);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | CalibrationInstrumentValue>('ALL');
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  async function handleDeleteCert(certId: string, certNo: string) {
    if (!window.confirm(`Delete calibration certificate ${certNo}? This cannot be undone.`)) return;
    setErrorBanner(null);
    const res = await fetch(`/api/calibration/${certId}`, { method: 'DELETE' });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setErrorBanner(data.error || 'Unable to delete calibration certificate');
      return;
    }
    setCertificates((prev) => prev.filter((item) => item.id !== certId));
  }
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  // Form state
  const [showForm, setShowForm] = useState(isStaff);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [instrumentType, setInstrumentType] = useState<CalibrationInstrumentValue>('SAFETY_VALVE');
  const [orgId, setOrgId] = useState(organisations[0]?.id ?? '');
  const [machineId, setMachineId] = useState('');
  const [jobId, setJobId] = useState('');
  const [tagNo, setTagNo] = useState('');
  const [referenceStandard, setReferenceStandard] = useState('Ashcroft Digital Test Gauge (SIRIM Traceable)');
  const [unit, setUnit] = useState('bar');
  const [calibratedAt, setCalibratedAt] = useState(() => new Date().toISOString().slice(0, 10));
  const [nextDueDate, setNextDueDate] = useState(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1);
    return d.toISOString().slice(0, 10);
  });

  // Safety Valve fields
  const [setPressure, setSetPressure] = useState('10');
  const [svTolerancePct, setSvTolerancePct] = useState('3');
  const [popTests, setPopTests] = useState<SafetyValveRow[]>([
    { popPressure: '10.0', reseatPressure: '9.3' },
    { popPressure: '10.1', reseatPressure: '9.3' },
    { popPressure: '9.9', reseatPressure: '9.2' },
  ]);

  // Pressure Gauge fields
  const [fullScale, setFullScale] = useState('16');
  const [pgTolerancePct, setPgTolerancePct] = useState('1.5');
  const [testPoints, setTestPoints] = useState<GaugePointRow[]>(() => buildDefaultGaugePoints(16));
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const filteredMachines = useMemo(
    () => (orgId ? machines.filter((m) => m.orgId === orgId) : machines),
    [machines, orgId]
  );

  const filteredJobs = useMemo(
    () => (orgId ? jobs.filter((j) => j.orgId === orgId) : jobs),
    [jobs, orgId]
  );

  // Live auto pass/fail evaluation
  const liveEvaluation = useMemo<{ eval: CalibrationEvaluation | null; error: string | null }>(() => {
    try {
      if (instrumentType === 'SAFETY_VALVE') {
        const sp = Number.parseFloat(setPressure);
        const tol = Number.parseFloat(svTolerancePct) || 3;
        if (!Number.isFinite(sp) || sp <= 0) {
          return { eval: null, error: 'Enter a valid Set Pressure (> 0)' };
        }
        const parsedTests = popTests
          .map((t, i) => ({
            trial: i + 1,
            popPressure: Number.parseFloat(t.popPressure),
            reseatPressure: t.reseatPressure.trim() ? Number.parseFloat(t.reseatPressure) : null,
          }))
          .filter((t) => Number.isFinite(t.popPressure) && t.popPressure > 0);
        if (parsedTests.length === 0) {
          return { eval: null, error: 'Add at least one valid pop pressure reading' };
        }
        return {
          eval: computeCalibrationResult({
            instrumentType: 'SAFETY_VALVE',
            setPressure: sp,
            readings: { unit, tolerancePct: tol, popTests: parsedTests },
          }),
          error: null,
        };
      }

      const fs = Number.parseFloat(fullScale);
      const tolFs = Number.parseFloat(pgTolerancePct) || 1.5;
      if (!Number.isFinite(fs) || fs <= 0) {
        return { eval: null, error: 'Enter a valid Full Scale range (> 0)' };
      }
      const parsedPts = testPoints
        .map((pt) => ({
          targetLabel: pt.targetLabel.trim() || undefined,
          reference: Number.parseFloat(pt.reference),
          uutUp: Number.parseFloat(pt.uutUp),
          uutDown: pt.uutDown.trim() ? Number.parseFloat(pt.uutDown) : null,
        }))
        .filter((pt) => Number.isFinite(pt.reference) && Number.isFinite(pt.uutUp));
      if (parsedPts.length === 0) {
        return { eval: null, error: 'Add at least one valid test point' };
      }
      return {
        eval: computeCalibrationResult({
          instrumentType: 'PRESSURE_GAUGE',
          readings: { unit, fullScale: fs, tolerancePctFs: tolFs, testPoints: parsedPts },
        }),
        error: null,
      };
    } catch (err) {
      return { eval: null, error: err instanceof Error ? err.message : 'Invalid readings' };
    }
  }, [
    instrumentType,
    setPressure,
    svTolerancePct,
    popTests,
    fullScale,
    pgTolerancePct,
    testPoints,
    unit,
  ]);

  function resetForm() {
    setEditingId(null);
    setTagNo('');
    setNotes('');
    setPopTests([
      { popPressure: '10.0', reseatPressure: '9.3' },
      { popPressure: '10.1', reseatPressure: '9.3' },
      { popPressure: '9.9', reseatPressure: '9.2' },
    ]);
    setTestPoints(buildDefaultGaugePoints(Number.parseFloat(fullScale) || 16));
  }

  function loadCertForEdit(cert: SerializedCalibrationCert) {
    setErrorBanner(null);
    setSuccessBanner(null);
    setEditingId(cert.id);
    setInstrumentType(cert.instrumentType);
    setOrgId(cert.orgId);
    setMachineId(cert.machineId ?? '');
    setJobId(cert.jobId ?? '');
    setTagNo(cert.tagNo ?? '');
    setReferenceStandard(cert.referenceStandard);
    setCalibratedAt(cert.calibratedAt.slice(0, 10));
    setNextDueDate(cert.nextDueDate ?? '');

    const raw = cert.readingsJson;
    if (typeof raw.unit === 'string') setUnit(raw.unit);
    if (typeof raw.notes === 'string') setNotes(raw.notes);

    if (cert.instrumentType === 'SAFETY_VALVE') {
      setSetPressure(cert.setPressure !== null ? String(cert.setPressure) : '10');
      setSvTolerancePct(typeof raw.tolerancePct === 'number' ? String(raw.tolerancePct) : '3');
      const arr = Array.isArray(raw.popTests) ? raw.popTests : [];
      if (arr.length > 0) {
        setPopTests(
          arr.map((item: { popPressure?: number; reseatPressure?: number | null }) => ({
            popPressure: item.popPressure !== undefined ? String(item.popPressure) : '',
            reseatPressure:
              item.reseatPressure !== undefined && item.reseatPressure !== null
                ? String(item.reseatPressure)
                : '',
          }))
        );
      }
    } else {
      const fsVal = typeof raw.fullScale === 'number' ? raw.fullScale : 16;
      setFullScale(String(fsVal));
      setPgTolerancePct(typeof raw.tolerancePctFs === 'number' ? String(raw.tolerancePctFs) : '1.5');
      const pts = Array.isArray(raw.testPoints) ? raw.testPoints : [];
      if (pts.length > 0) {
        setTestPoints(
          pts.map(
            (pt: {
              targetLabel?: string;
              reference?: number;
              uutUp?: number;
              uutDown?: number | null;
            }) => ({
              targetLabel: pt.targetLabel ?? '',
              reference: pt.reference !== undefined ? String(pt.reference) : '',
              uutUp: pt.uutUp !== undefined ? String(pt.uutUp) : '',
              uutDown:
                pt.uutDown !== undefined && pt.uutDown !== null ? String(pt.uutDown) : '',
            })
          )
        );
      }
    }

    setShowForm(true);
  }

  async function handleSaveCertificate(e: React.FormEvent) {
    e.preventDefault();
    setErrorBanner(null);
    setSuccessBanner(null);

    if (!liveEvaluation.eval) {
      setErrorBanner(liveEvaluation.error || 'Enter valid calibration readings before saving');
      return;
    }

    setSaving(true);
    try {
      const readingsPayload =
        instrumentType === 'SAFETY_VALVE'
          ? {
              unit: unit.trim() || 'bar',
              tolerancePct: Number.parseFloat(svTolerancePct) || 3,
              popTests: popTests.map((t, idx) => ({
                trial: idx + 1,
                popPressure: Number.parseFloat(t.popPressure),
                reseatPressure: t.reseatPressure.trim()
                  ? Number.parseFloat(t.reseatPressure)
                  : null,
              })),
              notes: notes.trim() || undefined,
            }
          : {
              unit: unit.trim() || 'bar',
              fullScale: Number.parseFloat(fullScale),
              tolerancePctFs: Number.parseFloat(pgTolerancePct) || 1.5,
              testPoints: testPoints.map((pt) => ({
                targetLabel: pt.targetLabel.trim() || undefined,
                reference: Number.parseFloat(pt.reference),
                uutUp: Number.parseFloat(pt.uutUp),
                uutDown: pt.uutDown.trim() ? Number.parseFloat(pt.uutDown) : null,
              })),
              notes: notes.trim() || undefined,
            };

      const body = editingId
        ? {
            jobId: jobId || null,
            machineId: machineId || null,
            tagNo: tagNo.trim() || null,
            setPressure:
              instrumentType === 'SAFETY_VALVE' ? Number.parseFloat(setPressure) : null,
            referenceStandard: referenceStandard.trim(),
            calibratedAt,
            nextDueDate: nextDueDate || null,
            readings: readingsPayload,
          }
        : {
            orgId: orgId || undefined,
            jobId: jobId || undefined,
            machineId: machineId || undefined,
            instrumentType,
            tagNo: tagNo.trim() || undefined,
            setPressure:
              instrumentType === 'SAFETY_VALVE' ? Number.parseFloat(setPressure) : undefined,
            referenceStandard: referenceStandard.trim(),
            calibratedAt,
            nextDueDate: nextDueDate || undefined,
            readings: readingsPayload,
          };

      const url = editingId ? `/api/calibration/${editingId}` : '/api/calibration';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = (await res.json().catch(() => ({}))) as {
        certificate?: SerializedCalibrationCert;
        error?: string;
      };
      if (!res.ok || !data.certificate) {
        setErrorBanner(data.error || 'Unable to save calibration certificate');
        return;
      }

      const listRes = await fetch('/api/calibration', { cache: 'no-store' });
      if (listRes.ok) {
        const listData = (await listRes.json()) as { certificates: SerializedCalibrationCert[] };
        setCertificates(listData.certificates);
      }

      setSuccessBanner(
        `Certificate ${data.certificate.certNo} saved (${data.certificate.result}).`
      );
      resetForm();
      setShowForm(false);
    } finally {
      setSaving(false);
    }
  }

  const visibleCertificates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return certificates.filter((c) => {
      if (typeFilter !== 'ALL' && c.instrumentType !== typeFilter) return false;
      if (!q) return true;
      const hay = [
        c.certNo,
        c.tagNo ?? '',
        c.organisationName,
        c.machineRegNo ?? '',
        c.machineName ?? '',
        c.referenceStandard,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [certificates, searchQuery, typeFilter]);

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
            Calibration Certificates
          </h1>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 16 }}>
            Safety Valve (±3% set pressure) and Pressure Gauge (±1.5% FS) calibration with
            automatic pass/fail verification and printable certificates.
          </p>
        </div>

        {isStaff ? (
          <button
            type="button"
            onClick={() => {
              resetForm();
              setShowForm((v) => !v);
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
            <span>{showForm ? 'Hide Calibration Form' : 'New Calibration'}</span>
          </button>
        ) : null}
      </div>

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

      {successBanner ? (
        <div
          role="status"
          style={{
            padding: '14px 18px',
            borderRadius: 12,
            background: 'var(--green-soft)',
            color: '#166534',
            fontSize: 16,
            fontWeight: 600,
          }}
        >
          {successBanner}
        </div>
      ) : null}

      {isStaff && showForm ? (
        <form
          onSubmit={handleSaveCertificate}
          style={{
            background: '#ffffff',
            border: '2px solid var(--blue)',
            borderRadius: 16,
            padding: 22,
            display: 'grid',
            gap: 20,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              borderBottom: '1px solid var(--line)',
              paddingBottom: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Activity size={22} color="var(--blue)" />
              <h2 style={{ margin: 0, fontSize: 22 }}>
                {editingId ? 'Update Calibration Certificate' : 'New Calibration Certificate'}
              </h2>
            </div>

            {/* Live Pass/Fail Indicator */}
            {liveEvaluation.eval ? (
              <div
                aria-live="polite"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 16px',
                  borderRadius: 999,
                  background:
                    liveEvaluation.eval.result === 'PASS'
                      ? 'var(--green-soft)'
                      : 'var(--red-soft)',
                  color: liveEvaluation.eval.result === 'PASS' ? '#166534' : '#991b1b',
                  fontWeight: 800,
                  fontSize: 16,
                }}
              >
                {liveEvaluation.eval.result === 'PASS' ? (
                  <CheckCircle2 size={20} />
                ) : (
                  <XCircle size={20} />
                )}
                <span>{liveEvaluation.eval.summary}</span>
              </div>
            ) : (
              <div style={{ fontSize: 15, color: 'var(--muted)', fontWeight: 600 }}>
                {liveEvaluation.error}
              </div>
            )}
          </div>

          {/* Instrument Type Selector */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {CALIBRATION_INSTRUMENTS.map((inst) => {
              const active = instrumentType === inst;
              return (
                <button
                  key={inst}
                  type="button"
                  disabled={Boolean(editingId)}
                  onClick={() => setInstrumentType(inst)}
                  style={{
                    minHeight: 46,
                    padding: '0 18px',
                    borderRadius: 12,
                    border: active ? '2px solid var(--blue)' : '1px solid var(--line)',
                    background: active ? 'var(--blue-soft)' : '#ffffff',
                    color: active ? '#0b4ec9' : 'var(--text)',
                    fontWeight: 700,
                    fontSize: 16,
                  }}
                >
                  {CALIBRATION_INSTRUMENT_LABELS[inst]}
                </button>
              );
            })}
          </div>

          {/* Identification Fields */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 14,
            }}
          >
            <label style={{ display: 'grid', gap: 6, fontSize: 15, fontWeight: 600 }}>
              <span>Client Organisation *</span>
              <select
                value={orgId}
                disabled={Boolean(editingId)}
                onChange={(e) => {
                  setOrgId(e.target.value);
                  setMachineId('');
                  setJobId('');
                }}
                style={{
                  minHeight: 46,
                  padding: '0 12px',
                  borderRadius: 10,
                  border: '1px solid var(--line)',
                  fontSize: 16,
                  background: '#ffffff',
                }}
              >
                {organisations.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </label>

            <label style={{ display: 'grid', gap: 6, fontSize: 15, fontWeight: 600 }}>
              <span>Associated Machine (Optional)</span>
              <select
                value={machineId}
                onChange={(e) => setMachineId(e.target.value)}
                style={{
                  minHeight: 46,
                  padding: '0 12px',
                  borderRadius: 10,
                  border: '1px solid var(--line)',
                  fontSize: 16,
                  background: '#ffffff',
                }}
              >
                <option value="">— Standalone / Tag Only —</option>
                {filteredMachines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.registrationNo} — {m.name}
                  </option>
                ))}
              </select>
            </label>

            <label style={{ display: 'grid', gap: 6, fontSize: 15, fontWeight: 600 }}>
              <span>Linked Job (Optional)</span>
              <select
                value={jobId}
                onChange={(e) => setJobId(e.target.value)}
                style={{
                  minHeight: 46,
                  padding: '0 12px',
                  borderRadius: 10,
                  border: '1px solid var(--line)',
                  fontSize: 16,
                  background: '#ffffff',
                }}
              >
                <option value="">— None —</option>
                {filteredJobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.jobNo}
                  </option>
                ))}
              </select>
            </label>

            <label style={{ display: 'grid', gap: 6, fontSize: 15, fontWeight: 600 }}>
              <span>Instrument Tag / Serial No.</span>
              <input
                type="text"
                value={tagNo}
                placeholder="e.g. PSV-101 / PG-204"
                onChange={(e) => setTagNo(e.target.value)}
                style={{
                  minHeight: 46,
                  padding: '0 12px',
                  borderRadius: 10,
                  border: '1px solid var(--line)',
                  fontSize: 16,
                  background: '#ffffff',
                }}
              />
            </label>

            <label style={{ display: 'grid', gap: 6, fontSize: 15, fontWeight: 600 }}>
              <span>Reference Standard *</span>
              <input
                type="text"
                required
                value={referenceStandard}
                onChange={(e) => setReferenceStandard(e.target.value)}
                style={{
                  minHeight: 46,
                  padding: '0 12px',
                  borderRadius: 10,
                  border: '1px solid var(--line)',
                  fontSize: 16,
                  background: '#ffffff',
                }}
              />
            </label>

            <label style={{ display: 'grid', gap: 6, fontSize: 15, fontWeight: 600 }}>
              <span>Pressure Unit</span>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                style={{
                  minHeight: 46,
                  padding: '0 12px',
                  borderRadius: 10,
                  border: '1px solid var(--line)',
                  fontSize: 16,
                  background: '#ffffff',
                }}
              >
                <option value="bar">bar</option>
                <option value="psi">psi</option>
                <option value="kPa">kPa</option>
                <option value="MPa">MPa</option>
              </select>
            </label>

            <label style={{ display: 'grid', gap: 6, fontSize: 15, fontWeight: 600 }}>
              <span>Calibration Date</span>
              <input
                type="date"
                value={calibratedAt}
                onChange={(e) => setCalibratedAt(e.target.value)}
                style={{
                  minHeight: 46,
                  padding: '0 12px',
                  borderRadius: 10,
                  border: '1px solid var(--line)',
                  fontSize: 16,
                  background: '#ffffff',
                }}
              />
            </label>

            <label style={{ display: 'grid', gap: 6, fontSize: 15, fontWeight: 600 }}>
              <span>Next Due Date</span>
              <input
                type="date"
                value={nextDueDate}
                onChange={(e) => setNextDueDate(e.target.value)}
                style={{
                  minHeight: 46,
                  padding: '0 12px',
                  borderRadius: 10,
                  border: '1px solid var(--line)',
                  fontSize: 16,
                  background: '#ffffff',
                }}
              />
            </label>
          </div>

          {/* Instrument-Specific Calibration Readings */}
          {instrumentType === 'SAFETY_VALVE' ? (
            <div style={{ display: 'grid', gap: 14 }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: 14,
                }}
              >
                <label style={{ display: 'grid', gap: 6, fontSize: 15, fontWeight: 600 }}>
                  <span>Nameplate Set Pressure ({unit}) *</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={setPressure}
                    onChange={(e) => setSetPressure(e.target.value)}
                    style={{
                      minHeight: 46,
                      padding: '0 12px',
                      borderRadius: 10,
                      border: '1px solid var(--line)',
                      fontSize: 16,
                      background: '#ffffff',
                    }}
                  />
                </label>

                <label style={{ display: 'grid', gap: 6, fontSize: 15, fontWeight: 600 }}>
                  <span>Allowable Variance Tolerance (±%)</span>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    max="25"
                    value={svTolerancePct}
                    onChange={(e) => setSvTolerancePct(e.target.value)}
                    style={{
                      minHeight: 46,
                      padding: '0 12px',
                      borderRadius: 10,
                      border: '1px solid var(--line)',
                      fontSize: 16,
                      background: '#ffffff',
                    }}
                  />
                </label>
              </div>

              <div style={{ display: 'grid', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ margin: 0, fontSize: 18 }}>Pop Pressure Trials</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setPopTests((prev) => [...prev, { popPressure: setPressure, reseatPressure: '' }])
                    }
                    style={{
                      minHeight: 44,
                      padding: '0 14px',
                      borderRadius: 8,
                      border: '1px solid var(--line)',
                      background: '#ffffff',
                      fontWeight: 600,
                      fontSize: 15,
                    }}
                  >
                    + Add Trial
                  </button>
                </div>

                {popTests.map((row, idx) => {
                  const ptEval = liveEvaluation.eval?.points[idx];
                  return (
                    <div
                      key={idx}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '90px 1fr 1fr 150px 46px',
                        gap: 10,
                        alignItems: 'center',
                      }}
                    >
                      <span style={{ fontWeight: 700, fontSize: 15 }}>Trial #{idx + 1}</span>
                      <input
                        type="number"
                        step="0.01"
                        placeholder={`Pop (${unit})`}
                        aria-label={`Trial ${idx + 1} pop pressure`}
                        value={row.popPressure}
                        onChange={(e) => {
                          const v = e.target.value;
                          setPopTests((prev) =>
                            prev.map((r, i) => (i === idx ? { ...r, popPressure: v } : r))
                          );
                        }}
                        style={{
                          minHeight: 46,
                          padding: '0 12px',
                          borderRadius: 10,
                          border: '1px solid var(--line)',
                          fontSize: 16,
                        }}
                      />
                      <input
                        type="number"
                        step="0.01"
                        placeholder={`Reseat (${unit}, optional)`}
                        aria-label={`Trial ${idx + 1} reseat pressure`}
                        value={row.reseatPressure}
                        onChange={(e) => {
                          const v = e.target.value;
                          setPopTests((prev) =>
                            prev.map((r, i) => (i === idx ? { ...r, reseatPressure: v } : r))
                          );
                        }}
                        style={{
                          minHeight: 46,
                          padding: '0 12px',
                          borderRadius: 10,
                          border: '1px solid var(--line)',
                          fontSize: 16,
                        }}
                      />
                      <div
                        style={{
                          fontSize: 15,
                          fontWeight: 700,
                          color: ptEval?.passed ? '#166534' : '#991b1b',
                        }}
                      >
                        {ptEval
                          ? `${ptEval.deviationPct >= 0 ? '+' : ''}${ptEval.deviationPct}% (${ptEval.passed ? 'PASS' : 'FAIL'})`
                          : '—'}
                      </div>
                      <button
                        type="button"
                        disabled={popTests.length <= 1}
                        onClick={() => setPopTests((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label={`Remove trial ${idx + 1}`}
                        style={{
                          minHeight: 44,
                          borderRadius: 8,
                          border: '1px solid var(--line)',
                          background: '#ffffff',
                          color: 'var(--red)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 14 }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: 14,
                }}
              >
                <label style={{ display: 'grid', gap: 6, fontSize: 15, fontWeight: 600 }}>
                  <span>Gauge Full Scale Range ({unit}) *</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={fullScale}
                    onChange={(e) => setFullScale(e.target.value)}
                    style={{
                      minHeight: 46,
                      padding: '0 12px',
                      borderRadius: 10,
                      border: '1px solid var(--line)',
                      fontSize: 16,
                      background: '#ffffff',
                    }}
                  />
                </label>

                <label style={{ display: 'grid', gap: 6, fontSize: 15, fontWeight: 600 }}>
                  <span>Allowable Error Tolerance (±% FS)</span>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    max="25"
                    value={pgTolerancePct}
                    onChange={(e) => setPgTolerancePct(e.target.value)}
                    style={{
                      minHeight: 46,
                      padding: '0 12px',
                      borderRadius: 10,
                      border: '1px solid var(--line)',
                      fontSize: 16,
                      background: '#ffffff',
                    }}
                  />
                </label>
              </div>

              <div style={{ display: 'grid', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ margin: 0, fontSize: 18 }}>Test Points</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setTestPoints((prev) => [
                        ...prev,
                        { targetLabel: '', reference: '0', uutUp: '0', uutDown: '0' },
                      ])
                    }
                    style={{
                      minHeight: 44,
                      padding: '0 14px',
                      borderRadius: 8,
                      border: '1px solid var(--line)',
                      background: '#ffffff',
                      fontWeight: 600,
                      fontSize: 15,
                    }}
                  >
                    + Add Test Point
                  </button>
                </div>

                {testPoints.map((pt, idx) => {
                  const ptEval = liveEvaluation.eval?.points[idx];
                  return (
                    <div
                      key={idx}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr 1fr 1fr 150px 46px',
                        gap: 10,
                        alignItems: 'center',
                      }}
                    >
                      <input
                        type="text"
                        placeholder="Label (e.g. 50% FS)"
                        value={pt.targetLabel}
                        onChange={(e) => {
                          const v = e.target.value;
                          setTestPoints((prev) =>
                            prev.map((r, i) => (i === idx ? { ...r, targetLabel: v } : r))
                          );
                        }}
                        style={{
                          minHeight: 46,
                          padding: '0 12px',
                          borderRadius: 10,
                          border: '1px solid var(--line)',
                          fontSize: 16,
                        }}
                      />
                      <input
                        type="number"
                        step="0.01"
                        placeholder={`Reference (${unit})`}
                        aria-label={`Point ${idx + 1} reference`}
                        value={pt.reference}
                        onChange={(e) => {
                          const v = e.target.value;
                          setTestPoints((prev) =>
                            prev.map((r, i) => (i === idx ? { ...r, reference: v } : r))
                          );
                        }}
                        style={{
                          minHeight: 46,
                          padding: '0 12px',
                          borderRadius: 10,
                          border: '1px solid var(--line)',
                          fontSize: 16,
                        }}
                      />
                      <input
                        type="number"
                        step="0.01"
                        placeholder={`UUT Up (${unit})`}
                        aria-label={`Point ${idx + 1} upscale reading`}
                        value={pt.uutUp}
                        onChange={(e) => {
                          const v = e.target.value;
                          setTestPoints((prev) =>
                            prev.map((r, i) => (i === idx ? { ...r, uutUp: v } : r))
                          );
                        }}
                        style={{
                          minHeight: 46,
                          padding: '0 12px',
                          borderRadius: 10,
                          border: '1px solid var(--line)',
                          fontSize: 16,
                        }}
                      />
                      <input
                        type="number"
                        step="0.01"
                        placeholder={`UUT Down (${unit})`}
                        aria-label={`Point ${idx + 1} downscale reading`}
                        value={pt.uutDown}
                        onChange={(e) => {
                          const v = e.target.value;
                          setTestPoints((prev) =>
                            prev.map((r, i) => (i === idx ? { ...r, uutDown: v } : r))
                          );
                        }}
                        style={{
                          minHeight: 46,
                          padding: '0 12px',
                          borderRadius: 10,
                          border: '1px solid var(--line)',
                          fontSize: 16,
                        }}
                      />
                      <div
                        style={{
                          fontSize: 15,
                          fontWeight: 700,
                          color: ptEval?.passed ? '#166534' : '#991b1b',
                        }}
                      >
                        {ptEval
                          ? `${ptEval.deviationPct >= 0 ? '+' : ''}${ptEval.deviationPct}% FS (${ptEval.passed ? 'PASS' : 'FAIL'})`
                          : '—'}
                      </div>
                      <button
                        type="button"
                        disabled={testPoints.length <= 1}
                        onClick={() => setTestPoints((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label={`Remove point ${idx + 1}`}
                        style={{
                          minHeight: 44,
                          borderRadius: 8,
                          border: '1px solid var(--line)',
                          background: '#ffffff',
                          color: 'var(--red)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <label style={{ display: 'grid', gap: 6, fontSize: 15, fontWeight: 600 }}>
            <span>Calibration Notes / Seal &amp; Condition Remarks</span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional seal status, adjustments made, or ambient conditions..."
              style={{
                padding: 12,
                borderRadius: 10,
                border: '1px solid var(--line)',
                fontSize: 16,
                background: '#ffffff',
              }}
            />
          </label>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            {editingId ? (
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setShowForm(false);
                }}
                style={{
                  minHeight: 46,
                  padding: '0 18px',
                  borderRadius: 10,
                  border: '1px solid var(--line)',
                  background: '#ffffff',
                  fontWeight: 600,
                  fontSize: 16,
                }}
              >
                Cancel Edit
              </button>
            ) : null}

            <button
              type="submit"
              disabled={saving || !liveEvaluation.eval}
              style={{
                minHeight: 46,
                padding: '0 22px',
                borderRadius: 10,
                border: 'none',
                background: 'var(--blue)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: 16,
              }}
            >
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update Certificate'
                  : 'Issue Calibration Certificate'}
            </button>
          </div>
        </form>
      ) : null}

      {/* Search & Filter Bar */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid var(--line)',
          borderRadius: 16,
          padding: 18,
          display: 'grid',
          gridTemplateColumns: 'minmax(240px, 1.8fr) minmax(200px, 0.8fr)',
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
            aria-label="Search calibration certificates"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search cert no., tag no., client, or machine..."
            style={{
              width: '100%',
              minHeight: 46,
              padding: '0 14px 0 42px',
              borderRadius: 10,
              border: '1px solid var(--line)',
              fontSize: 16,
              background: '#ffffff',
            }}
          />
        </div>

        <select
          aria-label="Filter by instrument type"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as 'ALL' | CalibrationInstrumentValue)}
          style={{
            minHeight: 46,
            padding: '0 12px',
            borderRadius: 10,
            border: '1px solid var(--line)',
            fontSize: 16,
            background: '#ffffff',
          }}
        >
          <option value="ALL">All Instruments</option>
          <option value="SAFETY_VALVE">Safety Valve</option>
          <option value="PRESSURE_GAUGE">Pressure Gauge</option>
        </select>
      </div>

      {/* Certificates Table */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid var(--line)',
          borderRadius: 16,
          overflowX: 'auto',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--line)', background: '#f8fafd' }}>
              <th style={{ padding: '14px 12px' }}>Cert No.</th>
              <th style={{ padding: '14px 12px' }}>Instrument</th>
              <th style={{ padding: '14px 12px' }}>Tag / Machine</th>
              <th style={{ padding: '14px 12px' }}>Client</th>
              <th style={{ padding: '14px 12px' }}>Calibrated</th>
              <th style={{ padding: '14px 12px' }}>Next Due</th>
              <th style={{ padding: '14px 12px' }}>Result</th>
              <th style={{ padding: '14px 12px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visibleCertificates.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: 24, color: 'var(--muted)', textAlign: 'center' }}>
                  No calibration certificates found.
                </td>
              </tr>
            ) : (
              visibleCertificates.map((c) => (
                <tr key={c.id} style={{ borderBottom: '1px solid #edf1f5' }}>
                  <td style={{ padding: '14px 12px', fontWeight: 700 }}>{c.certNo}</td>
                  <td style={{ padding: '14px 12px' }}>{c.instrumentLabel}</td>
                  <td style={{ padding: '14px 12px' }}>
                    <div style={{ fontWeight: 600 }}>{c.tagNo || '—'}</div>
                    {c.machineRegNo ? (
                      <div style={{ fontSize: 14, color: 'var(--muted)' }}>
                        {c.machineRegNo} · {c.machineName}
                      </div>
                    ) : null}
                  </td>
                  <td style={{ padding: '14px 12px' }}>{c.organisationName}</td>
                  <td style={{ padding: '14px 12px' }}>{c.calibratedAt.slice(0, 10)}</td>
                  <td style={{ padding: '14px 12px' }}>{c.nextDueDate || '—'}</td>
                  <td style={{ padding: '14px 12px' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '4px 11px',
                        borderRadius: 999,
                        fontWeight: 700,
                        fontSize: 14,
                        background:
                          c.result === 'PASS' ? 'var(--green-soft)' : 'var(--red-soft)',
                        color: c.result === 'PASS' ? '#166534' : '#991b1b',
                      }}
                    >
                      {c.result}
                    </span>
                  </td>
                  <td style={{ padding: '14px 12px' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {isStaff ? (
                        <button
                          type="button"
                          onClick={() => loadCertForEdit(c)}
                          style={{
                            minHeight: 44,
                            padding: '0 14px',
                            borderRadius: 8,
                            border: '1px solid var(--line)',
                            background: '#ffffff',
                            fontWeight: 600,
                            fontSize: 15,
                          }}
                        >
                          Edit
                        </button>
                      ) : null}
                      <a
                        href={`/api/calibration/${c.id}/print`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          minHeight: 44,
                          padding: '0 14px',
                          borderRadius: 8,
                          border: '1px solid var(--line)',
                          background: '#ffffff',
                          color: 'var(--text)',
                          fontWeight: 600,
                          fontSize: 15,
                        }}
                      >
                        <Printer size={16} />
                        <span>Print</span>
                      </a>
                      {isStaff ? (
                        <button
                          type="button"
                          onClick={() => handleDeleteCert(c.id, c.certNo)}
                          style={{
                            minHeight: 44,
                            padding: '0 14px',
                            borderRadius: 8,
                            border: '1px solid var(--red)',
                            background: '#ffffff',
                            color: 'var(--red)',
                            fontWeight: 700,
                            fontSize: 15,
                          }}
                        >
                          Delete
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
