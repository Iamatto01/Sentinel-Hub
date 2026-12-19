'use client';

import { useState, type FormEvent } from 'react';
import { Cog, ExternalLink, Trash2, Upload, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  DOC_KIND_LABELS,
  MACHINE_DOC_KINDS,
  type MachineDocKindValue,
  type SerializedMachine,
} from '@/lib/machinery-validation';
import {
  findExtraPhoto,
  findSlotDocuments,
  MULTI_DOC_SLOTS,
  stripSlotTag,
} from '@/lib/machinery-slots';

interface MachineryDetailModalProps {
  machine: SerializedMachine;
  canDelete: boolean;
  onClose: () => void;
  onEdit: () => void;
  onUpdated: () => Promise<void>;
  onDeleted: () => Promise<void>;
}

const inputStyle = {
  width: '100%',
  minHeight: 44,
  padding: '8px 12px',
  borderRadius: 10,
  border: '1px solid var(--line)',
  fontSize: 16,
  background: '#ffffff',
  color: 'var(--text)',
};

export function MachineryDetailModal({
  machine,
  canDelete,
  onClose,
  onEdit,
  onUpdated,
  onDeleted,
}: MachineryDetailModalProps) {
  const [docKind, setDocKind] = useState<MachineDocKindValue>('CF');
  const [docTitle, setDocTitle] = useState('');
  const [issuedDate, setIssuedDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [docFile, setDocFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const [confirmDeleteMachine, setConfirmDeleteMachine] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleUploadDocument(e: FormEvent) {
    e.preventDefault();
    if (!docFile) {
      setError('Choose a PDF or image file first');
      return;
    }

    setError(null);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.set('kind', docKind);
      formData.set('title', docTitle.trim() || docFile.name);
      if (issuedDate) formData.set('issuedDate', issuedDate);
      if (expiryDate) formData.set('expiryDate', expiryDate);
      formData.set('file', docFile);

      const res = await fetch(`/api/machinery/${machine.id}/documents`, {
        method: 'POST',
        body: formData,
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Could not upload document');
        setUploading(false);
        return;
      }

      setDocTitle('');
      setIssuedDate('');
      setExpiryDate('');
      setDocFile(null);
      await onUpdated();
    } catch {
      setError('Network error while uploading document');
    } finally {
      setUploading(false);
    }
  }

  async function handleDeleteDocument(docId: string) {
    setError(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/machinery/${machine.id}/documents/${docId}`, {
        method: 'DELETE',
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Could not delete document');
        return;
      }
      await onUpdated();
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteMachine() {
    setError(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/machinery/${machine.id}`, { method: 'DELETE' });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Could not delete machinery record');
        setBusy(false);
        return;
      }
      await onDeleted();
    } catch {
      setError('Network error while deleting machinery record');
      setBusy(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Details for ${machine.name}`}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        background: 'rgba(7, 28, 55, 0.55)',
        display: 'grid',
        placeItems: 'center',
        padding: 20,
        overflowY: 'auto',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 1120,
          background: '#ffffff',
          borderRadius: 18,
          padding: 28,
          boxShadow: '0 24px 50px rgba(7, 28, 55, 0.28)',
          maxHeight: '92vh',
          overflowY: 'auto',
          display: 'grid',
          gap: 22,
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 14,
          }}
        >
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--blue)' }}>
              {CATEGORY_LABELS[machine.category].title} · {machine.registrationNo}
            </div>
            <h2 style={{ margin: '4px 0 4px', fontSize: 26 }}>{machine.name}</h2>
            <div style={{ color: 'var(--muted)', fontSize: 16 }}>
              {machine.machineType} · {machine.siteName ?? 'No location assigned'}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              onClick={onEdit}
              style={{
                minHeight: 44,
                padding: '0 16px',
                borderRadius: 10,
                border: '1px solid var(--blue)',
                background: '#ffffff',
                color: 'var(--blue)',
                fontWeight: 700,
                fontSize: 15,
              }}
            >
              Edit
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close details"
              style={{
                minWidth: 44,
                minHeight: 44,
                borderRadius: 10,
                border: '1px solid var(--line)',
                background: '#ffffff',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* 4-Column Visual Machinery Detail Showcase */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 18,
            alignItems: 'start',
          }}
        >
          {/* Column 1: Main Photo + Specs + Quick Docs */}
          <div style={{ display: 'grid', gap: 12 }}>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--muted)' }}>
              {machine.category} no: <span style={{ color: 'var(--text)' }}>{machine.registrationNo}</span>
            </div>
            <div
              style={{
                position: 'relative',
                height: 200,
                borderRadius: 14,
                border: '1px solid var(--line)',
                background: '#f3f6fb',
                overflow: 'hidden',
                display: 'grid',
                placeItems: 'center',
                boxShadow: '0 8px 20px rgba(15, 23, 42, 0.08)',
              }}
            >
              {machine.photoUrl ? (
                <img
                  src={machine.photoUrl}
                  alt={machine.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <div style={{ textAlign: 'center', color: 'var(--muted)', padding: 14 }}>
                  <Cog size={42} />
                  <div style={{ marginTop: 8, fontSize: 14 }}>No photo uploaded</div>
                </div>
              )}
              <div
                style={{
                  position: 'absolute',
                  left: 10,
                  right: 10,
                  bottom: 10,
                  padding: '6px 10px',
                  borderRadius: 8,
                  background: 'rgba(255, 255, 255, 0.94)',
                  color: '#0f172a',
                  fontWeight: 800,
                  fontSize: 14,
                  textAlign: 'center',
                  boxShadow: '0 4px 10px rgba(15, 23, 42, 0.14)',
                }}
              >
                {machine.name}
              </div>
            </div>

            <div style={{ display: 'grid', gap: 4, fontSize: 13.5, color: '#334155' }}>
              <div><strong>{machine.category} no:</strong> {machine.registrationNo}</div>
              <div><strong>S/N:</strong> {machine.serialNo}</div>
              <div><strong>MAWP / Capacity:</strong> {machine.capacityOrPressure ?? '—'}</div>
              <div><strong>Manufacturer:</strong> {machine.maker ?? '—'}</div>
              <div><strong>Model:</strong> {machine.model ?? '—'}</div>
              <div><strong>Year:</strong> {machine.manufactureYear ?? '—'}</div>
            </div>

            <div style={{ display: 'grid', gap: 6 }}>
              {MULTI_DOC_SLOTS.slice(0, 4).map((slot) => {
                const docs = findSlotDocuments(machine.documents, slot);
                if (docs.length === 1) {
                  return (
                    <a
                      key={slot.key}
                      href={docs[0].downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '6px 10px',
                        borderRadius: 8,
                        border: '1px solid #cbd5e1',
                        background: '#ffffff',
                        color: '#1769ff',
                        fontSize: 12.5,
                        fontWeight: 700,
                        textDecoration: 'none',
                      }}
                    >
                      <span>{slot.label}</span>
                      <ExternalLink size={13} />
                    </a>
                  );
                }
                if (docs.length > 1) {
                  return (
                    <div
                      key={slot.key}
                      style={{
                        padding: '6px 10px',
                        borderRadius: 8,
                        border: '1px solid #bfdbfe',
                        background: '#eff6ff',
                        display: 'grid',
                        gap: 4,
                      }}
                    >
                      <div style={{ fontSize: 12, fontWeight: 800, color: '#1d4ed8' }}>
                        {slot.label} ({docs.length})
                      </div>
                      {docs.map((d) => (
                        <a
                          key={d.id}
                          href={d.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            fontSize: 12,
                            color: '#1769ff',
                            textDecoration: 'none',
                          }}
                        >
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {stripSlotTag(d.title)}
                          </span>
                          <ExternalLink size={12} style={{ flexShrink: 0, marginLeft: 6 }} />
                        </a>
                      ))}
                    </div>
                  );
                }
                return (
                  <button
                    key={slot.key}
                    type="button"
                    onClick={() => setDocKind(slot.kind)}
                    style={{
                      textAlign: 'left',
                      padding: '6px 10px',
                      borderRadius: 8,
                      border: '1px solid #e2e8f0',
                      background: '#f8fafc',
                      color: '#64748b',
                      fontSize: 12.5,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {slot.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Column 2: Location, Before Photo & Service / UTTM Reports */}
          {(() => {
            const beforePhoto = findExtraPhoto(machine.documents, '[PHOTO:BEFORE]');
            const serviceDocs = findSlotDocuments(machine.documents, MULTI_DOC_SLOTS[4]);
            const uttmDocs = findSlotDocuments(machine.documents, MULTI_DOC_SLOTS[5]);
            return (
              <div style={{ display: 'grid', gap: 12 }}>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--muted)' }}>
                  Location: <span style={{ color: 'var(--text)' }}>{machine.siteName ?? '—'}</span>
                </div>
                <div
                  style={{
                    position: 'relative',
                    height: 200,
                    borderRadius: 14,
                    border: '1px solid #e2e8f0',
                    background: '#ffffff',
                    boxShadow: '0 6px 18px rgba(15, 23, 42, 0.05)',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    textAlign: 'center',
                  }}
                >
                  {beforePhoto ? (
                    <img
                      src={beforePhoto.downloadUrl}
                      alt="Before service"
                      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <Cog size={36} color="#94a3b8" style={{ marginBottom: 'auto', marginTop: 62 }} />
                  )}
                  <div
                    style={{
                      position: 'relative',
                      width: 'calc(100% - 20px)',
                      marginBottom: 10,
                      padding: '5px 10px',
                      borderRadius: 8,
                      background: 'rgba(255, 255, 255, 0.92)',
                      fontWeight: 700,
                      fontSize: 14.5,
                      color: '#0f172a',
                    }}
                  >
                    Before
                  </div>
                </div>
                <div style={{ display: 'grid', gap: 4, fontSize: 13.5, color: '#334155' }}>
                  <div><strong>Status:</strong> {machine.inUse ? 'In Use' : 'Not in Use'}</div>
                  <div><strong>CF Expiry:</strong> {machine.cfExpiryDate ?? 'Not set'}</div>
                </div>
                <div style={{ display: 'grid', gap: 8 }}>
                  {[
                    { label: 'Service report', docs: serviceDocs, fallback: '/portal/reports' },
                    { label: 'UTTM report', docs: uttmDocs, fallback: '/portal/reports' },
                  ].map((item) =>
                    item.docs.length > 1 ? (
                      <div
                        key={item.label}
                        style={{
                          padding: '8px 10px',
                          borderRadius: 8,
                          border: '1px solid #bfdbfe',
                          background: '#eff6ff',
                          display: 'grid',
                          gap: 4,
                        }}
                      >
                        <div style={{ fontSize: 12.5, fontWeight: 800, color: '#1d4ed8' }}>
                          {item.label} ({item.docs.length})
                        </div>
                        {item.docs.map((d) => (
                          <a
                            key={d.id}
                            href={d.downloadUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ fontSize: 12, color: '#1769ff', textDecoration: 'none' }}
                          >
                            {stripSlotTag(d.title)}
                          </a>
                        ))}
                      </div>
                    ) : (
                      <a
                        key={item.label}
                        href={item.docs[0]?.downloadUrl || item.fallback}
                        target={item.docs[0] ? '_blank' : undefined}
                        rel="noopener noreferrer"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 6,
                          minHeight: 38,
                          padding: '6px 12px',
                          borderRadius: 8,
                          border: '1px solid #cbd5e1',
                          background: '#ffffff',
                          color: '#0f172a',
                          fontSize: 13,
                          fontWeight: 700,
                          textDecoration: 'none',
                        }}
                      >
                        <Cog size={14} color="#1769ff" />
                        <span>{item.label}</span>
                      </a>
                    )
                  )}
                </div>
              </div>
            );
          })()}

          {/* Column 3: Safety Valve */}
          {(() => {
            const svPhoto = findExtraPhoto(machine.documents, '[PHOTO:SV]');
            const svDocs = findSlotDocuments(machine.documents, MULTI_DOC_SLOTS[6]);
            return (
              <div style={{ display: 'grid', gap: 12 }}>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: 'transparent', userSelect: 'none' }}>
                  &nbsp;
                </div>
                <div
                  style={{
                    position: 'relative',
                    height: 200,
                    borderRadius: 14,
                    border: '1px solid #e2e8f0',
                    background: '#ffffff',
                    boxShadow: '0 6px 18px rgba(15, 23, 42, 0.05)',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    textAlign: 'center',
                  }}
                >
                  {svPhoto ? (
                    <img
                      src={svPhoto.downloadUrl}
                      alt="Safety valve"
                      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <Cog size={36} color="#94a3b8" style={{ marginBottom: 'auto', marginTop: 62 }} />
                  )}
                  <div
                    style={{
                      position: 'relative',
                      width: 'calc(100% - 20px)',
                      marginBottom: 10,
                      padding: '5px 10px',
                      borderRadius: 8,
                      background: 'rgba(255, 255, 255, 0.92)',
                      fontWeight: 700,
                      fontSize: 14.5,
                      color: '#0f172a',
                    }}
                  >
                    Safety valve
                  </div>
                </div>
                <div style={{ display: 'grid', gap: 4, fontSize: 13.5, color: '#334155' }}>
                  <div><strong>Set pressure:</strong> {machine.capacityOrPressure ?? '—'}</div>
                  <div><strong>Calibrated date:</strong> {svDocs[0]?.issuedDate ?? '—'}</div>
                </div>
                {svDocs.length > 1 ? (
                  <div
                    style={{
                      padding: '8px 10px',
                      borderRadius: 8,
                      border: '1px solid #bfdbfe',
                      background: '#eff6ff',
                      display: 'grid',
                      gap: 4,
                    }}
                  >
                    <div style={{ fontSize: 12.5, fontWeight: 800, color: '#1d4ed8' }}>
                      SV calibration ({svDocs.length})
                    </div>
                    {svDocs.map((d) => (
                      <a
                        key={d.id}
                        href={d.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ fontSize: 12, color: '#1769ff', textDecoration: 'none' }}
                      >
                        {stripSlotTag(d.title)}
                      </a>
                    ))}
                  </div>
                ) : (
                  <a
                    href={svDocs[0]?.downloadUrl || '/portal/calibration'}
                    target={svDocs[0] ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      minHeight: 38,
                      padding: '6px 12px',
                      borderRadius: 8,
                      border: '1px solid #cbd5e1',
                      background: '#ffffff',
                      color: '#0f172a',
                      fontSize: 13,
                      fontWeight: 700,
                      textDecoration: 'none',
                    }}
                  >
                    <Cog size={14} color="#1769ff" />
                    <span>SV calibration certificate</span>
                  </a>
                )}
              </div>
            );
          })()}

          {/* Column 4: Pressure Gauge */}
          {(() => {
            const pgPhoto = findExtraPhoto(machine.documents, '[PHOTO:PG]');
            const pgDocs = findSlotDocuments(machine.documents, MULTI_DOC_SLOTS[7]);
            return (
              <div style={{ display: 'grid', gap: 12 }}>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: 'transparent', userSelect: 'none' }}>
                  &nbsp;
                </div>
                <div
                  style={{
                    position: 'relative',
                    height: 200,
                    borderRadius: 14,
                    border: '1px solid #e2e8f0',
                    background: '#ffffff',
                    boxShadow: '0 6px 18px rgba(15, 23, 42, 0.05)',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    textAlign: 'center',
                  }}
                >
                  {pgPhoto ? (
                    <img
                      src={pgPhoto.downloadUrl}
                      alt="Pressure gauge"
                      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <Cog size={36} color="#94a3b8" style={{ marginBottom: 'auto', marginTop: 62 }} />
                  )}
                  <div
                    style={{
                      position: 'relative',
                      width: 'calc(100% - 20px)',
                      marginBottom: 10,
                      padding: '5px 10px',
                      borderRadius: 8,
                      background: 'rgba(255, 255, 255, 0.92)',
                      fontWeight: 700,
                      fontSize: 14.5,
                      color: '#0f172a',
                    }}
                  >
                    Pressure gauge
                  </div>
                </div>
                <div style={{ display: 'grid', gap: 4, fontSize: 13.5, color: '#334155' }}>
                  <div><strong>Range / Type:</strong> {machine.model ?? '—'}</div>
                  <div><strong>Calibrated date:</strong> {pgDocs[0]?.issuedDate ?? '—'}</div>
                </div>
                {pgDocs.length > 1 ? (
                  <div
                    style={{
                      padding: '8px 10px',
                      borderRadius: 8,
                      border: '1px solid #bfdbfe',
                      background: '#eff6ff',
                      display: 'grid',
                      gap: 4,
                    }}
                  >
                    <div style={{ fontSize: 12.5, fontWeight: 800, color: '#1d4ed8' }}>
                      PG calibration ({pgDocs.length})
                    </div>
                    {pgDocs.map((d) => (
                      <a
                        key={d.id}
                        href={d.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ fontSize: 12, color: '#1769ff', textDecoration: 'none' }}
                      >
                        {stripSlotTag(d.title)}
                      </a>
                    ))}
                  </div>
                ) : (
                  <a
                    href={pgDocs[0]?.downloadUrl || '/portal/calibration'}
                    target={pgDocs[0] ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      minHeight: 38,
                      padding: '6px 12px',
                      borderRadius: 8,
                      border: '1px solid #cbd5e1',
                      background: '#ffffff',
                      color: '#0f172a',
                      fontSize: 13,
                      fontWeight: 700,
                      textDecoration: 'none',
                    }}
                  >
                    <Cog size={14} color="#1769ff" />
                    <span>PG calibration certificate</span>
                  </a>
                )}
              </div>
            );
          })()}
        </div>

        {machine.notes ? (
          <div
            style={{
              padding: 14,
              borderRadius: 12,
              background: '#f8fafc',
              border: '1px solid var(--line)',
              fontSize: 15,
            }}
          >
            <strong>Notes:</strong> {machine.notes}
          </div>
        ) : null}

        {/* 7 Document Categories */}
        <section style={{ display: 'grid', gap: 12 }}>
          <h3 style={{ margin: 0, fontSize: 20 }}>Equipment Documents (7 Categories)</h3>

          <div style={{ display: 'grid', gap: 10 }}>
            {MACHINE_DOC_KINDS.map((kind) => {
              const docsInKind = machine.documents.filter((d) => d.kind === kind);
              return (
                <div
                  key={kind}
                  style={{
                    border: '1px solid var(--line)',
                    borderRadius: 12,
                    padding: 14,
                    background: docsInKind.length > 0 ? '#ffffff' : '#fafbfd',
                    display: 'grid',
                    gap: 8,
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
                    <strong style={{ fontSize: 16 }}>{DOC_KIND_LABELS[kind]}</strong>
                    <button
                      type="button"
                      onClick={() => setDocKind(kind)}
                      style={{
                        minHeight: 38,
                        padding: '0 12px',
                        borderRadius: 8,
                        border: '1px solid var(--line)',
                        background: '#ffffff',
                        fontSize: 14,
                        fontWeight: 600,
                        color: 'var(--blue)',
                      }}
                    >
                      + Attach here
                    </button>
                  </div>

                  {docsInKind.length === 0 ? (
                    <div style={{ color: 'var(--muted)', fontSize: 15 }}>No file uploaded</div>
                  ) : (
                    <div style={{ display: 'grid', gap: 8 }}>
                      {docsInKind.map((doc) => (
                        <div
                          key={doc.id}
                          style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 10,
                            padding: '8px 12px',
                            borderRadius: 10,
                            background: '#f5f8fd',
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 15 }}>{doc.title}</div>
                            <div style={{ fontSize: 14, color: 'var(--muted)' }}>
                              {doc.originalName} · {Math.max(1, Math.round(doc.sizeBytes / 1024))} KB
                              {doc.expiryDate ? ` · Expires ${doc.expiryDate}` : ''}
                            </div>
                          </div>

                          <div style={{ display: 'flex', gap: 8 }}>
                            <a
                              href={doc.downloadUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 6,
                                minHeight: 44,
                                padding: '0 14px',
                                borderRadius: 8,
                                background: 'var(--blue)',
                                color: '#ffffff',
                                fontWeight: 700,
                                fontSize: 15,
                              }}
                            >
                              <span>View</span>
                              <ExternalLink size={16} />
                            </a>

                            {canDelete ? (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleDeleteDocument(doc.id)}
                                aria-label={`Delete ${doc.title}`}
                                style={{
                                  minWidth: 44,
                                  minHeight: 44,
                                  borderRadius: 8,
                                  border: '1px solid #fecaca',
                                  background: '#ffffff',
                                  color: 'var(--red)',
                                  display: 'grid',
                                  placeItems: 'center',
                                }}
                              >
                                <Trash2 size={17} />
                              </button>
                            ) : null}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Inline Upload Form */}
        <form
          onSubmit={handleUploadDocument}
          style={{
            border: '1px solid var(--line)',
            borderRadius: 14,
            padding: 18,
            background: '#f8fafc',
            display: 'grid',
            gap: 12,
          }}
        >
          <strong style={{ fontSize: 17 }}>Upload Document</strong>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label htmlFor="up-kind" style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                Category
              </label>
              <select
                id="up-kind"
                value={docKind}
                onChange={(e) => setDocKind(e.target.value as MachineDocKindValue)}
                style={inputStyle}
              >
                {MACHINE_DOC_KINDS.map((kind) => (
                  <option key={kind} value={kind}>
                    {DOC_KIND_LABELS[kind]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="up-title" style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                Document Title
              </label>
              <input
                id="up-title"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder="e.g. DOSH Inspection Report 2026"
                style={inputStyle}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.3fr', gap: 12 }}>
            <div>
              <label htmlFor="up-issued" style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                Issued Date
              </label>
              <input
                id="up-issued"
                type="date"
                value={issuedDate}
                onChange={(e) => setIssuedDate(e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label htmlFor="up-exp" style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                Expiry Date
              </label>
              <input
                id="up-exp"
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label htmlFor="up-file" style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                PDF or Image (max 20 MB)
              </label>
              <input
                id="up-file"
                type="file"
                accept="application/pdf,image/png,image/jpeg,image/webp"
                onChange={(e) => setDocFile(e.target.files?.[0] ?? null)}
                style={{ ...inputStyle, paddingTop: 7 }}
              />
            </div>
          </div>

          {error ? (
            <div
              role="alert"
              style={{
                padding: '10px 14px',
                borderRadius: 10,
                background: 'var(--red-soft)',
                color: '#991b1b',
                fontWeight: 600,
                fontSize: 15,
              }}
            >
              {error}
            </div>
          ) : null}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            {canDelete ? (
              confirmDeleteMachine ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--red)' }}>
                    Delete this machine?
                  </span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleDeleteMachine}
                    style={{
                      minHeight: 44,
                      padding: '0 14px',
                      borderRadius: 8,
                      border: 'none',
                      background: 'var(--red)',
                      color: '#ffffff',
                      fontWeight: 700,
                    }}
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteMachine(false)}
                    style={{
                      minHeight: 44,
                      padding: '0 14px',
                      borderRadius: 8,
                      border: '1px solid var(--line)',
                      background: '#ffffff',
                      fontWeight: 600,
                    }}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteMachine(true)}
                  style={{
                    minHeight: 44,
                    padding: '0 14px',
                    borderRadius: 10,
                    border: '1px solid #fecaca',
                    background: '#ffffff',
                    color: 'var(--red)',
                    fontWeight: 700,
                    fontSize: 15,
                  }}
                >
                  Delete Machinery
                </button>
              )
            ) : (
              <span />
            )}

            <button
              type="submit"
              disabled={uploading}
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
                opacity: uploading ? 0.7 : 1,
              }}
            >
              <Upload size={18} />
              <span>{uploading ? 'Uploading...' : 'Upload Document'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
