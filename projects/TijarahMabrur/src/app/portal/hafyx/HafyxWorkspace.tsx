'use client';

import { useMemo, useState } from 'react';
import {
  calculateAssessmentProgress,
  type HazardCategoryValue,
} from '@/lib/hafyx-library';
import type {
  AssignableUserOption,
  SerializedAssessment,
} from '@/lib/hafyx-validation';
import {
  CheckSquare,
  ClipboardCheck,
  Download,
  FileSpreadsheet,
  FolderKanban,
  LayoutDashboard,
  Plus,
  Printer,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ActionRegisterPanel } from './ActionRegisterPanel';
import { ApprovalsPanel } from './ApprovalsPanel';
import { NewAssessmentWizard } from './NewAssessmentWizard';
import { ReviewHirarcModal } from './ReviewHirarcModal';
import { RiskAssessmentWizard } from './RiskAssessmentWizard';
import { SwpGeneratorPanel } from './SwpGeneratorPanel';

type HafyxTab =
  | 'dashboard'
  | 'new'
  | 'assessments'
  | 'risk'
  | 'actions'
  | 'swp'
  | 'reports'
  | 'approvals';

interface OrganisationOption {
  id: string;
  name: string;
}

interface HafyxWorkspaceProps {
  initialAssessments: SerializedAssessment[];
  assignableUsers: AssignableUserOption[];
  organisations: OrganisationOption[];
  defaultOrgId: string;
  currentUserName: string;
  isStaff: boolean;
  canReviewOrApprove: boolean;
}

function getAssessmentProgress(assessment: SerializedAssessment | null): number {
  if (!assessment) return 0;
  return calculateAssessmentProgress(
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
}

export function HafyxWorkspace({
  initialAssessments,
  assignableUsers,
  organisations,
  defaultOrgId,
  currentUserName,
  isStaff,
  canReviewOrApprove,
}: HafyxWorkspaceProps) {
  const [assessments, setAssessments] = useState<SerializedAssessment[]>(initialAssessments);
  const [activeTab, setActiveTab] = useState<HafyxTab>('dashboard');
  const [currentAssessmentId, setCurrentAssessmentId] = useState<string | null>(
    initialAssessments[0]?.id ?? null
  );
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(
    initialAssessments[0]?.activities[0]?.id ?? null
  );
  const [selectedCategory, setSelectedCategory] = useState<HazardCategoryValue>('PHYSICAL');
  const [wizardStep, setWizardStep] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [demoOrgId, setDemoOrgId] = useState(defaultOrgId);
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [bannerError, setBannerError] = useState<string | null>(null);

  const currentAssessment = useMemo(
    () => assessments.find((a) => a.id === currentAssessmentId) ?? assessments[0] ?? null,
    [assessments, currentAssessmentId]
  );

  const filteredAssessments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return assessments;
    return assessments.filter((a) =>
      [
        a.referenceNo,
        a.processName,
        a.industry,
        a.department ?? '',
        a.location ?? '',
        a.organisationName,
        a.status,
        ...a.activities.map((act) => act.name),
      ]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [assessments, searchQuery]);

  async function refreshAssessments() {
    const res = await fetch('/api/hirarc/assessments', { cache: 'no-store' });
    if (!res.ok) return;
    const data = (await res.json()) as { assessments?: SerializedAssessment[] };
    if (data.assessments) {
      setAssessments(data.assessments);
    }
  }

  function handleAssessmentUpdated(updated: SerializedAssessment) {
    setAssessments((prev) => {
      const exists = prev.some((a) => a.id === updated.id);
      if (exists) return prev.map((a) => (a.id === updated.id ? updated : a));
      return [updated, ...prev];
    });
    setCurrentAssessmentId(updated.id);
  }

  function openAssessmentInWizard(assessment: SerializedAssessment) {
    setCurrentAssessmentId(assessment.id);
    setSelectedActivityId(assessment.activities[0]?.id ?? null);
    setSelectedCategory('PHYSICAL');
    setWizardStep(1);
    setActiveTab('risk');
  }

  async function handleLoadDemo() {
    setBannerError(null);
    setLoadingDemo(true);
    try {
      const res = await fetch('/api/hirarc/assessments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          loadDemo: true,
          orgId: isStaff ? demoOrgId || undefined : undefined,
        }),
      });
      const data = (await res.json()) as { assessment?: SerializedAssessment; error?: string };
      if (!res.ok || !data.assessment) {
        setBannerError(data.error || 'Unable to load demo assessment');
        return;
      }
      handleAssessmentUpdated(data.assessment);
      setSelectedActivityId(data.assessment.activities[0]?.id ?? null);
      setActiveTab('dashboard');
    } catch {
      setBannerError('Network error loading demo assessment');
    } finally {
      setLoadingDemo(false);
    }
  }

  async function handleDeleteAssessment(assessment: SerializedAssessment) {
    if (!confirm(`Delete HIRARC assessment ${assessment.referenceNo}? This cannot be undone.`)) {
      return;
    }
    setBannerError(null);
    const res = await fetch(`/api/hirarc/assessments/${assessment.id}`, { method: 'DELETE' });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setBannerError(data.error || 'Unable to delete assessment');
      return;
    }
    const remaining = assessments.filter((a) => a.id !== assessment.id);
    setAssessments(remaining);
    if (currentAssessmentId === assessment.id) {
      setCurrentAssessmentId(remaining[0]?.id ?? null);
      setSelectedActivityId(remaining[0]?.activities[0]?.id ?? null);
    }
  }

  const currentPct = getAssessmentProgress(currentAssessment);
  const approvedCount = assessments.filter((a) => a.status === 'APPROVED').length;
  const draftCount = assessments.filter((a) => a.status === 'DRAFT').length;
  const pendingApprovalCount = assessments.filter(
    (a) => a.status === 'SUBMITTED' || a.status === 'REVIEWED'
  ).length;
  const allControls = assessments.flatMap((a) =>
    a.activities.flatMap((act) => act.hazards.flatMap((h) => h.controls))
  );
  const todayIso = new Date().toISOString().slice(0, 10);
  const overdueActionsCount = allControls.filter(
    (c) =>
      c.dueDate &&
      c.dueDate < todayIso &&
      c.status !== 'COMPLETED' &&
      c.status !== 'NOT_APPLICABLE' &&
      c.status !== 'REJECTED'
  ).length;
  const openActionsCount = allControls.filter(
    (c) => c.status === 'PROPOSED' || c.status === 'IN_PROGRESS'
  ).length;

  const tabs: Array<{ id: HafyxTab; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { id: 'new', label: 'New Assessment', icon: <Plus size={18} /> },
    { id: 'assessments', label: 'My Assessments', icon: <FolderKanban size={18} /> },
    { id: 'risk', label: 'Risk Assessment', icon: <ClipboardCheck size={18} /> },
    { id: 'actions', label: 'Action Register', icon: <CheckSquare size={18} /> },
    { id: 'swp', label: 'SWP Generator', icon: <Sparkles size={18} /> },
    { id: 'reports', label: 'Reports', icon: <FileSpreadsheet size={18} /> },
    { id: 'approvals', label: 'Approvals', icon: <ShieldAlert size={18} /> },
  ];

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      {/* HAFYX Top Navigation Tabs */}
      <div
        role="tablist"
        aria-label="HAFYX Workspace Navigation"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
          background: '#ffffff',
          border: '1px solid var(--line)',
          borderRadius: 14,
          padding: 10,
        }}
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                minHeight: 44,
                padding: '0 16px',
                borderRadius: 10,
                border: 'none',
                background: active ? 'var(--navy)' : 'transparent',
                color: active ? '#ffffff' : 'var(--text)',
                fontWeight: 700,
                fontSize: 15,
              }}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {bannerError && (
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
          {bannerError}
        </div>
      )}

      {/* TAB: DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div style={{ display: 'grid', gap: 20 }}>
          {/* Hero */}
          <div
            style={{
              background: 'linear-gradient(135deg, var(--navy) 0%, var(--navy-2) 100%)',
              color: '#ffffff',
              borderRadius: 18,
              padding: 26,
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr) minmax(260px, 320px)',
              gap: 20,
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#93c5fd', letterSpacing: '0.03em' }}>
                HAFYX · AI-POWERED OCCUPATIONAL RISK INTELLIGENCE
              </div>
              <h1 style={{ margin: '6px 0 8px', fontSize: 28, lineHeight: 1.2 }}>
                Welcome back, {currentUserName}
              </h1>
              <p style={{ margin: '0 0 18px', fontSize: 16, color: '#dbeafe' }}>
                Create DOSH-compliant HIRARC assessments, track POP controls, generate 19-section SWPs, and manage multi-stage approvals in PostgreSQL.
              </p>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => setActiveTab('new')}
                  style={{
                    minHeight: 44,
                    padding: '0 18px',
                    borderRadius: 10,
                    border: 'none',
                    background: 'var(--blue)',
                    color: '#ffffff',
                    fontWeight: 700,
                    fontSize: 15,
                  }}
                >
                  ＋ Start New Assessment
                </button>
                {isStaff && organisations.length > 0 && (
                  <select
                    aria-label="Organisation for Demo"
                    value={demoOrgId}
                    onChange={(e) => setDemoOrgId(e.target.value)}
                    style={{
                      minHeight: 44,
                      padding: '0 12px',
                      borderRadius: 10,
                      border: '1px solid rgba(255,255,255,0.28)',
                      background: 'rgba(255,255,255,0.12)',
                      color: '#ffffff',
                      fontSize: 15,
                    }}
                  >
                    {organisations.map((o) => (
                      <option key={o.id} value={o.id} style={{ color: '#10213b' }}>
                        {o.name}
                      </option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  disabled={loadingDemo}
                  onClick={() => void handleLoadDemo()}
                  style={{
                    minHeight: 44,
                    padding: '0 16px',
                    borderRadius: 10,
                    border: '1px solid rgba(255,255,255,0.3)',
                    background: 'rgba(255,255,255,0.1)',
                    color: '#ffffff',
                    fontWeight: 700,
                    fontSize: 15,
                  }}
                >
                  {loadingDemo ? 'Seeding Demo…' : '★ Load Complete Demo'}
                </button>
                {currentAssessment && (
                  <button
                    type="button"
                    onClick={() => setReviewOpen(true)}
                    style={{
                      minHeight: 44,
                      padding: '0 16px',
                      borderRadius: 10,
                      border: '1px solid rgba(255,255,255,0.3)',
                      background: 'rgba(255,255,255,0.1)',
                      color: '#ffffff',
                      fontWeight: 700,
                      fontSize: 15,
                    }}
                  >
                    ▦ Review HIRARC Table
                  </button>
                )}
              </div>
            </div>

            {/* Working Progress Ring Card */}
            <div
              style={{
                background: '#ffffff',
                color: 'var(--text)',
                borderRadius: 14,
                padding: 18,
                display: 'flex',
                alignItems: 'center',
                gap: 16,
              }}
            >
              <div
                style={{
                  width: 88,
                  height: 88,
                  minWidth: 88,
                  borderRadius: '50%',
                  background: `conic-gradient(var(--blue) ${currentPct}%, #dbe3ee 0)`,
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <div
                  style={{
                    width: 66,
                    height: 66,
                    borderRadius: '50%',
                    background: '#ffffff',
                    display: 'grid',
                    placeItems: 'center',
                    fontWeight: 800,
                    fontSize: 18,
                    color: 'var(--navy)',
                  }}
                >
                  {currentPct}%
                </div>
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>
                  CURRENT ASSESSMENT
                </div>
                <div style={{ fontWeight: 800, fontSize: 17, color: 'var(--navy)' }}>
                  {currentAssessment ? currentAssessment.processName : 'No assessment selected'}
                </div>
                <div style={{ fontSize: 14, color: 'var(--muted)', marginTop: 2 }}>
                  {currentAssessment
                    ? `${currentAssessment.referenceNo} · ${currentAssessment.activities.length} activities · ${currentAssessment.status}`
                    : 'Start a new assessment or load the demo.'}
                </div>
              </div>
            </div>
          </div>

          {/* KPI Stat Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 14,
            }}
          >
            {[
              { label: 'Approved / Active', value: approvedCount, color: 'var(--green)' },
              { label: 'Drafts', value: draftCount, color: 'var(--blue)' },
              { label: 'Pending Approval', value: pendingApprovalCount, color: 'var(--yellow)' },
              { label: 'Open Actions', value: openActionsCount, color: 'var(--navy-2)' },
              { label: 'Overdue Actions', value: overdueActionsCount, color: 'var(--red)' },
            ].map((stat) => (
              <div
                key={stat.label}
                style={{
                  background: '#ffffff',
                  border: '1px solid var(--line)',
                  borderLeft: `4px solid ${stat.color}`,
                  borderRadius: 14,
                  padding: 16,
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--muted)' }}>{stat.label}</div>
                <div style={{ fontSize: 30, fontWeight: 800, color: 'var(--navy)', marginTop: 4 }}>
                  {stat.value}
                </div>
              </div>
            ))}
          </div>

          {/* Recent Assessments + Quick Actions */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1.6fr) minmax(260px, 1fr)',
              gap: 18,
            }}
          >
            <div style={cardStyle}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 14,
                }}
              >
                <h2 style={{ margin: 0, fontSize: 20, color: 'var(--navy)' }}>
                  Recent Assessments
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('assessments')}
                  style={secondaryBtnStyle}
                >
                  View All ({assessments.length})
                </button>
              </div>
              {assessments.length === 0 ? (
                <p style={{ margin: 0, fontSize: 16, color: 'var(--muted)' }}>
                  No assessments created yet. Click “Start New Assessment” or “Load Complete Demo”.
                </p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
                    <thead>
                      <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--line)' }}>
                        <th style={thStyle}>Reference</th>
                        <th style={thStyle}>Process</th>
                        <th style={thStyle}>Location</th>
                        <th style={thStyle}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {assessments.slice(0, 6).map((a) => (
                        <tr
                          key={a.id}
                          onClick={() => openAssessmentInWizard(a)}
                          style={{
                            borderBottom: '1px solid #eef2f6',
                            cursor: 'pointer',
                          }}
                        >
                          <td style={tdStyle}>
                            <strong style={{ color: 'var(--blue)' }}>{a.referenceNo}</strong>
                          </td>
                          <td style={tdStyle}>{a.processName}</td>
                          <td style={tdStyle}>{a.location || '—'}</td>
                          <td style={tdStyle}>{a.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div style={{ ...cardStyle, display: 'grid', gap: 10, alignContent: 'start' }}>
              <h2 style={{ margin: '0 0 6px', fontSize: 20, color: 'var(--navy)' }}>Quick Actions</h2>
              <button
                type="button"
                onClick={() => setActiveTab('new')}
                style={quickActionBtnStyle}
              >
                <span>＋ New HIRARC Assessment</span>
                <span>→</span>
              </button>
              <button
                type="button"
                disabled={!currentAssessment}
                onClick={() => currentAssessment && openAssessmentInWizard(currentAssessment)}
                style={quickActionBtnStyle}
              >
                <span>▶ Continue 7-Step Risk Wizard</span>
                <span>→</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('actions')}
                style={quickActionBtnStyle}
              >
                <span>☑ Manage Action Register</span>
                <span>→</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('swp')}
                style={quickActionBtnStyle}
              >
                <span>⌘ Open 19-Section SWP Generator</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB: NEW ASSESSMENT */}
      {activeTab === 'new' && (
        <NewAssessmentWizard
          organisations={organisations}
          defaultOrgId={defaultOrgId}
          defaultAssessorName={currentUserName}
          isStaff={isStaff}
          onCreated={(created) => {
            handleAssessmentUpdated(created);
            setSelectedActivityId(created.activities[0]?.id ?? null);
            setSelectedCategory('PHYSICAL');
            setWizardStep(1);
            setActiveTab('risk');
          }}
          onCancel={() => setActiveTab('dashboard')}
        />
      )}

      {/* TAB: MY ASSESSMENTS (WITH WORKING SEARCH!) */}
      {activeTab === 'assessments' && (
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
                My Assessments
              </h2>
              <p style={{ margin: 0, fontSize: 16, color: 'var(--muted)' }}>
                Search assessments by reference, process, industry, location, or activity.
              </p>
            </div>
            <button type="button" onClick={() => setActiveTab('new')} style={primaryBtnStyle}>
              ＋ New Assessment
            </button>
          </div>

          <div style={{ ...cardStyle, display: 'flex', alignItems: 'center', gap: 12 }}>
            <Search size={20} color="#52627a" />
            <input
              aria-label="Search assessments"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search reference no., process, industry, location, status..."
              style={{
                flex: 1,
                minHeight: 44,
                border: 'none',
                outline: 'none',
                fontSize: 16,
              }}
            />
          </div>

          <div style={cardStyle}>
            {filteredAssessments.length === 0 ? (
              <p style={{ margin: 0, fontSize: 16, color: 'var(--muted)' }}>
                No assessments match your search.
              </p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
                  <thead>
                    <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--line)' }}>
                      <th style={thStyle}>Reference</th>
                      <th style={thStyle}>Process / Industry</th>
                      <th style={thStyle}>Location</th>
                      <th style={thStyle}>Progress</th>
                      <th style={thStyle}>Status</th>
                      <th style={thStyle}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAssessments.map((a) => {
                      const pct = getAssessmentProgress(a);
                      return (
                        <tr key={a.id} style={{ borderBottom: '1px solid #eef2f6' }}>
                          <td style={tdStyle}>
                            <strong>{a.referenceNo}</strong>
                            <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                              {a.assessmentDate}
                            </div>
                          </td>
                          <td style={tdStyle}>
                            <strong>{a.processName}</strong>
                            <div style={{ fontSize: 14, color: 'var(--muted)' }}>{a.industry}</div>
                          </td>
                          <td style={tdStyle}>{a.location || '—'}</td>
                          <td style={tdStyle}>
                            <strong>{pct}%</strong> ({a.activities.length} activities)
                          </td>
                          <td style={tdStyle}>{a.status}</td>
                          <td style={tdStyle}>
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                              <button
                                type="button"
                                onClick={() => openAssessmentInWizard(a)}
                                style={secondaryBtnStyle}
                              >
                                Open Wizard
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setCurrentAssessmentId(a.id);
                                  setReviewOpen(true);
                                }}
                                style={secondaryBtnStyle}
                              >
                                Table
                              </button>
                              {canReviewOrApprove && (
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteAssessment(a)}
                                  aria-label={`Delete ${a.referenceNo}`}
                                  style={{
                                    ...secondaryBtnStyle,
                                    color: '#991b1b',
                                    borderColor: '#fca5a5',
                                  }}
                                >
                                  <Trash2 size={16} />
                                </button>
                              )}
                            </div>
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
      )}

      {/* TAB: 7-STEP RISK ASSESSMENT WIZARD */}
      {activeTab === 'risk' && (
        currentAssessment ? (
          <RiskAssessmentWizard
            assessment={currentAssessment}
            assignableUsers={assignableUsers}
            selectedActivityId={selectedActivityId}
            selectedCategory={selectedCategory}
            wizardStep={wizardStep}
            onSelectActivity={setSelectedActivityId}
            onSelectCategory={setSelectedCategory}
            onStepChange={setWizardStep}
            onAssessmentUpdated={handleAssessmentUpdated}
            onOpenReview={() => setReviewOpen(true)}
            onOpenSwp={(actId) => {
              setSelectedActivityId(actId);
              setActiveTab('swp');
            }}
          />
        ) : (
          <div style={cardStyle}>
            <h2 style={{ margin: '0 0 8px', fontSize: 22, color: 'var(--navy)' }}>
              No Assessment Selected
            </h2>
            <p style={{ margin: '0 0 14px', fontSize: 16, color: 'var(--muted)' }}>
              Create a new HIRARC assessment or load the Pressure Vessel Fabrication demo first.
            </p>
            <button type="button" onClick={() => setActiveTab('new')} style={primaryBtnStyle}>
              ＋ Start New Assessment
            </button>
          </div>
        )
      )}

      {/* TAB: ACTION REGISTER */}
      {activeTab === 'actions' && (
        <ActionRegisterPanel
          assignableUsers={assignableUsers}
          onRefreshAssessments={() => void refreshAssessments()}
        />
      )}

      {/* TAB: SWP GENERATOR */}
      {activeTab === 'swp' && (
        <SwpGeneratorPanel
          assessment={currentAssessment}
          selectedActivityId={selectedActivityId}
          onSelectActivity={setSelectedActivityId}
          onAssessmentUpdated={handleAssessmentUpdated}
          onNewAssessment={() => setActiveTab('new')}
          onBrowseAssessments={() => setActiveTab('assessments')}
          onOpenRisk={() => setActiveTab('risk')}
          onLoadDemo={() => void handleLoadDemo()}
          hasAssessments={assessments.length > 0}
        />
      )}

      {/* TAB: REPORTS */}
      {activeTab === 'reports' && (
        <div style={{ display: 'grid', gap: 18 }}>
          <div>
            <h2 style={{ margin: '0 0 4px', fontSize: 26, color: 'var(--navy)' }}>
              Reports &amp; Exports
            </h2>
            <p style={{ margin: 0, fontSize: 16, color: 'var(--muted)' }}>
              Review the 16-column HIRARC table, export formula-safe CSV, or print the full HIRARC &amp; 19-section SWP pack.
            </p>
          </div>

          <div style={cardStyle}>
            {!currentAssessment ? (
              <p style={{ margin: 0, fontSize: 16, color: 'var(--muted)' }}>
                Select an assessment to preview or export reports.
              </p>
            ) : (
              <div style={{ display: 'grid', gap: 16 }}>
                <div>
                  <h3 style={{ margin: '0 0 4px', fontSize: 22, color: 'var(--navy)' }}>
                    {currentAssessment.referenceNo} · {currentAssessment.processName}
                  </h3>
                  <p style={{ margin: 0, fontSize: 16, color: 'var(--muted)' }}>
                    {currentAssessment.organisationName} · {currentAssessment.location || '—'} · Status:{' '}
                    <strong>{currentAssessment.status}</strong>
                  </p>
                </div>

                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => setReviewOpen(true)}
                    style={primaryBtnStyle}
                  >
                    ▦ Review 16-Column HIRARC Table
                  </button>
                  <a
                    href={`/api/hirarc/assessments/${currentAssessment.id}/export?format=csv`}
                    style={secondaryLinkStyle}
                  >
                    <Download size={18} />
                    Download Formula-Safe CSV
                  </a>
                  <a
                    href={`/api/hirarc/assessments/${currentAssessment.id}/export?format=print`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={secondaryLinkStyle}
                  >
                    <Printer size={18} />
                    Print HIRARC &amp; SWP Pack
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: APPROVALS */}
      {activeTab === 'approvals' && (
        <ApprovalsPanel
          assessment={currentAssessment}
          canReviewOrApprove={canReviewOrApprove}
          onAssessmentUpdated={handleAssessmentUpdated}
          onNewAssessment={() => setActiveTab('new')}
          onBrowseAssessments={() => setActiveTab('assessments')}
          hasAssessments={assessments.length > 0}
        />
      )}

      {/* 16-COLUMN REVIEW HIRARC MODAL */}
      {reviewOpen && currentAssessment && (
        <ReviewHirarcModal
          assessment={currentAssessment}
          onClose={() => setReviewOpen(false)}
          onJumpToStep={(activityId, category, step) => {
            setReviewOpen(false);
            setSelectedActivityId(activityId);
            setSelectedCategory(category);
            setWizardStep(step);
            setActiveTab('risk');
          }}
        />
      )}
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

const secondaryBtnStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
  minHeight: 44,
  padding: '0 14px',
  borderRadius: 10,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--text)',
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

const quickActionBtnStyle: React.CSSProperties = {
  minHeight: 48,
  padding: '0 14px',
  borderRadius: 10,
  border: '1px solid var(--line)',
  background: '#f8fafc',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  fontWeight: 700,
  fontSize: 15,
  color: 'var(--navy)',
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
