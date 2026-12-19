'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  MACHINE_CATEGORIES,
  MACHINE_TYPE_PRESETS,
  type MachineCategoryValue,
  type SerializedMachine,
} from '@/lib/machinery-validation';
import { EXTRA_PHOTO_SLOTS, MULTI_DOC_SLOTS } from '@/lib/machinery-slots';

interface MachineryFormModalProps {
  machine: SerializedMachine | null;
  defaultCategory: MachineCategoryValue;
  organisations: Array<{ id: string; name: string }>;
  defaultOrgId: string;
  sites: Array<{ id: string; orgId: string; name: string }>;
  isStaff: boolean;
  onClose: () => void;
  onSaved: () => Promise<void>;
}

const inputStyle = {
  width: '100%',
  minHeight: 46,
  padding: '10px 14px',
  borderRadius: 10,
  border: '1px solid var(--line)',
  fontSize: 16,
  background: '#ffffff',
  color: 'var(--text)',
};

const labelStyle = {
  display: 'block',
  fontWeight: 600,
  fontSize: 16,
  marginBottom: 6,
};

export function MachineryFormModal({
  machine,
  defaultCategory,
  organisations,
  defaultOrgId,
  sites,
  isStaff,
  onClose,
  onSaved,
}: MachineryFormModalProps) {
  const isEdit = Boolean(machine);

  const [orgId, setOrgId] = useState(machine?.orgId ?? defaultOrgId);
  const [category, setCategory] = useState<MachineCategoryValue>(
    machine?.category ?? defaultCategory
  );
  const [machineType, setMachineType] = useState(machine?.machineType ?? '');
  const [name, setName] = useState(machine?.name ?? '');
  const [registrationNo, setRegistrationNo] = useState(machine?.registrationNo ?? '');
  const [serialNo, setSerialNo] = useState(machine?.serialNo ?? '');
  const [siteMode, setSiteMode] = useState<'existing' | 'new'>('existing');
  const [siteId, setSiteId] = useState(machine?.siteId ?? '');
  const [newSiteName, setNewSiteName] = useState('');
  const [maker, setMaker] = useState(machine?.maker ?? '');
  const [model, setModel] = useState(machine?.model ?? '');
  const [manufactureYear, setManufactureYear] = useState(
    machine?.manufactureYear ? String(machine.manufactureYear) : ''
  );
  const [capacityOrPressure, setCapacityOrPressure] = useState(
    machine?.capacityOrPressure ?? ''
  );
  const [cfExpiryDate, setCfExpiryDate] = useState(machine?.cfExpiryDate ?? '');
  const [inUse, setInUse] = useState(machine?.inUse ?? true);
  const [notes, setNotes] = useState(machine?.notes ?? '');

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [extraPhotos, setExtraPhotos] = useState<Record<string, File | null>>({});
  const [multiDocs, setMultiDocs] = useState<Record<string, File[]>>({});

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const orgSites = useMemo(
    () => sites.filter((s) => !orgId || s.orgId === orgId),
    [sites, orgId]
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const formData = new FormData();
      if (!isEdit && isStaff) formData.set('orgId', orgId);
      formData.set('category', category);
      formData.set('machineType', machineType);
      formData.set('name', name);
      formData.set('registrationNo', registrationNo);
      formData.set('serialNo', serialNo);

      if (siteMode === 'new' && newSiteName.trim()) {
        formData.set('newSiteName', newSiteName.trim());
      } else {
        formData.set('siteId', siteId);
      }

      formData.set('maker', maker);
      formData.set('model', model);
      formData.set('manufactureYear', manufactureYear);
      formData.set('capacityOrPressure', capacityOrPressure);
      formData.set('cfExpiryDate', cfExpiryDate);
      formData.set('inUse', String(inUse));
      formData.set('notes', notes);

      if (photoFile) {
        formData.set('photo', photoFile);
      }
      for (const slot of EXTRA_PHOTO_SLOTS) {
        const f = extraPhotos[slot.key];
        if (f) formData.set(slot.key, f);
      }
      for (const slot of MULTI_DOC_SLOTS) {
        const list = multiDocs[slot.key] ?? [];
        for (const f of list) {
          formData.append(slot.key, f);
        }
      }

      const url = isEdit ? `/api/machinery/${machine!.id}` : '/api/machinery';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, { method, body: formData });
      const data = (await res.json().catch(() => ({}))) as { error?: string };

      if (!res.ok) {
        setError(data.error || 'Could not save machinery record');
        setSaving(false);
        return;
      }

      await onSaved();
    } catch {
      setError('Network error while saving machinery record');
      setSaving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEdit ? 'Edit Machinery' : 'Add Machinery'}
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
          maxWidth: 760,
          background: '#ffffff',
          borderRadius: 18,
          padding: 28,
          boxShadow: '0 24px 50px rgba(7, 28, 55, 0.28)',
          maxHeight: '92vh',
          overflowY: 'auto',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            marginBottom: 20,
          }}
        >
          <h2 style={{ margin: 0, fontSize: 24 }}>
            {isEdit ? `Edit ${machine!.registrationNo}` : 'Add Machinery'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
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

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 16 }}>
          {!isEdit && isStaff ? (
            <div>
              <label htmlFor="mach-org" style={labelStyle}>
                Client Organisation *
              </label>
              <select
                id="mach-org"
                required
                value={orgId}
                onChange={(e) => {
                  setOrgId(e.target.value);
                  setSiteId('');
                }}
                style={inputStyle}
              >
                <option value="">Select client company...</option>
                {organisations.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.name}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 14 }}>
            <div>
              <label htmlFor="mach-cat" style={labelStyle}>
                Category *
              </label>
              <select
                id="mach-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as MachineCategoryValue)}
                style={inputStyle}
              >
                {MACHINE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat].title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="mach-type" style={labelStyle}>
                Equipment Type *
              </label>
              <input
                id="mach-type"
                required
                list="mach-type-presets"
                value={machineType}
                onChange={(e) => setMachineType(e.target.value)}
                placeholder="e.g. Air Receiver"
                style={inputStyle}
              />
              <datalist id="mach-type-presets">
                {MACHINE_TYPE_PRESETS[category].map((preset) => (
                  <option key={preset} value={preset} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label htmlFor="mach-name" style={labelStyle}>
              Machinery Name *
            </label>
            <input
              id="mach-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Air Receiver Tank 1000L"
              style={inputStyle}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 14 }}>
            <div>
              <label htmlFor="mach-reg" style={labelStyle}>
                {CATEGORY_LABELS[category].regLabel} *
              </label>
              <input
                id="mach-reg"
                required
                value={registrationNo}
                onChange={(e) => setRegistrationNo(e.target.value)}
                placeholder={`e.g. ${category}-SL-1001`}
                style={inputStyle}
              />
            </div>

            <div>
              <label htmlFor="mach-serial" style={labelStyle}>
                Serial Number *
              </label>
              <input
                id="mach-serial"
                required
                value={serialNo}
                onChange={(e) => setSerialNo(e.target.value)}
                placeholder="Manufacturer serial number"
                style={inputStyle}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 14 }}>
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 6,
                }}
              >
                <label htmlFor="mach-site" style={{ ...labelStyle, marginBottom: 0 }}>
                  Location / Site
                </label>
                <button
                  type="button"
                  onClick={() => setSiteMode(siteMode === 'existing' ? 'new' : 'existing')}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--blue)',
                    fontWeight: 700,
                    fontSize: 15,
                    padding: 0,
                  }}
                >
                  {siteMode === 'existing' ? '+ New location' : 'Choose existing'}
                </button>
              </div>
              {siteMode === 'existing' ? (
                <select
                  id="mach-site"
                  value={siteId}
                  onChange={(e) => setSiteId(e.target.value)}
                  style={inputStyle}
                >
                  <option value="">No location selected</option>
                  {orgSites.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id="mach-site"
                  value={newSiteName}
                  onChange={(e) => setNewSiteName(e.target.value)}
                  placeholder="Enter new plant or site name"
                  style={inputStyle}
                />
              )}
            </div>

            <div>
              <label htmlFor="mach-expiry" style={labelStyle}>
                CF Expiry Date
              </label>
              <input
                id="mach-expiry"
                type="date"
                value={cfExpiryDate}
                onChange={(e) => setCfExpiryDate(e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 140px), 1fr))', gap: 12 }}>
            <div>
              <label htmlFor="mach-maker" style={labelStyle}>
                Maker
              </label>
              <input
                id="mach-maker"
                value={maker}
                onChange={(e) => setMaker(e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label htmlFor="mach-model" style={labelStyle}>
                Model
              </label>
              <input
                id="mach-model"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label htmlFor="mach-year" style={labelStyle}>
                Year
              </label>
              <input
                id="mach-year"
                type="number"
                min={1900}
                max={2100}
                value={manufactureYear}
                onChange={(e) => setManufactureYear(e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label htmlFor="mach-cap" style={labelStyle}>
                Capacity / Pressure
              </label>
              <input
                id="mach-cap"
                value={capacityOrPressure}
                onChange={(e) => setCapacityOrPressure(e.target.value)}
                placeholder="e.g. 10 bar"
                style={inputStyle}
              />
            </div>
          </div>

          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              minHeight: 44,
              fontSize: 16,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={inUse}
              onChange={(e) => setInUse(e.target.checked)}
              style={{ width: 20, height: 20 }}
            />
            <span>Equipment is currently in use</span>
          </label>

          <div>
            <label htmlFor="mach-photo" style={labelStyle}>
              Machinery Photo (PNG, JPEG, or WebP, max 20 MB)
            </label>
            <input
              id="mach-photo"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
              style={{ ...inputStyle, paddingTop: 9 }}
            />
          </div>

          {/* 3 Extra Photo Slots: Before, Safety Valve, Pressure Gauge */}
          <div
            style={{
              border: '1px solid var(--line)',
              borderRadius: 12,
              padding: 16,
              background: '#f8fafc',
              display: 'grid',
              gap: 12,
            }}
          >
            <strong style={{ fontSize: 16 }}>Inspection &amp; Component Photos (PNG, JPEG, or WebP)</strong>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
              {EXTRA_PHOTO_SLOTS.map((slot) => (
                <div key={slot.key}>
                  <label htmlFor={`mach-${slot.key}`} style={{ ...labelStyle, fontSize: 14 }}>
                    {slot.label}
                  </label>
                  <input
                    id={`mach-${slot.key}`}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) =>
                      setExtraPhotos((prev) => ({
                        ...prev,
                        [slot.key]: e.target.files?.[0] ?? null,
                      }))
                    }
                    style={{ ...inputStyle, minHeight: 42, fontSize: 13.5, paddingTop: 8 }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 8 Multi-File Document Upload Slots */}
          <div
            style={{
              border: '1px solid var(--line)',
              borderRadius: 12,
              padding: 16,
              background: '#f8fafc',
              display: 'grid',
              gap: 12,
            }}
          >
            <div>
              <strong style={{ fontSize: 16 }}>Equipment Documents — 8 Slots (Multiple Files Supported)</strong>
              <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                You can select one or multiple PDF / image files for each document category.
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
              {MULTI_DOC_SLOTS.map((slot) => {
                const selected = multiDocs[slot.key] ?? [];
                return (
                  <div
                    key={slot.key}
                    style={{
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: 10,
                      padding: 10,
                      display: 'grid',
                      gap: 6,
                    }}
                  >
                    <label htmlFor={`mach-${slot.key}`} style={{ fontWeight: 700, fontSize: 13.5, color: '#0f172a' }}>
                      {slot.label}
                    </label>
                    <input
                      id={`mach-${slot.key}`}
                      type="file"
                      multiple
                      accept="application/pdf,image/png,image/jpeg,image/webp"
                      onChange={(e) => {
                        const list = e.target.files ? Array.from(e.target.files) : [];
                        setMultiDocs((prev) => ({ ...prev, [slot.key]: list }));
                      }}
                      style={{ fontSize: 13 }}
                    />
                    {selected.length > 0 ? (
                      <div style={{ fontSize: 12, color: '#1769ff', fontWeight: 600 }}>
                        {selected.length} file{selected.length > 1 ? 's' : ''} selected:{' '}
                        {selected.map((f) => f.name).join(', ')}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="mach-notes" style={labelStyle}>
              Notes
            </label>
            <textarea
              id="mach-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              style={{ ...inputStyle, minHeight: 72, resize: 'vertical' }}
            />
          </div>

          {error ? (
            <div
              role="alert"
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                background: 'var(--red-soft)',
                color: '#991b1b',
                fontSize: 15,
                fontWeight: 600,
              }}
            >
              {error}
            </div>
          ) : null}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 6 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                minHeight: 46,
                padding: '0 20px',
                borderRadius: 10,
                border: '1px solid var(--line)',
                background: '#ffffff',
                fontWeight: 700,
                fontSize: 16,
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              style={{
                minHeight: 46,
                padding: '0 22px',
                borderRadius: 10,
                border: 'none',
                background: 'var(--blue)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: 16,
                opacity: saving ? 0.7 : 1,
              }}
            >
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Save Machinery'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
