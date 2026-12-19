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
          maxWidth: 860,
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

        {/* Photo + Specs */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(200px, 240px) minmax(0, 1fr)',
            gap: 20,
            alignItems: 'start',
          }}
        >
          <div
            style={{
              height: 200,
              borderRadius: 14,
              border: '1px solid var(--line)',
              background: '#f3f6fb',
              overflow: 'hidden',
              display: 'grid',
              placeItems: 'center',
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
                <Cog size={40} />
                <div style={{ marginTop: 8, fontSize: 15 }}>No photo uploaded</div>
              </div>
            )}
          </div>

          <dl
            style={{
              margin: 0,
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: '12px 18px',
              fontSize: 15,
            }}
          >
            {[
              ['Registration No.', machine.registrationNo],
              ['Serial No.', machine.serialNo],
              ['Maker', machine.maker ?? '—'],
              ['Model', machine.model ?? '—'],
              ['Year', machine.manufactureYear ?? '—'],
              ['Capacity / Pressure', machine.capacityOrPressure ?? '—'],
              ['CF Expiry Date', machine.cfExpiryDate ?? 'Not set'],
              ['Status', machine.inUse ? 'In Use' : 'Not in Use'],
            ].map(([label, val]) => (
              <div key={String(label)}>
                <dt style={{ color: 'var(--muted)', fontSize: 14 }}>{label}</dt>
                <dd style={{ margin: '2px 0 0', fontWeight: 700, fontSize: 16 }}>{val}</dd>
              </div>
            ))}
          </dl>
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
