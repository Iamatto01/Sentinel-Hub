'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import GridLayout, { type Layout } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import './portal-grid.css';
import {
  Check,
  Eye,
  EyeOff,
  GripHorizontal,
  LayoutGrid,
  Plus,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import {
  ACCENT_PRESETS,
  type PortalWidget,
} from '@/lib/portal-layout';

export interface DashboardMachineRow {
  id: string;
  category: string;
  registrationNo: string;
  name: string;
  siteName: string | null;
  expiryStatus: 'GREEN' | 'YELLOW' | 'RED';
  daysRemaining: number | null;
}

export interface DashboardSummary {
  totalMachinery: number;
  greenCount: number;
  yellowCount: number;
  redCount: number;
  openJobs: number;
  assessments: number;
  machines: DashboardMachineRow[];
}

interface PortalDashboardClientProps {
  summary: DashboardSummary;
  initialWidgets: PortalWidget[];
  canCustomize: boolean;
}

const badgeStyle = (status: 'GREEN' | 'YELLOW' | 'RED') => {
  if (status === 'GREEN') return { background: 'var(--green-soft)', color: '#166534' };
  if (status === 'YELLOW') return { background: 'var(--yellow-soft)', color: '#854d0e' };
  return { background: 'var(--red-soft)', color: '#991b1b' };
};

export function PortalDashboardClient({
  summary,
  initialWidgets,
  canCustomize,
}: PortalDashboardClientProps) {
  const [savedWidgets, setSavedWidgets] = useState<PortalWidget[]>(initialWidgets);
  const [widgets, setWidgets] = useState<PortalWidget[]>(initialWidgets);
  const [editMode, setEditMode] = useState(false);
  const [editingWidgetId, setEditingWidgetId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [gridWidth, setGridWidth] = useState(1120);

  const [profile, setProfile] = useState<{
    isStaff: boolean;
    fullName: string;
    email: string;
    phone: string;
    companyName: string;
    ssmNo: string;
    address: string;
    logoUrl: string | null;
    completed: boolean;
  } | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profFullName, setProfFullName] = useState('');
  const [profCompany, setProfCompany] = useState('');
  const [profSsm, setProfSsm] = useState('');
  const [profPhone, setProfPhone] = useState('');
  const [profAddress, setProfAddress] = useState('');
  const [profLogoFile, setProfLogoFile] = useState<File | null>(null);
  const [profSaving, setProfSaving] = useState(false);
  const [profError, setProfError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/portal/profile')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        setProfile(data);
        setProfFullName(data.fullName || '');
        setProfCompany(data.companyName || '');
        setProfSsm(data.ssmNo || '');
        setProfPhone(data.phone || '');
        setProfAddress(data.address || '');
        const params = new URLSearchParams(window.location.search);
        if ((!data.isStaff && !data.completed) || params.get('editProfile') === '1') {
          setProfileModalOpen(true);
        }
      })
      .catch(() => undefined);
  }, []);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfError(null);
    setProfSaving(true);
    try {
      const fd = new FormData();
      fd.set('fullName', profFullName);
      fd.set('companyName', profCompany);
      fd.set('ssmNo', profSsm);
      fd.set('phone', profPhone);
      fd.set('address', profAddress);
      if (profLogoFile) fd.set('logo', profLogoFile);
      const res = await fetch('/api/portal/profile', { method: 'POST', body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setProfError(data.error || 'Unable to save profile');
        return;
      }
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              fullName: data.fullName,
              companyName: data.companyName,
              ssmNo: data.ssmNo,
              phone: data.phone,
              address: data.address,
              logoUrl: data.logoUrl ?? prev.logoUrl,
              completed: true,
            }
          : prev
      );
      setProfLogoFile(null);
      setProfileModalOpen(false);
    } catch {
      setProfError('Network error while saving profile');
    } finally {
      setProfSaving(false);
    }
  }

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const next = Math.max(320, Math.floor(el.getBoundingClientRect().width));
      setGridWidth(next);
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const visibleWidgets = useMemo(() => widgets.filter((w) => !w.hidden), [widgets]);
  const hiddenWidgets = useMemo(() => widgets.filter((w) => w.hidden), [widgets]);

  const gridLayoutItems: Layout[] = useMemo(
    () =>
      visibleWidgets.map((w) => ({
        i: w.id,
        x: w.x,
        y: w.y,
        w: w.w,
        h: w.h,
        minW: w.minW ?? 2,
        minH: w.minH ?? 2,
        maxW: 12,
      })),
    [visibleWidgets]
  );

  function handleLayoutChange(nextLayout: Layout[]) {
    if (!editMode) return;
    const byId = new Map(nextLayout.map((item) => [item.i, item]));
    setWidgets((prev) =>
      prev.map((w) => {
        const updated = byId.get(w.id);
        if (!updated) return w;
        return {
          ...w,
          x: Math.max(0, Math.min(11, updated.x)),
          y: Math.max(0, Math.min(100, updated.y)),
          w: Math.max(1, Math.min(12 - Math.max(0, Math.min(11, updated.x)), updated.w)),
          h: Math.max(1, Math.min(20, updated.h)),
        };
      })
    );
  }

  function updateWidget(id: string, patch: Partial<PortalWidget>) {
    setWidgets((prev) => prev.map((w) => (w.id === id ? { ...w, ...patch } : w)));
  }

  function handleAddNoticeBox() {
    if (widgets.length >= 24) {
      setStatusMessage({ type: 'err', text: 'Maximum of 24 boxes reached.' });
      return;
    }
    const maxY = widgets.reduce((acc, w) => Math.max(acc, w.y + w.h), 0);
    const id = `notice_${Date.now()}`;
    const newBox: PortalWidget = {
      id,
      type: 'notice',
      title: 'Custom Notice Box',
      accentColor: '#1769ff',
      bodyText: 'Click the settings icon on this box to edit the heading, color, and message.',
      x: 0,
      y: Math.min(95, maxY),
      w: 6,
      h: 3,
      minW: 3,
      minH: 2,
    };
    setWidgets((prev) => [...prev, newBox]);
    setEditingWidgetId(id);
  }

  function handleHideOrRemove(widget: PortalWidget) {
    if (widget.type === 'notice' && widget.id !== 'notice_welcome') {
      setWidgets((prev) => prev.filter((w) => w.id !== widget.id));
    } else {
      updateWidget(widget.id, { hidden: true });
    }
    if (editingWidgetId === widget.id) {
      setEditingWidgetId(null);
    }
  }

  async function handleSaveLayout() {
    setSaving(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/portal/layout', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ widgets }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        widgets?: PortalWidget[];
        error?: string;
      };
      if (!res.ok || !data.widgets) {
        setStatusMessage({
          type: 'err',
          text: data.error || 'Could not save layout.',
        });
        return;
      }
      setSavedWidgets(data.widgets);
      setWidgets(data.widgets);
      setEditMode(false);
      setEditingWidgetId(null);
      setStatusMessage({ type: 'ok', text: 'Portal layout saved for all users.' });
    } catch {
      setStatusMessage({ type: 'err', text: 'Network error while saving layout.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleResetLayout() {
    setSaving(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/portal/layout', { method: 'DELETE' });
      const data = (await res.json().catch(() => ({}))) as {
        widgets?: PortalWidget[];
        error?: string;
      };
      if (!res.ok || !data.widgets) {
        setStatusMessage({ type: 'err', text: data.error || 'Could not reset layout.' });
        return;
      }
      setSavedWidgets(data.widgets);
      setWidgets(data.widgets);
      setEditMode(false);
      setEditingWidgetId(null);
      setStatusMessage({ type: 'ok', text: 'Layout reset to default.' });
    } catch {
      setStatusMessage({ type: 'err', text: 'Network error while resetting layout.' });
    } finally {
      setSaving(false);
    }
  }

  function handleCancelEdit() {
    setWidgets(savedWidgets);
    setEditMode(false);
    setEditingWidgetId(null);
    setStatusMessage(null);
  }

  function renderWidgetBody(widget: PortalWidget) {
    switch (widget.type) {
      case 'kpi_total':
        return <div style={{ fontSize: 36, fontWeight: 800 }}>{summary.totalMachinery}</div>;
      case 'kpi_valid':
        return <div style={{ fontSize: 36, fontWeight: 800 }}>{summary.greenCount}</div>;
      case 'kpi_expiring':
        return <div style={{ fontSize: 36, fontWeight: 800 }}>{summary.yellowCount}</div>;
      case 'kpi_expired':
        return <div style={{ fontSize: 36, fontWeight: 800 }}>{summary.redCount}</div>;
      case 'kpi_jobs':
        return <div style={{ fontSize: 36, fontWeight: 800 }}>{summary.openJobs}</div>;
      case 'kpi_hirarc':
        return <div style={{ fontSize: 36, fontWeight: 800 }}>{summary.assessments}</div>;
      case 'quick_links':
        return (
          <div style={{ display: 'grid', gap: 10 }}>
            {[
              { label: 'Machinery Register (PMT / PMA / PMD)', href: '/portal/machinery' },
              { label: 'Jobs & On-Site Service Reports', href: '/portal/reports' },
              { label: 'Calibration Certificates', href: '/portal/calibration' },
              { label: 'HAFYX / HIRARC Risk Workspace', href: '/portal/hafyx' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  minHeight: 44,
                  padding: '0 14px',
                  borderRadius: 10,
                  border: '1px solid var(--line)',
                  background: '#f8fafc',
                  fontSize: 15,
                  fontWeight: 600,
                }}
              >
                <span>{item.label}</span>
                <span aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        );
      case 'notice':
        return (
          <p
            style={{
              margin: 0,
              fontSize: 16,
              lineHeight: 1.6,
              color: 'var(--text)',
              whiteSpace: 'pre-wrap',
            }}
          >
            {widget.bodyText || ''}
          </p>
        );
      case 'machinery_table':
        return (
          <div style={{ display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 14, color: 'var(--muted)' }}>
                {summary.machines.length} registered {summary.machines.length === 1 ? 'machine' : 'machines'}
              </span>
              <Link
                href="/portal/machinery?add=1"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '8px 14px',
                  borderRadius: 10,
                  background: '#1769ff',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: 14,
                  textDecoration: 'none',
                }}
              >
                + Add Machinery
              </Link>
            </div>
            {summary.machines.length === 0 ? (
              <div
                style={{
                  padding: '24px 16px',
                  borderRadius: 12,
                  border: '1px dashed var(--line)',
                  textAlign: 'center',
                  color: 'var(--muted)',
                  fontSize: 15,
                }}
              >
                No machinery records found yet. Click <strong>+ Add Machinery</strong> to register your first unit.
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
                  <thead>
                    <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--line)' }}>
                      <th style={{ padding: '10px 8px' }}>Category</th>
                      <th style={{ padding: '10px 8px' }}>Registration No.</th>
                      <th style={{ padding: '10px 8px' }}>Machinery Name</th>
                      <th style={{ padding: '10px 8px' }}>Location</th>
                      <th style={{ padding: '10px 8px' }}>CF Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.machines.map((m) => (
                      <tr key={m.id} style={{ borderBottom: '1px solid #edf1f5' }}>
                        <td style={{ padding: '10px 8px', fontWeight: 700 }}>{m.category}</td>
                        <td style={{ padding: '10px 8px' }}>
                          <Link href={`/portal/machinery?view=${m.id}`} style={{ color: '#1769ff', fontWeight: 700, textDecoration: 'none' }}>
                            {m.registrationNo}
                          </Link>
                        </td>
                        <td style={{ padding: '10px 8px' }}>{m.name}</td>
                        <td style={{ padding: '10px 8px' }}>{m.siteName ?? '—'}</td>
                        <td style={{ padding: '10px 8px' }}>
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '4px 10px',
                              borderRadius: 999,
                              fontWeight: 700,
                              fontSize: 14,
                              ...badgeStyle(m.expiryStatus),
                            }}
                          >
                            {m.expiryStatus}
                            {m.daysRemaining !== null ? ` (${m.daysRemaining}d)` : ''}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
    }
  }

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      {/* Animated Welcome Banner & Admin Design Mode Toggle */}
      <div
        className="portal-welcome-banner"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
          {profile?.logoUrl || profile?.isStaff ? (
            <img
              src={profile?.logoUrl || '/icon.png'}
              alt={profile?.companyName || 'Tijarah Mabrur'}
              style={{
                width: 58,
                height: 58,
                borderRadius: 14,
                objectFit: 'contain',
                background: '#ffffff',
                padding: 5,
                boxShadow: '0 6px 18px rgba(0,0,0,0.2)',
                flexShrink: 0,
              }}
            />
          ) : (
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: 14,
                background: 'rgba(255,255,255,0.16)',
                border: '1px solid rgba(255,255,255,0.26)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: 22,
                color: '#ffffff',
                flexShrink: 0,
              }}
            >
              {(profile?.companyName || profile?.fullName || 'O').charAt(0).toUpperCase()}
            </div>
          )}
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 4, fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#bae6fd' }}>
              <span className="portal-pulse-dot" />
              <span>{profile?.companyName || 'OSHone Live Portal'}</span>
            </div>
            <h1 style={{ margin: '0 0 4px', fontSize: 28, lineHeight: 1.2, color: '#ffffff' }}>
              {profile?.completed
                ? `Welcome back, ${profile.fullName}`
                : profile?.fullName
                  ? `Welcome, ${profile.fullName}`
                  : 'Welcome to OSHone Portal'}
            </h1>
            <p style={{ margin: 0, color: '#dbeafe', fontSize: 14.5 }}>
              {editMode
                ? 'Design mode active: drag boxes by their top bar, resize from the bottom-right corner, or edit box settings.'
                : 'Live organisation-scoped overview for machinery, statutory compliance, calibration, and HAFYX.'}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {profile && !profile.isStaff ? (
            <button
              type="button"
              onClick={() => setProfileModalOpen(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                minHeight: 42,
                padding: '0 14px',
                borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.34)',
                background: 'rgba(255,255,255,0.14)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: 14,
                cursor: 'pointer',
              }}
            >
              Company Profile
            </button>
          ) : null}
          <Link
            href="/portal/machinery?add=1"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              minHeight: 44,
              padding: '0 16px',
              borderRadius: 10,
              background: '#ffffff',
              color: '#0b1f44',
              fontWeight: 800,
              fontSize: 14.5,
              textDecoration: 'none',
              boxShadow: '0 6px 16px rgba(0, 0, 0, 0.16)',
            }}
          >
            + Add Machinery
          </Link>
          {canCustomize && !editMode ? (
          <button
            type="button"
            onClick={() => {
              setStatusMessage(null);
              setEditMode(true);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              minHeight: 46,
              padding: '0 18px',
              borderRadius: 10,
              border: '1px solid var(--blue)',
              background: '#ffffff',
              color: 'var(--blue)',
              fontWeight: 700,
              fontSize: 16,
            }}
          >
            <LayoutGrid size={19} />
            <span>Customize Layout</span>
          </button>
        ) : null}
        </div>
      </div>

      {/* Admin Design Toolbar */}
      {canCustomize && editMode ? (
        <div
          style={{
            background: '#eef5ff',
            border: '2px solid #93c5fd',
            borderRadius: 14,
            padding: 16,
            display: 'grid',
            gap: 12,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button
                type="button"
                onClick={handleAddNoticeBox}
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
                <Plus size={18} />
                <span>Add Notice Box</span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={handleResetLayout}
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
                <RotateCcw size={17} />
                <span>Reset Default</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button
                type="button"
                disabled={saving}
                onClick={handleCancelEdit}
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
                <X size={18} />
                <span>Cancel</span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={handleSaveLayout}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  minHeight: 44,
                  padding: '0 20px',
                  borderRadius: 10,
                  border: 'none',
                  background: 'var(--blue)',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: 16,
                  opacity: saving ? 0.7 : 1,
                }}
              >
                <Save size={18} />
                <span>{saving ? 'Saving...' : 'Save Layout'}</span>
              </button>
            </div>
          </div>

          {hiddenWidgets.length > 0 ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 15, fontWeight: 700 }}>Hidden boxes:</span>
              {hiddenWidgets.map((hw) => (
                <button
                  key={hw.id}
                  type="button"
                  onClick={() => updateWidget(hw.id, { hidden: false })}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    minHeight: 38,
                    padding: '0 12px',
                    borderRadius: 999,
                    border: '1px solid #93c5fd',
                    background: '#ffffff',
                    fontSize: 14,
                    fontWeight: 600,
                  }}
                >
                  <Eye size={15} />
                  <span>Restore {hw.title}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {statusMessage ? (
        <div
          role="status"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '12px 16px',
            borderRadius: 12,
            background: statusMessage.type === 'ok' ? 'var(--green-soft)' : 'var(--red-soft)',
            color: statusMessage.type === 'ok' ? '#166534' : '#991b1b',
            fontWeight: 700,
            fontSize: 15,
          }}
        >
          {statusMessage.type === 'ok' ? <Check size={18} /> : null}
          <span>{statusMessage.text}</span>
        </div>
      ) : null}

      {/* Grid Canvas */}
      <div
        ref={containerRef}
        className={`portal-grid-wrapper${editMode ? ' is-editing' : ''}`}
        style={{ width: '100%' }}
      >
        <GridLayout
          layout={gridLayoutItems}
          cols={12}
          rowHeight={58}
          width={gridWidth}
          margin={[16, 16]}
          containerPadding={[0, 0]}
          isDraggable={editMode}
          isResizable={editMode}
          draggableHandle=".portal-drag-handle"
          onLayoutChange={handleLayoutChange}
        >
          {visibleWidgets.map((widget) => {
            const isEditingThis = editMode && editingWidgetId === widget.id;
            const isCustomNotice = widget.type === 'notice' && widget.id !== 'notice_welcome';

            return (
              <div
                key={widget.id}
                style={{
                  background: '#ffffff',
                  border: editMode ? '2px dashed #93c5fd' : '1px solid var(--line)',
                  borderLeft: `5px solid ${widget.accentColor}`,
                  borderRadius: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                  boxShadow: editMode
                    ? '0 8px 20px rgba(23, 105, 255, 0.08)'
                    : '0 2px 10px rgba(15, 23, 42, 0.03)',
                }}
              >
                {editMode ? (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      padding: '6px 10px',
                      background: '#f1f5f9',
                      borderBottom: '1px solid var(--line)',
                    }}
                  >
                    <div
                      className="portal-drag-handle"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        flex: 1,
                        minHeight: 34,
                        fontSize: 14,
                        fontWeight: 700,
                        color: '#334155',
                      }}
                    >
                      <GripHorizontal size={17} />
                      <span>Drag</span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setEditingWidgetId(isEditingThis ? null : widget.id)
                      }
                      aria-label={`Edit ${widget.title}`}
                      style={{
                        minWidth: 36,
                        minHeight: 36,
                        borderRadius: 8,
                        border: '1px solid var(--line)',
                        background: isEditingThis ? 'var(--blue)' : '#ffffff',
                        color: isEditingThis ? '#ffffff' : 'var(--text)',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      <SlidersHorizontal size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleHideOrRemove(widget)}
                      aria-label={
                        isCustomNotice ? `Delete ${widget.title}` : `Hide ${widget.title}`
                      }
                      style={{
                        minWidth: 36,
                        minHeight: 36,
                        borderRadius: 8,
                        border: '1px solid #fecaca',
                        background: '#ffffff',
                        color: 'var(--red)',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      {isCustomNotice ? <Trash2 size={16} /> : <EyeOff size={16} />}
                    </button>
                  </div>
                ) : null}

                <div style={{ padding: '16px 18px', overflowY: 'auto', flex: 1 }}>
                  {isEditingThis ? (
                    <div style={{ display: 'grid', gap: 10 }}>
                      <div>
                        <label
                          htmlFor={`title-${widget.id}`}
                          style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 4 }}
                        >
                          Box Title
                        </label>
                        <input
                          id={`title-${widget.id}`}
                          value={widget.title}
                          onChange={(e) => updateWidget(widget.id, { title: e.target.value })}
                          style={{
                            width: '100%',
                            minHeight: 44,
                            padding: '8px 12px',
                            borderRadius: 8,
                            border: '1px solid var(--line)',
                            fontSize: 15,
                          }}
                        />
                      </div>

                      <div>
                        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6 }}>
                          Accent Color
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                          {ACCENT_PRESETS.map((c) => (
                            <button
                              key={c.hex}
                              type="button"
                              aria-label={c.name}
                              onClick={() => updateWidget(widget.id, { accentColor: c.hex })}
                              style={{
                                width: 32,
                                height: 32,
                                borderRadius: '50%',
                                background: c.hex,
                                border:
                                  widget.accentColor.toLowerCase() === c.hex.toLowerCase()
                                    ? '3px solid #0f172a'
                                    : '2px solid #ffffff',
                                boxShadow: '0 0 0 1px #cbd5e1',
                              }}
                            />
                          ))}
                        </div>
                      </div>

                      {widget.type === 'notice' ? (
                        <div>
                          <label
                            htmlFor={`body-${widget.id}`}
                            style={{
                              display: 'block',
                              fontSize: 14,
                              fontWeight: 700,
                              marginBottom: 4,
                            }}
                          >
                            Message Text
                          </label>
                          <textarea
                            id={`body-${widget.id}`}
                            rows={3}
                            value={widget.bodyText ?? ''}
                            onChange={(e) => updateWidget(widget.id, { bodyText: e.target.value })}
                            style={{
                              width: '100%',
                              padding: '8px 12px',
                              borderRadius: 8,
                              border: '1px solid var(--line)',
                              fontSize: 15,
                              resize: 'vertical',
                            }}
                          />
                        </div>
                      ) : null}

                      <button
                        type="button"
                        onClick={() => setEditingWidgetId(null)}
                        style={{
                          minHeight: 40,
                          padding: '0 14px',
                          borderRadius: 8,
                          border: '1px solid var(--line)',
                          background: '#f8fafc',
                          fontWeight: 700,
                          fontSize: 15,
                          justifySelf: 'start',
                        }}
                      >
                        Done editing box
                      </button>
                    </div>
                  ) : (
                    <>
                      <div
                        style={{
                          fontSize: widget.type.startsWith('kpi_') ? 15 : 19,
                          fontWeight: 700,
                          color: widget.type.startsWith('kpi_') ? 'var(--muted)' : 'var(--text)',
                          marginBottom: widget.type.startsWith('kpi_') ? 6 : 12,
                        }}
                      >
                        {widget.title}
                      </div>
                      {renderWidgetBody(widget)}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </GridLayout>
      </div>

      {/* First-Time Client Profile & Company Logo Setup Modal */}
      {profileModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Company profile setup"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 80,
            background: 'rgba(7, 28, 55, 0.6)',
            display: 'grid',
            placeItems: 'center',
            padding: 16,
            overflowY: 'auto',
          }}
        >
          <form
            onSubmit={handleSaveProfile}
            style={{
              width: '100%',
              maxWidth: 520,
              background: '#ffffff',
              borderRadius: 18,
              padding: 24,
              boxShadow: '0 24px 50px rgba(7, 28, 55, 0.3)',
              display: 'grid',
              gap: 14,
            }}
          >
            <div>
              <div style={{ fontSize: 12, fontWeight: 800, color: '#1769ff', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {profile?.completed ? 'Company Profile' : 'First-Time Setup'}
              </div>
              <h2 style={{ margin: '4px 0 4px', fontSize: 22, color: '#0f172a' }}>
                {profile?.completed ? 'Update Company Profile & Logo' : 'Welcome! Set up your profile'}
              </h2>
              <p style={{ margin: 0, fontSize: 14, color: '#64748b' }}>
                Add your company details and logo so it appears on your dashboard welcome banner.
              </p>
            </div>

            <div style={{ display: 'grid', gap: 10 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13.5, fontWeight: 700, marginBottom: 4 }}>
                  Your Full Name *
                </label>
                <input
                  required
                  value={profFullName}
                  onChange={(e) => setProfFullName(e.target.value)}
                  style={{ width: '100%', minHeight: 42, padding: '8px 12px', borderRadius: 10, border: '1px solid var(--line)', fontSize: 15 }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13.5, fontWeight: 700, marginBottom: 4 }}>
                  Company Name *
                </label>
                <input
                  required
                  value={profCompany}
                  onChange={(e) => setProfCompany(e.target.value)}
                  placeholder="e.g. Syarikat Maju Sdn. Bhd."
                  style={{ width: '100%', minHeight: 42, padding: '8px 12px', borderRadius: 10, border: '1px solid var(--line)', fontSize: 15 }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13.5, fontWeight: 700, marginBottom: 4 }}>
                    SSM No.
                  </label>
                  <input
                    value={profSsm}
                    onChange={(e) => setProfSsm(e.target.value)}
                    placeholder="Optional"
                    style={{ width: '100%', minHeight: 42, padding: '8px 12px', borderRadius: 10, border: '1px solid var(--line)', fontSize: 15 }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13.5, fontWeight: 700, marginBottom: 4 }}>
                    Phone Number
                  </label>
                  <input
                    value={profPhone}
                    onChange={(e) => setProfPhone(e.target.value)}
                    placeholder="e.g. 012-3456789"
                    style={{ width: '100%', minHeight: 42, padding: '8px 12px', borderRadius: 10, border: '1px solid var(--line)', fontSize: 15 }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13.5, fontWeight: 700, marginBottom: 4 }}>
                  Company Address
                </label>
                <input
                  value={profAddress}
                  onChange={(e) => setProfAddress(e.target.value)}
                  placeholder="Optional"
                  style={{ width: '100%', minHeight: 42, padding: '8px 12px', borderRadius: 10, border: '1px solid var(--line)', fontSize: 15 }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13.5, fontWeight: 700, marginBottom: 4 }}>
                  Company Logo (PNG, JPEG, or WebP)
                </label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => setProfLogoFile(e.target.files?.[0] ?? null)}
                  style={{ width: '100%', fontSize: 14 }}
                />
              </div>
            </div>

            {profError ? (
              <div role="alert" style={{ padding: '10px 12px', borderRadius: 8, background: 'var(--red-soft)', color: '#991b1b', fontSize: 13.5, fontWeight: 600 }}>
                {profError}
              </div>
            ) : null}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 4 }}>
              {profile?.completed ? (
                <button
                  type="button"
                  onClick={() => setProfileModalOpen(false)}
                  style={{ minHeight: 42, padding: '0 16px', borderRadius: 10, border: '1px solid var(--line)', background: '#ffffff', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
                >
                  Cancel
                </button>
              ) : null}
              <button
                type="submit"
                disabled={profSaving}
                style={{ minHeight: 42, padding: '0 18px', borderRadius: 10, border: 'none', background: '#1769ff', color: '#ffffff', fontWeight: 800, fontSize: 14.5, cursor: 'pointer' }}
              >
                {profSaving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
