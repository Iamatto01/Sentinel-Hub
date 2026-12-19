'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Camera,
  CheckCircle2,
  ClipboardList,
  Plus,
  Printer,
  Save,
  Search,
  Send,
  Wrench,
  XCircle,
} from 'lucide-react';
import {
  DEFAULT_REPORT_TEMPLATE_SCHEMA,
  JOB_STATUSES,
  JOB_STATUS_LABELS,
  JOB_TYPES,
  JOB_TYPE_LABELS,
  type JobStatusValue,
  type JobTypeValue,
  type ReportAnswersPayload,
  type SerializedJob,
  type SerializedReportTemplate,
  type SerializedServiceReport,
  type SignaturePayload,
} from '@/lib/field-service-validation';
import { SignaturePad } from './SignaturePad';

interface MachineOption {
  id: string;
  orgId: string;
  organisationName: string;
  name: string;
  registrationNo: string;
  serialNo: string;
  category: string;
  machineType: string;
  capacityOrPressure: string | null;
}

interface OrganisationOption {
  id: string;
  name: string;
}

interface TechnicianOption {
  id: string;
  fullName: string;
  staffRole: string;
}

interface ReportsWorkspaceProps {
  initialJobs: SerializedJob[];
  initialReports: SerializedServiceReport[];
  templates: SerializedReportTemplate[];
  machines: MachineOption[];
  organisations: OrganisationOption[];
  technicians: TechnicianOption[];
  isStaff: boolean;
  isAdmin: boolean;
  currentUserId: string;
  currentUserName: string;
}

interface LocalDraftState {
  editingReportId: string | null;
  jobId: string;
  machineId: string;
  templateId: string;
  inspectionDate: string;
  checklist: ReportAnswersPayload['checklist'];
  readings: Record<string, string>;
  serviceSummary: string;
  recommendations: string;
  findings: string;
  photoFileIds: string[];
  techSignJson: SignaturePayload | null;
  clientSignJson: SignaturePayload | null;
  savedAt: string;
}

function buildInitialChecklist(template: SerializedReportTemplate | undefined) {
  const items = template?.schemaJson.checklist ?? DEFAULT_REPORT_TEMPLATE_SCHEMA.checklist;
  return items.map((c) => ({
    key: c.key,
    label: c.label,
    status: 'PASS' as const,
    remarks: '',
  }));
}

function buildInitialReadings(template: SerializedReportTemplate | undefined): Record<string, string> {
  const fields = template?.schemaJson.readings ?? DEFAULT_REPORT_TEMPLATE_SCHEMA.readings;
  const obj: Record<string, string> = {};
  for (const f of fields) {
    obj[f.key] = '';
  }
  return obj;
}

export function ReportsWorkspace({
  initialJobs,
  initialReports,
  templates,
  machines,
  organisations,
  technicians,
  isStaff,
  isAdmin,
  currentUserId,
  currentUserName,
}: ReportsWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<'reports' | 'jobs'>('reports');
  const [jobs, setJobs] = useState<SerializedJob[]>(initialJobs);
  const [reports, setReports] = useState<SerializedServiceReport[]>(initialReports);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Job scheduling form state (Admin only)
  const [showJobForm, setShowJobForm] = useState(false);
  const [jobOrgId, setJobOrgId] = useState(organisations[0]?.id ?? '');
  const [jobType, setJobType] = useState<JobTypeValue>('ANNUAL_SERVICE');
  const [jobNoInput, setJobNoInput] = useState('');
  const [jobScheduledAt, setJobScheduledAt] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return `${d.toISOString().slice(0, 10)}T09:00`;
  });
  const [jobTechId, setJobTechId] = useState(technicians[0]?.id ?? '');
  const [jobMachineIds, setJobMachineIds] = useState<string[]>([]);
  const [jobNotes, setJobNotes] = useState('');
  const [jobSubmitting, setJobSubmitting] = useState(false);

  // Service Report Form state
  const defaultTemplate = templates[0];
  const draftStorageKey = `tmsb_fsr_draft_v1_${currentUserId}`;

  const [showReportForm, setShowReportForm] = useState(false);
  const [editingReportId, setEditingReportId] = useState<string | null>(null);
  const [reportJobId, setReportJobId] = useState('');
  const [reportMachineId, setReportMachineId] = useState(machines[0]?.id ?? '');
  const [reportTemplateId, setReportTemplateId] = useState(defaultTemplate?.id ?? '');
  const [inspectionDate, setInspectionDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [checklist, setChecklist] = useState<ReportAnswersPayload['checklist']>(() =>
    buildInitialChecklist(defaultTemplate)
  );
  const [readings, setReadings] = useState<Record<string, string>>(() =>
    buildInitialReadings(defaultTemplate)
  );
  const [serviceSummary, setServiceSummary] = useState('');
  const [recommendations, setRecommendations] = useState('');
  const [findings, setFindings] = useState('');
  const [photoFileIds, setPhotoFileIds] = useState<string[]>([]);
  const [existingPhotos, setExistingPhotos] = useState<SerializedServiceReport['photos']>([]);
  const [queuedPhotos, setQueuedPhotos] = useState<File[]>([]);
  const [techSignJson, setTechSignJson] = useState<SignaturePayload | null>(null);
  const [clientSignJson, setClientSignJson] = useState<SignaturePayload | null>(null);
  const [reportSaving, setReportSaving] = useState(false);
  const [localDraftFound, setLocalDraftFound] = useState<LocalDraftState | null>(null);
  const [localSavedAt, setLocalSavedAt] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const selectedTemplate = useMemo(
    () => templates.find((t) => t.id === reportTemplateId) ?? defaultTemplate,
    [templates, reportTemplateId, defaultTemplate]
  );

  // Check for existing offline localStorage draft on mount
  useEffect(() => {
    if (!isStaff) return;
    try {
      const raw = window.localStorage.getItem(draftStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as LocalDraftState;
        if (parsed && parsed.machineId) {
          setLocalDraftFound(parsed);
        }
      }
    } catch {
      // Ignore storage read errors
    }
  }, [draftStorageKey, isStaff]);

  // Autosave draft to localStorage while form is open
  useEffect(() => {
    if (!isStaff || !showReportForm) return;
    const payload: LocalDraftState = {
      editingReportId,
      jobId: reportJobId,
      machineId: reportMachineId,
      templateId: reportTemplateId,
      inspectionDate,
      checklist,
      readings,
      serviceSummary,
      recommendations,
      findings,
      photoFileIds,
      techSignJson,
      clientSignJson,
      savedAt: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(draftStorageKey, JSON.stringify(payload));
      setLocalSavedAt(new Date().toLocaleTimeString());
    } catch {
      // Ignore quota exceeded
    }
  }, [
    isStaff,
    showReportForm,
    draftStorageKey,
    editingReportId,
    reportJobId,
    reportMachineId,
    reportTemplateId,
    inspectionDate,
    checklist,
    readings,
    serviceSummary,
    recommendations,
    findings,
    photoFileIds,
    techSignJson,
    clientSignJson,
  ]);

  function clearLocalDraft() {
    try {
      window.localStorage.removeItem(draftStorageKey);
    } catch {
      // ignore
    }
    setLocalDraftFound(null);
    setLocalSavedAt(null);
  }

  function restoreLocalDraft(draft: LocalDraftState) {
    setEditingReportId(draft.editingReportId);
    setReportJobId(draft.jobId || '');
    setReportMachineId(draft.machineId || machines[0]?.id || '');
    setReportTemplateId(draft.templateId || defaultTemplate?.id || '');
    setInspectionDate(draft.inspectionDate || new Date().toISOString().slice(0, 10));
    setChecklist(draft.checklist?.length ? draft.checklist : buildInitialChecklist(defaultTemplate));
    setReadings(draft.readings ?? buildInitialReadings(defaultTemplate));
    setServiceSummary(draft.serviceSummary ?? '');
    setRecommendations(draft.recommendations ?? '');
    setFindings(draft.findings ?? '');
    setPhotoFileIds(draft.photoFileIds ?? []);
    setExistingPhotos([]);
    setQueuedPhotos([]);
    setTechSignJson(draft.techSignJson ?? null);
    setClientSignJson(draft.clientSignJson ?? null);
    setShowReportForm(true);
    setActiveTab('reports');
    setLocalDraftFound(null);
  }

  function startNewReport(prefill?: { jobId?: string; machineId?: string }) {
    setErrorBanner(null);
    setSuccessBanner(null);
    setEditingReportId(null);
    setReportJobId(prefill?.jobId ?? '');
    setReportMachineId(prefill?.machineId ?? machines[0]?.id ?? '');
    setReportTemplateId(defaultTemplate?.id ?? '');
    setInspectionDate(new Date().toISOString().slice(0, 10));
    setChecklist(buildInitialChecklist(defaultTemplate));
    setReadings(buildInitialReadings(defaultTemplate));
    setServiceSummary('');
    setRecommendations('');
    setFindings('');
    setPhotoFileIds([]);
    setExistingPhotos([]);
    setQueuedPhotos([]);
    setTechSignJson(null);
    setClientSignJson(null);
    setShowReportForm(true);
    setActiveTab('reports');
  }

  function openExistingReport(report: SerializedServiceReport) {
    setErrorBanner(null);
    setSuccessBanner(null);
    setEditingReportId(report.id);
    setReportJobId(report.jobId ?? '');
    setReportMachineId(report.machineId);
    setReportTemplateId(report.templateId);
    setInspectionDate(report.answersJson.inspectionDate ?? report.createdAt.slice(0, 10));

    const tpl = templates.find((t) => t.id === report.templateId) ?? defaultTemplate;
    setChecklist(
      report.answersJson.checklist.length > 0
        ? report.answersJson.checklist.map((c) => ({
            ...c,
            remarks: c.remarks ?? '',
          }))
        : buildInitialChecklist(tpl)
    );

    const nextReadings = buildInitialReadings(tpl);
    for (const [k, v] of Object.entries(report.answersJson.readings || {})) {
      nextReadings[k] = v === null || v === undefined ? '' : String(v);
    }
    setReadings(nextReadings);

    setServiceSummary(report.answersJson.serviceSummary ?? '');
    setRecommendations(report.answersJson.recommendations ?? '');
    setFindings(report.findings ?? '');
    setPhotoFileIds(report.answersJson.photoFileIds ?? []);
    setExistingPhotos(report.photos);
    setQueuedPhotos([]);
    setTechSignJson(report.techSignJson);
    setClientSignJson(report.clientSignJson);
    setShowReportForm(true);
    setActiveTab('reports');
  }

  async function refreshAll() {
    const [rRes, jRes] = await Promise.all([
      fetch('/api/reports', { cache: 'no-store' }),
      fetch('/api/jobs', { cache: 'no-store' }),
    ]);
    if (rRes.ok) {
      const rData = (await rRes.json()) as { reports: SerializedServiceReport[] };
      setReports(rData.reports);
    }
    if (jRes.ok) {
      const jData = (await jRes.json()) as { jobs: SerializedJob[] };
      setJobs(jData.jobs);
    }
  }

  async function handleSaveReport(targetStatus: 'DRAFT' | 'SUBMITTED') {
    setErrorBanner(null);
    setSuccessBanner(null);
    if (!reportMachineId) {
      setErrorBanner('Please select a machine for this report.');
      return;
    }

    setReportSaving(true);
    try {
      const answersPayload: ReportAnswersPayload = {
        checklist: checklist.map((c) => ({
          key: c.key,
          label: c.label,
          status: c.status,
          remarks: c.remarks || '',
        })),
        readings,
        photoFileIds,
        inspectionDate,
        serviceSummary: serviceSummary.trim() || undefined,
        recommendations: recommendations.trim() || undefined,
      };

      const form = new FormData();
      if (!editingReportId) {
        form.set('machineId', reportMachineId);
        if (reportTemplateId) form.set('templateId', reportTemplateId);
      }
      if (reportJobId) {
        form.set('jobId', reportJobId);
      } else if (editingReportId) {
        form.set('jobId', '');
      }
      form.set('status', targetStatus);
      form.set('answersJson', JSON.stringify(answersPayload));
      form.set('findings', findings.trim());
      if (techSignJson) form.set('techSignJson', JSON.stringify(techSignJson));
      if (clientSignJson) form.set('clientSignJson', JSON.stringify(clientSignJson));

      queuedPhotos.forEach((file, idx) => {
        form.set(`photo_${idx}`, file);
      });

      const url = editingReportId ? `/api/reports/${editingReportId}` : '/api/reports';
      const method = editingReportId ? 'PATCH' : 'POST';

      const res = await fetch(url, { method, body: form });
      const data = (await res.json().catch(() => ({}))) as {
        report?: SerializedServiceReport;
        error?: string;
      };
      if (!res.ok || !data.report) {
        setErrorBanner(data.error || 'Could not save service report');
        return;
      }

      clearLocalDraft();
      setShowReportForm(false);
      setEditingReportId(null);
      setQueuedPhotos([]);
      await refreshAll();
      setSuccessBanner(
        targetStatus === 'SUBMITTED'
          ? `Report ${data.report.reportNo} submitted for admin review.`
          : `Draft ${data.report.reportNo} saved.`
      );
    } finally {
      setReportSaving(false);
    }
  }

  async function handleApproveReport(reportId: string, decision: 'APPROVED' | 'REJECTED') {
    let comment: string | undefined;
    if (decision === 'REJECTED') {
      const promptVal = window.prompt('Enter rejection reason / revision notes (optional):') ?? '';
      if (promptVal.trim()) comment = promptVal.trim();
    }

    setBusyId(reportId);
    setErrorBanner(null);
    setSuccessBanner(null);
    try {
      const res = await fetch(`/api/reports/${reportId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision, comment }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        report?: SerializedServiceReport;
        error?: string;
      };
      if (!res.ok || !data.report) {
        setErrorBanner(data.error || 'Approval action failed');
        return;
      }
      await refreshAll();
      setSuccessBanner(`Report ${data.report.reportNo} marked as ${data.report.statusLabel}.`);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteReport(reportId: string, reportNo: string) {
    if (!window.confirm(`Delete service report ${reportNo}? This cannot be undone.`)) return;
    setBusyId(reportId);
    setErrorBanner(null);
    setSuccessBanner(null);
    try {
      const res = await fetch(`/api/reports/${reportId}`, { method: 'DELETE' });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorBanner(data.error || 'Unable to delete service report');
        return;
      }
      await refreshAll();
      setSuccessBanner(`Deleted report ${reportNo}.`);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteJob(jobId: string, jobNo: string) {
    if (!window.confirm(`Delete job ${jobNo}? This cannot be undone.`)) return;
    setBusyId(jobId);
    setErrorBanner(null);
    setSuccessBanner(null);
    try {
      const res = await fetch(`/api/jobs/${jobId}`, { method: 'DELETE' });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorBanner(data.error || 'Unable to delete job');
        return;
      }
      await refreshAll();
      setSuccessBanner(`Deleted job ${jobNo}.`);
    } finally {
      setBusyId(null);
    }
  }

  async function handleScheduleJob(e: React.FormEvent) {
    e.preventDefault();
    setErrorBanner(null);
    setSuccessBanner(null);

    if (!jobOrgId || jobMachineIds.length === 0) {
      setErrorBanner('Select a client organisation and at least one machine.');
      return;
    }

    setJobSubmitting(true);
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orgId: jobOrgId,
          jobNo: jobNoInput.trim() || undefined,
          type: jobType,
          scheduledAt: jobScheduledAt,
          technicianId: jobTechId || undefined,
          machineIds: jobMachineIds,
          notes: jobNotes.trim() || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { job?: SerializedJob; error?: string };
      if (!res.ok || !data.job) {
        setErrorBanner(data.error || 'Failed to schedule job');
        return;
      }

      setShowJobForm(false);
      setJobNoInput('');
      setJobMachineIds([]);
      setJobNotes('');
      await refreshAll();
      setSuccessBanner(`Job ${data.job.jobNo} scheduled.`);
    } finally {
      setJobSubmitting(false);
    }
  }

  async function handleJobStatusChange(jobId: string, status: JobStatusValue) {
    setBusyId(jobId);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/jobs/${jobId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = (await res.json().catch(() => ({}))) as { job?: SerializedJob; error?: string };
      if (!res.ok || !data.job) {
        setErrorBanner(data.error || 'Unable to update job status');
        return;
      }
      setJobs((prev) => prev.map((j) => (j.id === data.job!.id ? data.job! : j)));
    } finally {
      setBusyId(null);
    }
  }

  const orgMachinesForJob = useMemo(
    () => machines.filter((m) => m.orgId === jobOrgId),
    [machines, jobOrgId]
  );

  const visibleReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((r) => {
      if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
      if (!q) return true;
      const hay = [
        r.reportNo,
        r.machineRegNo,
        r.machineName,
        r.organisationName,
        r.jobNo ?? '',
        r.technicianName ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [reports, searchQuery, statusFilter]);

  function getReportBadgeStyle(status: SerializedServiceReport['status']) {
    if (status === 'APPROVED') return { bg: 'var(--green-soft)', fg: '#166534' };
    if (status === 'SUBMITTED') return { bg: 'var(--blue-soft)', fg: '#0b4ec9' };
    if (status === 'REJECTED') return { bg: 'var(--red-soft)', fg: '#991b1b' };
    return { bg: 'var(--yellow-soft)', fg: '#854d0e' };
  }

  function getJobBadgeStyle(status: JobStatusValue) {
    if (status === 'COMPLETED') return { bg: 'var(--green-soft)', fg: '#166534' };
    if (status === 'IN_PROGRESS') return { bg: 'var(--blue-soft)', fg: '#0b4ec9' };
    if (status === 'CANCELLED') return { bg: 'var(--red-soft)', fg: '#991b1b' };
    return { bg: 'var(--yellow-soft)', fg: '#854d0e' };
  }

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
            Jobs &amp; Field Service Reports
          </h1>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 16 }}>
            Schedule field visits, capture checklists, photos, and dual signatures on mobile, and
            print signed compliance reports.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {isAdmin ? (
            <button
              type="button"
              onClick={() => {
                setActiveTab('jobs');
                setShowJobForm((v) => !v);
              }}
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
              <Calendar size={18} />
              <span>Schedule Job</span>
            </button>
          ) : null}

          {isStaff ? (
            <button
              type="button"
              onClick={() => startNewReport()}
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
              <span>New Service Report</span>
            </button>
          ) : null}
        </div>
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

      {isStaff && localDraftFound && !showReportForm ? (
        <div
          style={{
            padding: '14px 18px',
            borderRadius: 12,
            background: 'var(--yellow-soft)',
            border: '1px solid #facc15',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div style={{ fontSize: 16, color: '#854d0e', fontWeight: 600 }}>
            Unsaved offline service report draft found (saved{' '}
            {new Date(localDraftFound.savedAt).toLocaleString()}).
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              onClick={() => restoreLocalDraft(localDraftFound)}
              style={{
                minHeight: 44,
                padding: '0 16px',
                borderRadius: 10,
                border: 'none',
                background: 'var(--navy)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: 15,
              }}
            >
              Restore Draft
            </button>
            <button
              type="button"
              onClick={clearLocalDraft}
              style={{
                minHeight: 44,
                padding: '0 14px',
                borderRadius: 10,
                border: '1px solid var(--line)',
                background: '#ffffff',
                color: 'var(--text)',
                fontWeight: 600,
                fontSize: 15,
              }}
            >
              Discard
            </button>
          </div>
        </div>
      ) : null}

      {/* Tabs */}
      <div role="tablist" aria-label="Field service views" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button
          role="tab"
          aria-selected={activeTab === 'reports'}
          type="button"
          onClick={() => setActiveTab('reports')}
          style={{
            minHeight: 46,
            padding: '0 18px',
            borderRadius: 12,
            border: activeTab === 'reports' ? '2px solid var(--blue)' : '1px solid var(--line)',
            background: activeTab === 'reports' ? 'var(--blue-soft)' : '#ffffff',
            color: activeTab === 'reports' ? '#0b4ec9' : 'var(--text)',
            fontWeight: 700,
            fontSize: 16,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <ClipboardList size={18} />
          <span>Service Reports</span>
          <span
            style={{
              padding: '2px 9px',
              borderRadius: 999,
              fontSize: 14,
              background: activeTab === 'reports' ? 'var(--blue)' : '#edf2f7',
              color: activeTab === 'reports' ? '#ffffff' : 'var(--text)',
            }}
          >
            {reports.length}
          </span>
        </button>

        <button
          role="tab"
          aria-selected={activeTab === 'jobs'}
          type="button"
          onClick={() => setActiveTab('jobs')}
          style={{
            minHeight: 46,
            padding: '0 18px',
            borderRadius: 12,
            border: activeTab === 'jobs' ? '2px solid var(--blue)' : '1px solid var(--line)',
            background: activeTab === 'jobs' ? 'var(--blue-soft)' : '#ffffff',
            color: activeTab === 'jobs' ? '#0b4ec9' : 'var(--text)',
            fontWeight: 700,
            fontSize: 16,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <Wrench size={18} />
          <span>Scheduled Jobs</span>
          <span
            style={{
              padding: '2px 9px',
              borderRadius: 999,
              fontSize: 14,
              background: activeTab === 'jobs' ? 'var(--blue)' : '#edf2f7',
              color: activeTab === 'jobs' ? '#ffffff' : 'var(--text)',
            }}
          >
            {jobs.length}
          </span>
        </button>
      </div>

      {/* REPORTS VIEW */}
      {activeTab === 'reports' ? (
        <div style={{ display: 'grid', gap: 20 }}>
          {/* Mobile-First Technician Service Report Form */}
          {isStaff && showReportForm ? (
            <section
              aria-label="Service report form"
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
                <div>
                  <h2 style={{ margin: 0, fontSize: 22 }}>
                    {editingReportId ? 'Edit Service Report' : 'New Field Service Report'}
                  </h2>
                  <div style={{ fontSize: 14, color: 'var(--muted)', marginTop: 4 }}>
                    {localSavedAt
                      ? `Offline autosave active · last saved locally at ${localSavedAt}`
                      : 'Drafts autosave locally on this device while you work.'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowReportForm(false);
                    clearLocalDraft();
                  }}
                  style={{
                    minHeight: 44,
                    padding: '0 16px',
                    borderRadius: 10,
                    border: '1px solid var(--line)',
                    background: '#ffffff',
                    fontWeight: 600,
                    fontSize: 15,
                  }}
                >
                  Close Form
                </button>
              </div>

              {/* Machine, Job & Date */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: 14,
                }}
              >
                <label style={{ display: 'grid', gap: 6, fontSize: 15, fontWeight: 600 }}>
                  <span>Machinery / Asset *</span>
                  <select
                    value={reportMachineId}
                    disabled={Boolean(editingReportId)}
                    onChange={(e) => setReportMachineId(e.target.value)}
                    style={{
                      minHeight: 46,
                      padding: '0 12px',
                      borderRadius: 10,
                      border: '1px solid var(--line)',
                      fontSize: 16,
                      background: '#ffffff',
                    }}
                  >
                    {machines.length === 0 ? <option value="">No machines available</option> : null}
                    {machines.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.registrationNo} — {m.name} ({m.organisationName})
                      </option>
                    ))}
                  </select>
                </label>

                <label style={{ display: 'grid', gap: 6, fontSize: 15, fontWeight: 600 }}>
                  <span>Linked Job (Optional)</span>
                  <select
                    value={reportJobId}
                    onChange={(e) => setReportJobId(e.target.value)}
                    style={{
                      minHeight: 46,
                      padding: '0 12px',
                      borderRadius: 10,
                      border: '1px solid var(--line)',
                      fontSize: 16,
                      background: '#ffffff',
                    }}
                  >
                    <option value="">— Standalone / Ad-hoc Visit —</option>
                    {jobs.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.jobNo} · {j.organisationName} ({j.statusLabel})
                      </option>
                    ))}
                  </select>
                </label>

                <label style={{ display: 'grid', gap: 6, fontSize: 15, fontWeight: 600 }}>
                  <span>Inspection Date</span>
                  <input
                    type="date"
                    value={inspectionDate}
                    onChange={(e) => setInspectionDate(e.target.value)}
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

              {/* Checklist */}
              <div style={{ display: 'grid', gap: 12 }}>
                <h3 style={{ margin: 0, fontSize: 18 }}>Inspection Checklist</h3>
                <div style={{ display: 'grid', gap: 10 }}>
                  {checklist.map((item, idx) => (
                    <div
                      key={item.key}
                      style={{
                        border: '1px solid var(--line)',
                        borderRadius: 12,
                        padding: 14,
                        background: '#fafcff',
                        display: 'grid',
                        gap: 10,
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
                        <div style={{ fontSize: 16, fontWeight: 600, flex: '1 1 280px' }}>
                          {idx + 1}. {item.label}
                        </div>

                        <div style={{ display: 'flex', gap: 8 }}>
                          {(['PASS', 'FAIL', 'NA'] as const).map((choice) => {
                            const selected = item.status === choice;
                            const palette =
                              choice === 'PASS'
                                ? { bg: 'var(--green-soft)', fg: '#166534', border: 'var(--green)' }
                                : choice === 'FAIL'
                                  ? { bg: 'var(--red-soft)', fg: '#991b1b', border: 'var(--red)' }
                                  : { bg: '#edf2f7', fg: '#334155', border: '#94a3b8' };
                            return (
                              <button
                                key={choice}
                                type="button"
                                onClick={() =>
                                  setChecklist((prev) =>
                                    prev.map((c, i) => (i === idx ? { ...c, status: choice } : c))
                                  )
                                }
                                style={{
                                  minHeight: 44,
                                  minWidth: 68,
                                  padding: '0 14px',
                                  borderRadius: 10,
                                  border: selected
                                    ? `2px solid ${palette.border}`
                                    : '1px solid var(--line)',
                                  background: selected ? palette.bg : '#ffffff',
                                  color: selected ? palette.fg : 'var(--text)',
                                  fontWeight: 700,
                                  fontSize: 15,
                                }}
                              >
                                {choice}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <input
                        type="text"
                        placeholder="Optional observation / remarks for this item"
                        value={item.remarks ?? ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setChecklist((prev) =>
                            prev.map((c, i) => (i === idx ? { ...c, remarks: val } : c))
                          );
                        }}
                        style={{
                          minHeight: 44,
                          padding: '0 12px',
                          borderRadius: 8,
                          border: '1px solid var(--line)',
                          fontSize: 15,
                          background: '#ffffff',
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Readings */}
              <div style={{ display: 'grid', gap: 12 }}>
                <h3 style={{ margin: 0, fontSize: 18 }}>Pressure &amp; Inspection Readings</h3>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                    gap: 12,
                  }}
                >
                  {(selectedTemplate?.schemaJson.readings ?? DEFAULT_REPORT_TEMPLATE_SCHEMA.readings).map(
                    (rf) => (
                      <label key={rf.key} style={{ display: 'grid', gap: 6, fontSize: 15, fontWeight: 600 }}>
                        <span>
                          {rf.label} ({rf.unit})
                        </span>
                        <input
                          type="text"
                          value={readings[rf.key] ?? ''}
                          placeholder={rf.placeholder ?? ''}
                          onChange={(e) =>
                            setReadings((prev) => ({ ...prev, [rf.key]: e.target.value }))
                          }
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
                    )
                  )}
                </div>
              </div>

              {/* Findings & Recommendations */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                  gap: 14,
                }}
              >
                <label style={{ display: 'grid', gap: 6, fontSize: 15, fontWeight: 600 }}>
                  <span>Inspection Findings &amp; Work Done</span>
                  <textarea
                    rows={4}
                    value={findings}
                    onChange={(e) => setFindings(e.target.value)}
                    placeholder="Describe mechanical condition, defects, repairs, or test outcome..."
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      border: '1px solid var(--line)',
                      fontSize: 16,
                      background: '#ffffff',
                      resize: 'vertical',
                    }}
                  />
                </label>

                <label style={{ display: 'grid', gap: 6, fontSize: 15, fontWeight: 600 }}>
                  <span>Recommendations / Follow-Up Actions</span>
                  <textarea
                    rows={4}
                    value={recommendations}
                    onChange={(e) => setRecommendations(e.target.value)}
                    placeholder="Recommended corrective action or next scheduled service..."
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      border: '1px solid var(--line)',
                      fontSize: 16,
                      background: '#ffffff',
                      resize: 'vertical',
                    }}
                  />
                </label>
              </div>

              {/* Camera Photo Upload */}
              <div style={{ display: 'grid', gap: 10 }}>
                <h3 style={{ margin: 0, fontSize: 18 }}>Site Inspection Photos</h3>
                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 10,
                    minHeight: 48,
                    padding: '0 18px',
                    borderRadius: 10,
                    border: '1px dashed var(--blue)',
                    background: 'var(--blue-soft)',
                    color: '#0b4ec9',
                    fontWeight: 700,
                    fontSize: 16,
                    cursor: 'pointer',
                    width: 'fit-content',
                  }}
                >
                  <Camera size={20} />
                  <span>Capture / Upload Photos</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    multiple
                    onChange={(e) => {
                      const picked = Array.from(e.target.files ?? []);
                      if (picked.length > 0) {
                        setQueuedPhotos((prev) => [...prev, ...picked]);
                      }
                    }}
                    style={{ display: 'none' }}
                  />
                </label>

                {existingPhotos.length > 0 || queuedPhotos.length > 0 ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    {existingPhotos.map((p) => (
                      <div
                        key={p.fileId}
                        style={{
                          padding: '8px 12px',
                          borderRadius: 10,
                          border: '1px solid var(--line)',
                          background: '#fafcff',
                          fontSize: 14,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                        }}
                      >
                        <a
                          href={p.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: 'var(--blue)', fontWeight: 600 }}
                        >
                          {p.originalName}
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            setExistingPhotos((prev) => prev.filter((x) => x.fileId !== p.fileId));
                            setPhotoFileIds((prev) => prev.filter((id) => id !== p.fileId));
                          }}
                          style={{
                            border: 'none',
                            background: 'transparent',
                            color: 'var(--red)',
                            fontWeight: 700,
                            fontSize: 14,
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                    {queuedPhotos.map((f, idx) => (
                      <div
                        key={`${f.name}-${idx}`}
                        style={{
                          padding: '8px 12px',
                          borderRadius: 10,
                          border: '1px solid var(--blue)',
                          background: 'var(--blue-soft)',
                          fontSize: 14,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                        }}
                      >
                        <span>New: {f.name}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setQueuedPhotos((prev) => prev.filter((_, i) => i !== idx))
                          }
                          style={{
                            border: 'none',
                            background: 'transparent',
                            color: 'var(--red)',
                            fontWeight: 700,
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>

              {/* Dual Signatures */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                  gap: 16,
                }}
              >
                <SignaturePad
                  label="Technician Signature"
                  value={techSignJson}
                  onChange={setTechSignJson}
                  defaultSignerName={currentUserName}
                />
                <SignaturePad
                  label="Client Representative Signature"
                  value={clientSignJson}
                  onChange={setClientSignJson}
                />
              </div>

              {/* Form Submit Buttons */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  disabled={reportSaving}
                  onClick={() => handleSaveReport('DRAFT')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    minHeight: 48,
                    padding: '0 20px',
                    borderRadius: 10,
                    border: '1px solid var(--line)',
                    background: '#ffffff',
                    color: 'var(--text)',
                    fontWeight: 700,
                    fontSize: 16,
                  }}
                >
                  <Save size={18} />
                  <span>{reportSaving ? 'Saving...' : 'Save Draft'}</span>
                </button>

                <button
                  type="button"
                  disabled={reportSaving}
                  onClick={() => handleSaveReport('SUBMITTED')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    minHeight: 48,
                    padding: '0 22px',
                    borderRadius: 10,
                    border: 'none',
                    background: 'var(--blue)',
                    color: '#ffffff',
                    fontWeight: 700,
                    fontSize: 16,
                  }}
                >
                  <Send size={18} />
                  <span>{reportSaving ? 'Submitting...' : 'Submit Report'}</span>
                </button>
              </div>
            </section>
          ) : null}

          {/* Search & Filters */}
          <div
            style={{
              background: '#ffffff',
              border: '1px solid var(--line)',
              borderRadius: 16,
              padding: 18,
              display: 'grid',
              gridTemplateColumns: 'minmax(240px, 1.8fr) minmax(180px, 0.8fr)',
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
                aria-label="Search service reports"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search report no., machine reg., client, or job ref..."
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
              aria-label="Filter reports by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{
                minHeight: 46,
                padding: '0 12px',
                borderRadius: 10,
                border: '1px solid var(--line)',
                fontSize: 16,
                background: '#ffffff',
              }}
            >
              <option value="ALL">All Statuses</option>
              <option value="DRAFT">Draft</option>
              <option value="SUBMITTED">Submitted</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>

          {/* Reports Table */}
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
                  <th style={{ padding: '14px 12px' }}>Report No.</th>
                  <th style={{ padding: '14px 12px' }}>Machinery</th>
                  <th style={{ padding: '14px 12px' }}>Client</th>
                  <th style={{ padding: '14px 12px' }}>Job Ref</th>
                  <th style={{ padding: '14px 12px' }}>Technician</th>
                  <th style={{ padding: '14px 12px' }}>Status</th>
                  <th style={{ padding: '14px 12px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleReports.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: 24, color: 'var(--muted)', textAlign: 'center' }}>
                      No service reports match your filters yet.
                    </td>
                  </tr>
                ) : (
                  visibleReports.map((r) => {
                    const badge = getReportBadgeStyle(r.status);
                    return (
                      <tr key={r.id} style={{ borderBottom: '1px solid #edf1f5' }}>
                        <td style={{ padding: '14px 12px', fontWeight: 700 }}>{r.reportNo}</td>
                        <td style={{ padding: '14px 12px' }}>
                          <div style={{ fontWeight: 600 }}>{r.machineRegNo}</div>
                          <div style={{ fontSize: 14, color: 'var(--muted)' }}>{r.machineName}</div>
                        </td>
                        <td style={{ padding: '14px 12px' }}>{r.organisationName}</td>
                        <td style={{ padding: '14px 12px' }}>{r.jobNo ?? '—'}</td>
                        <td style={{ padding: '14px 12px' }}>{r.technicianName ?? '—'}</td>
                        <td style={{ padding: '14px 12px' }}>
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '4px 11px',
                              borderRadius: 999,
                              fontWeight: 700,
                              fontSize: 14,
                              background: badge.bg,
                              color: badge.fg,
                            }}
                          >
                            {r.statusLabel}
                          </span>
                        </td>
                        <td style={{ padding: '14px 12px' }}>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                            {isStaff && r.status !== 'APPROVED' ? (
                              <button
                                type="button"
                                onClick={() => openExistingReport(r)}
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

                            {isAdmin && r.status === 'SUBMITTED' ? (
                              <>
                                <button
                                  type="button"
                                  disabled={busyId === r.id}
                                  onClick={() => handleApproveReport(r.id, 'APPROVED')}
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 6,
                                    minHeight: 44,
                                    padding: '0 14px',
                                    borderRadius: 8,
                                    border: 'none',
                                    background: 'var(--green)',
                                    color: '#ffffff',
                                    fontWeight: 700,
                                    fontSize: 15,
                                  }}
                                >
                                  <CheckCircle2 size={16} />
                                  <span>Approve</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={busyId === r.id}
                                  onClick={() => handleApproveReport(r.id, 'REJECTED')}
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 6,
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
                                  <XCircle size={16} />
                                  <span>Reject</span>
                                </button>
                              </>
                            ) : null}

                            {isAdmin ? (
                              <button
                                type="button"
                                disabled={busyId === r.id}
                                onClick={() => handleDeleteReport(r.id, r.reportNo)}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 6,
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

                            <a
                              href={`/api/reports/${r.id}/print`}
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
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* JOBS VIEW */
        <div style={{ display: 'grid', gap: 20 }}>
          {isAdmin && showJobForm ? (
            <form
              onSubmit={handleScheduleJob}
              style={{
                background: '#ffffff',
                border: '2px solid var(--blue)',
                borderRadius: 16,
                padding: 22,
                display: 'grid',
                gap: 16,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ margin: 0, fontSize: 22 }}>Schedule Field Service Job</h2>
                <button
                  type="button"
                  onClick={() => setShowJobForm(false)}
                  style={{
                    minHeight: 44,
                    padding: '0 14px',
                    borderRadius: 10,
                    border: '1px solid var(--line)',
                    background: '#ffffff',
                    fontWeight: 600,
                    fontSize: 15,
                  }}
                >
                  Cancel
                </button>
              </div>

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
                    value={jobOrgId}
                    onChange={(e) => {
                      setJobOrgId(e.target.value);
                      setJobMachineIds([]);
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
                  <span>Job Type *</span>
                  <select
                    value={jobType}
                    onChange={(e) => setJobType(e.target.value as JobTypeValue)}
                    style={{
                      minHeight: 46,
                      padding: '0 12px',
                      borderRadius: 10,
                      border: '1px solid var(--line)',
                      fontSize: 16,
                      background: '#ffffff',
                    }}
                  >
                    {JOB_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {JOB_TYPE_LABELS[t]}
                      </option>
                    ))}
                  </select>
                </label>

                <label style={{ display: 'grid', gap: 6, fontSize: 15, fontWeight: 600 }}>
                  <span>Scheduled Date &amp; Time *</span>
                  <input
                    type="datetime-local"
                    required
                    value={jobScheduledAt}
                    onChange={(e) => setJobScheduledAt(e.target.value)}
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
                  <span>Assign Technician</span>
                  <select
                    value={jobTechId}
                    onChange={(e) => setJobTechId(e.target.value)}
                    style={{
                      minHeight: 46,
                      padding: '0 12px',
                      borderRadius: 10,
                      border: '1px solid var(--line)',
                      fontSize: 16,
                      background: '#ffffff',
                    }}
                  >
                    <option value="">Unassigned</option>
                    {technicians.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.fullName} ({t.staffRole})
                      </option>
                    ))}
                  </select>
                </label>

                <label style={{ display: 'grid', gap: 6, fontSize: 15, fontWeight: 600 }}>
                  <span>Job No. (Auto if blank)</span>
                  <input
                    type="text"
                    value={jobNoInput}
                    placeholder="e.g. JOB-2026-001"
                    onChange={(e) => setJobNoInput(e.target.value)}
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

              <div style={{ display: 'grid', gap: 8 }}>
                <span style={{ fontSize: 15, fontWeight: 600 }}>Select Machines for This Job *</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  {orgMachinesForJob.length === 0 ? (
                    <span style={{ color: 'var(--muted)', fontSize: 15 }}>
                      No machinery found for selected client.
                    </span>
                  ) : (
                    orgMachinesForJob.map((m) => {
                      const checked = jobMachineIds.includes(m.id);
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() =>
                            setJobMachineIds((prev) =>
                              prev.includes(m.id)
                                ? prev.filter((id) => id !== m.id)
                                : [...prev, m.id]
                            )
                          }
                          style={{
                            minHeight: 44,
                            padding: '6px 14px',
                            borderRadius: 10,
                            border: checked ? '2px solid var(--blue)' : '1px solid var(--line)',
                            background: checked ? 'var(--blue-soft)' : '#ffffff',
                            color: checked ? '#0b4ec9' : 'var(--text)',
                            fontSize: 15,
                            fontWeight: 600,
                          }}
                        >
                          {m.registrationNo} · {m.name}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              <label style={{ display: 'grid', gap: 6, fontSize: 15, fontWeight: 600 }}>
                <span>Job Scope / Instructions</span>
                <textarea
                  rows={2}
                  value={jobNotes}
                  onChange={(e) => setJobNotes(e.target.value)}
                  placeholder="Optional site contact, permit requirements, or scope notes..."
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    border: '1px solid var(--line)',
                    fontSize: 16,
                    background: '#ffffff',
                  }}
                />
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="submit"
                  disabled={jobSubmitting}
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
                  {jobSubmitting ? 'Scheduling...' : 'Create Job'}
                </button>
              </div>
            </form>
          ) : null}

          {/* Jobs Table */}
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
                  <th style={{ padding: '14px 12px' }}>Job No.</th>
                  <th style={{ padding: '14px 12px' }}>Client</th>
                  <th style={{ padding: '14px 12px' }}>Type</th>
                  <th style={{ padding: '14px 12px' }}>Machines</th>
                  <th style={{ padding: '14px 12px' }}>Scheduled</th>
                  <th style={{ padding: '14px 12px' }}>Technician</th>
                  <th style={{ padding: '14px 12px' }}>Status</th>
                  {isStaff ? <th style={{ padding: '14px 12px' }}>Actions</th> : null}
                </tr>
              </thead>
              <tbody>
                {jobs.length === 0 ? (
                  <tr>
                    <td colSpan={isStaff ? 8 : 7} style={{ padding: 24, color: 'var(--muted)', textAlign: 'center' }}>
                      No scheduled jobs found.
                    </td>
                  </tr>
                ) : (
                  jobs.map((j) => {
                    const badge = getJobBadgeStyle(j.status);
                    return (
                      <tr key={j.id} style={{ borderBottom: '1px solid #edf1f5' }}>
                        <td style={{ padding: '14px 12px', fontWeight: 700 }}>{j.jobNo}</td>
                        <td style={{ padding: '14px 12px' }}>{j.organisationName}</td>
                        <td style={{ padding: '14px 12px' }}>{j.typeLabel}</td>
                        <td style={{ padding: '14px 12px' }}>
                          {j.machines.map((m) => m.registrationNo).join(', ') || '—'}
                        </td>
                        <td style={{ padding: '14px 12px' }}>
                          {new Date(j.scheduledAt).toLocaleString('en-MY', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </td>
                        <td style={{ padding: '14px 12px' }}>{j.technicianName ?? 'Unassigned'}</td>
                        <td style={{ padding: '14px 12px' }}>
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '4px 11px',
                              borderRadius: 999,
                              fontWeight: 700,
                              fontSize: 14,
                              background: badge.bg,
                              color: badge.fg,
                            }}
                          >
                            {j.statusLabel}
                          </span>
                        </td>
                        {isStaff ? (
                          <td style={{ padding: '14px 12px' }}>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                              {j.status !== 'CANCELLED' && j.machines.length > 0 ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    startNewReport({
                                      jobId: j.id,
                                      machineId: j.machines[0].id,
                                    })
                                  }
                                  style={{
                                    minHeight: 44,
                                    padding: '0 14px',
                                    borderRadius: 8,
                                    border: 'none',
                                    background: 'var(--blue)',
                                    color: '#ffffff',
                                    fontWeight: 700,
                                    fontSize: 15,
                                  }}
                                >
                                  Start Report
                                </button>
                              ) : null}

                              {(isAdmin || j.technicianId === currentUserId) ? (
                                <select
                                  aria-label={`Update status for ${j.jobNo}`}
                                  disabled={busyId === j.id}
                                  value={j.status}
                                  onChange={(e) =>
                                    handleJobStatusChange(j.id, e.target.value as JobStatusValue)
                                  }
                                  style={{
                                    minHeight: 44,
                                    padding: '0 10px',
                                    borderRadius: 8,
                                    border: '1px solid var(--line)',
                                    fontSize: 15,
                                    background: '#ffffff',
                                  }}
                                >
                                  {JOB_STATUSES.map((st) => (
                                    <option key={st} value={st}>
                                      {JOB_STATUS_LABELS[st]}
                                    </option>
                                  ))}
                                </select>
                              ) : null}

                              {isAdmin ? (
                                <button
                                  type="button"
                                  disabled={busyId === j.id}
                                  onClick={() => handleDeleteJob(j.id, j.jobNo)}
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
                        ) : null}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
