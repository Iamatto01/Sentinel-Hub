'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { MessageCircle, Plus, Printer, Trash2, X } from 'lucide-react';
import type { SerializedContact, SerializedRfq } from '@/lib/v5-rfq-server';
import {
  calculateRfqFinancials,
  createDefaultRfqDetails,
  formatWhatsAppUrl,
  RFQ_STAGES,
  V5_INTRODUCERS,
  V5_JOB_CODES,
  V5_JOB_STATUSES,
  V5_OPEN_BY,
  V5_PRIORITIES,
  V5_SOURCES,
  V5_STATES,
  V5_TEAMWORK_MEMBERS,
  type RfqDetails,
  type RfqLineItem,
  type RfqStageValue,
} from '@/lib/v5-rfq';

interface RfqSheetModalProps {
  rfq: SerializedRfq | null;
  prefill: SerializedRfq | null;
  defaultStage: RfqStageValue;
  contacts: SerializedContact[];
  onClose: () => void;
  onSaved: () => Promise<void>;
}

const formatRm = (n: number) =>
  `RM ${n.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const inputStyle = {
  width: '100%',
  minHeight: 42,
  padding: '6px 10px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  fontSize: 15,
  background: '#ffffff',
  color: 'var(--text)',
};

const labelStyle = {
  display: 'block',
  fontSize: 13.5,
  fontWeight: 700,
  color: 'var(--muted)',
  marginBottom: 4,
};

export function RfqSheetModal({
  rfq,
  prefill,
  defaultStage,
  contacts,
  onClose,
  onSaved,
}: RfqSheetModalProps) {
  const sourceRecord = rfq ?? prefill;
  const isEdit = Boolean(rfq?.id);

  const [rfqNo, setRfqNo] = useState(sourceRecord?.rfqNo ?? '');
  const [stage, setStage] = useState<RfqStageValue>(sourceRecord?.stage ?? defaultStage);
  const [clientName, setClientName] = useState(sourceRecord?.clientName ?? '');
  const [jobCode, setJobCode] = useState(sourceRecord?.jobCode ?? 'DOSH');
  const [jobTitle, setJobTitle] = useState(sourceRecord?.jobTitle ?? '');
  const [location, setLocation] = useState(sourceRecord?.location ?? '');
  const [stateName, setStateName] = useState(sourceRecord?.state ?? '');
  const [personInCharge, setPersonInCharge] = useState(sourceRecord?.personInCharge ?? '');
  const [contactNumber, setContactNumber] = useState(sourceRecord?.contactNumber ?? '');
  const [email, setEmail] = useState(sourceRecord?.email ?? '');
  const [introducer, setIntroducer] = useState(sourceRecord?.introducer ?? '-');
  const [source, setSource] = useState(sourceRecord?.source ?? 'TMSB');
  const [openBy, setOpenBy] = useState(sourceRecord?.openBy ?? 'Leena');
  const [jobStatus, setJobStatus] = useState(sourceRecord?.jobStatus ?? 'NEW TASK');
  const [priority, setPriority] = useState(sourceRecord?.priority ?? 'Low');
  const [rfqDate, setRfqDate] = useState(
    sourceRecord?.rfqDate ?? new Date().toISOString().slice(0, 10)
  );
  const [folderUrl, setFolderUrl] = useState(sourceRecord?.folderUrl ?? '');

  const [unitPmt, setUnitPmt] = useState(sourceRecord?.unitPmt ?? 0);
  const [unitPma, setUnitPma] = useState(sourceRecord?.unitPma ?? 0);
  const [unitPmd, setUnitPmd] = useState(sourceRecord?.unitPmd ?? 0);
  const [unitGeneral, setUnitGeneral] = useState(sourceRecord?.unitGeneral ?? 0);
  const [unitOther, setUnitOther] = useState(sourceRecord?.unitOther ?? 0);

  const [discountPct, setDiscountPct] = useState(
    Math.round((sourceRecord?.discountRate ?? 0) * 10000) / 100
  );
  const [depositPct, setDepositPct] = useState(
    Math.round((sourceRecord?.depositRate ?? 0) * 10000) / 100
  );
  const [paymentStatus, setPaymentStatus] = useState(sourceRecord?.paymentStatus ?? '');
  const [paymentDate, setPaymentDate] = useState(sourceRecord?.paymentDate ?? '');
  const [introducerCommPct, setIntroducerCommPct] = useState(
    Math.round((sourceRecord?.introducerCommRate ?? 0) * 10000) / 100
  );
  const [salesCommPct, setSalesCommPct] = useState(
    Math.round((sourceRecord?.salesCommRate ?? 0) * 10000) / 100
  );
  const [teamworkCommPct, setTeamworkCommPct] = useState(
    Math.round((sourceRecord?.teamworkCommRate ?? 0) * 10000) / 100
  );

  const [details, setDetails] = useState<RfqDetails>(() => {
    if (sourceRecord?.details) return sourceRecord.details;
    return createDefaultRfqDetails();
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalUnits = unitPmt + unitPma + unitPmd + unitGeneral + unitOther;

  const financials = useMemo(
    () =>
      calculateRfqFinancials({
        quoteItems: details.quoteItems,
        supplierCosts: details.supplierCosts,
        companyCosts: details.companyCosts,
        discountRate: (discountPct || 0) / 100,
        depositRate: (depositPct || 0) / 100,
        introducerCommRate: (introducerCommPct || 0) / 100,
        salesCommRate: (salesCommPct || 0) / 100,
        teamworkCommRate: (teamworkCommPct || 0) / 100,
        manualQuoteAmount: sourceRecord?.totalQuote ?? 0,
      }),
    [
      details,
      discountPct,
      depositPct,
      introducerCommPct,
      salesCommPct,
      teamworkCommPct,
      sourceRecord?.totalQuote,
    ]
  );

  function applyContactLookup(company: string) {
    setClientName(company);
    const match = contacts.find((c) => c.companyName.toLowerCase() === company.toLowerCase());
    if (match) {
      if (match.name) setPersonInCharge(match.name);
      if (match.mobileNumber) setContactNumber(match.mobileNumber);
      if (match.email) setEmail(match.email);
      if (match.location) setLocation(match.location);
      if (match.state) setStateName(match.state);
    }
  }

  function updateLineItem(
    section: 'quoteItems' | 'supplierCosts' | 'companyCosts',
    id: string,
    patch: Partial<RfqLineItem>
  ) {
    setDetails((prev) => ({
      ...prev,
      [section]: prev[section].map((row) => (row.id === id ? { ...row, ...patch } : row)),
    }));
  }

  function addLineItem(section: 'quoteItems' | 'supplierCosts' | 'companyCosts') {
    const newRow: RfqLineItem = {
      id: `${section}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      item: '',
      qty: 1,
      price: 0,
      day: 1,
      payment: '',
      date: '',
    };
    setDetails((prev) => ({
      ...prev,
      [section]: [...prev[section], newRow],
    }));
  }

  function removeLineItem(section: 'quoteItems' | 'supplierCosts' | 'companyCosts', id: string) {
    setDetails((prev) => ({
      ...prev,
      [section]: prev[section].filter((row) => row.id !== id),
    }));
  }

  function updateTextRow(
    key: 'issues' | 'progressUpdates' | 'summaryRemarks' | 'terms',
    idx: number,
    val: string
  ) {
    setDetails((prev) => ({
      ...prev,
      [key]: prev[key].map((item, i) => (i === idx ? val : item)),
    }));
  }

  async function handleSummaryImagesUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = '';
    if (files.length === 0) return;

    const toDataUrl = (file: File) =>
      new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Failed to read image'));
        reader.onload = () => {
          const img = new Image();
          img.onerror = () => reject(new Error('Invalid image'));
          img.onload = () => {
            const maxW = 960;
            const scale = img.width > maxW ? maxW / img.width : 1;
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(img.width * scale));
            canvas.height = Math.max(1, Math.round(img.height * scale));
            const ctx = canvas.getContext('2d');
            if (!ctx) return resolve(String(reader.result));
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', 0.78));
          };
          img.src = String(reader.result);
        };
        reader.readAsDataURL(file);
      });

    try {
      const urls = await Promise.all(files.slice(0, 6).map(toDataUrl));
      setDetails((prev) => ({
        ...prev,
        summaryImages: [...(prev.summaryImages ?? []), ...urls].slice(0, 10),
      }));
    } catch {
      setError('Unable to process one or more selected images.');
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        rfqNo: rfqNo.trim() || undefined,
        stage,
        clientName,
        jobCode,
        jobTitle,
        location: location || null,
        state: stateName || null,
        personInCharge: personInCharge || null,
        contactNumber: contactNumber || null,
        email: email || null,
        introducer,
        source,
        openBy,
        jobStatus,
        priority,
        rfqDate,
        folderUrl: folderUrl || null,
        unitPmt,
        unitPma,
        unitPmd,
        unitGeneral,
        unitOther,
        discountRate: (discountPct || 0) / 100,
        depositRate: (depositPct || 0) / 100,
        paymentStatus: paymentStatus || null,
        paymentDate: paymentDate || null,
        introducerCommRate: (introducerCommPct || 0) / 100,
        salesCommRate: (salesCommPct || 0) / 100,
        teamworkCommRate: (teamworkCommPct || 0) / 100,
        manualQuoteAmount: financials.quoteSubtotal,
        details,
      };

      const url = isEdit ? `/api/rfq/${rfq!.id}` : '/api/rfq';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(json.error || 'Could not save RFQ sheet');
        setSaving(false);
        return;
      }
      await onSaved();
    } catch {
      setError('Network error while saving RFQ sheet');
      setSaving(false);
    }
  }

  const waLink = formatWhatsAppUrl(contactNumber);

  function renderCostTable(
    title: string,
    section: 'supplierCosts' | 'companyCosts',
    totalAmount: number
  ) {
    const rows = details[section];
    return (
      <div
        style={{
          border: '1px solid var(--line)',
          borderRadius: 14,
          padding: 16,
          background: '#ffffff',
          display: 'grid',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, fontSize: 18 }}>{title}</h3>
          <button
            type="button"
            onClick={() => addLineItem(section)}
            style={{
              minHeight: 38,
              padding: '0 12px',
              borderRadius: 8,
              border: '1px solid var(--blue)',
              background: '#ffffff',
              color: 'var(--blue)',
              fontWeight: 700,
              fontSize: 14,
            }}
          >
            + Add Row
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--line)' }}>
                <th style={{ padding: '6px' }}>NO</th>
                <th style={{ padding: '6px', minWidth: 220 }}>ITEM</th>
                <th style={{ padding: '6px', width: 75 }}>QTY</th>
                <th style={{ padding: '6px', width: 110 }}>PRICE (RM)</th>
                <th style={{ padding: '6px', width: 75 }}>DAY</th>
                <th style={{ padding: '6px', width: 120, textAlign: 'right' }}>AMOUNT</th>
                <th style={{ padding: '6px', width: 110 }}>PAYMENT</th>
                <th style={{ padding: '6px', width: 110 }}>DATE</th>
                <th style={{ padding: '6px', width: 44 }} />
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => {
                const amt = (row.qty || 0) * (row.price || 0) * (row.day || 0);
                return (
                  <tr key={row.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '6px' }}>{row.fixed ? '#' : idx + 1}</td>
                    <td style={{ padding: '6px' }}>
                      <input
                        value={row.item}
                        onChange={(e) => updateLineItem(section, row.id, { item: e.target.value })}
                        placeholder="Item description"
                        style={inputStyle}
                      />
                    </td>
                    <td style={{ padding: '6px' }}>
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={row.qty}
                        onChange={(e) =>
                          updateLineItem(section, row.id, { qty: Number(e.target.value) || 0 })
                        }
                        style={inputStyle}
                      />
                    </td>
                    <td style={{ padding: '6px' }}>
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={row.price}
                        onChange={(e) =>
                          updateLineItem(section, row.id, { price: Number(e.target.value) || 0 })
                        }
                        style={inputStyle}
                      />
                    </td>
                    <td style={{ padding: '6px' }}>
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={row.day}
                        onChange={(e) =>
                          updateLineItem(section, row.id, { day: Number(e.target.value) || 0 })
                        }
                        style={inputStyle}
                      />
                    </td>
                    <td style={{ padding: '6px', textAlign: 'right', fontWeight: 700 }}>
                      {amt.toFixed(2)}
                    </td>
                    <td style={{ padding: '6px' }}>
                      <input
                        value={row.payment ?? ''}
                        onChange={(e) =>
                          updateLineItem(section, row.id, { payment: e.target.value })
                        }
                        placeholder="Status"
                        style={inputStyle}
                      />
                    </td>
                    <td style={{ padding: '6px' }}>
                      <input
                        value={row.date ?? ''}
                        onChange={(e) => updateLineItem(section, row.id, { date: e.target.value })}
                        placeholder="Date"
                        style={inputStyle}
                      />
                    </td>
                    <td style={{ padding: '6px' }}>
                      {!row.fixed ? (
                        <button
                          type="button"
                          onClick={() => removeLineItem(section, row.id)}
                          aria-label="Remove row"
                          style={{
                            minWidth: 36,
                            minHeight: 36,
                            borderRadius: 6,
                            border: '1px solid #fecaca',
                            background: '#ffffff',
                            color: 'var(--red)',
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div style={{ textAlign: 'right', fontWeight: 800, fontSize: 16 }}>
          {title.toUpperCase()} TOTAL: {formatRm(totalAmount)}
        </div>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEdit ? `Edit ${rfqNo}` : 'New V5 RFQ'}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        background: 'rgba(7, 28, 55, 0.62)',
        display: 'grid',
        placeItems: 'center',
        padding: 16,
        overflowY: 'auto',
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          width: '100%',
          maxWidth: 1260,
          background: '#f8fafc',
          borderRadius: 18,
          padding: 24,
          maxHeight: '94vh',
          overflowY: 'auto',
          display: 'grid',
          gap: 18,
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.35)',
        }}
      >
        {/* Top Action Bar */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            background: '#ffffff',
            border: '1px solid var(--line)',
            borderRadius: 14,
            padding: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <h2 style={{ margin: 0, fontSize: 22 }}>
              {isEdit ? `V5 RFQ Sheet — ${rfqNo}` : 'New V5 RFQ Sheet'}
            </h2>
            <select
              aria-label="RFQ Stage"
              value={stage}
              onChange={(e) => setStage(e.target.value as RfqStageValue)}
              style={{ ...inputStyle, width: 'auto', fontWeight: 700 }}
            >
              {RFQ_STAGES.map((st) => (
                <option key={st} value={st}>
                  Stage: {st}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => window.print()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                minHeight: 44,
                padding: '0 14px',
                borderRadius: 10,
                border: '1px solid var(--line)',
                background: '#ffffff',
                fontWeight: 700,
              }}
            >
              <Printer size={17} />
              <span>Print</span>
            </button>

            <button
              type="submit"
              disabled={saving}
              style={{
                minHeight: 44,
                padding: '0 22px',
                borderRadius: 10,
                border: 'none',
                background: 'var(--blue)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: 15,
              }}
            >
              {saving ? 'Saving...' : isEdit ? 'Update' : 'Save New'}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close RFQ modal"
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

        {/* Top Grid: Client Details + QUOTE & COST SUMMARY */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.4fr) minmax(300px, 0.8fr)',
            gap: 16,
          }}
        >
          {/* Left: V5 RFQ Rows 2-12 */}
          <div
            style={{
              background: '#ffffff',
              border: '1px solid var(--line)',
              borderRadius: 14,
              padding: 18,
              display: 'grid',
              gap: 12,
            }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
              <div>
                <label style={labelStyle}>RFQ ID (auto if blank)</label>
                <input
                  value={rfqNo}
                  onChange={(e) => setRfqNo(e.target.value)}
                  placeholder="RFQ-26311"
                  style={inputStyle}
                />
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={labelStyle}>Client Name * (type or pick from V5 DATABASE)</label>
                <input
                  required
                  list="v5-client-list"
                  value={clientName}
                  onChange={(e) => applyContactLookup(e.target.value)}
                  placeholder="e.g. Fedapi Sdn Bhd"
                  style={inputStyle}
                />
                <datalist id="v5-client-list">
                  {Array.from(new Set(contacts.map((c) => c.companyName))).map((name) => (
                    <option key={name} value={name} />
                  ))}
                </datalist>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
              <div>
                <label style={labelStyle}>Job Code</label>
                <select
                  value={jobCode}
                  onChange={(e) => setJobCode(e.target.value)}
                  style={inputStyle}
                >
                  {V5_JOB_CODES.map((jc) => (
                    <option key={jc} value={jc}>
                      {jc}
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={labelStyle}>Job Title</label>
                <input
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Renewal PMT PMA / Pemula / Calibration"
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
              <div>
                <label style={labelStyle}>Location</label>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>State</label>
                <select
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  style={inputStyle}
                >
                  <option value="">Select state...</option>
                  {V5_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Date</label>
                <input
                  type="date"
                  value={rfqDate}
                  onChange={(e) => setRfqDate(e.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
              <div>
                <label style={labelStyle}>Person In Charge</label>
                <input
                  value={personInCharge}
                  onChange={(e) => setPersonInCharge(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>
                  Contact Number{' '}
                  {waLink ? (
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: '#15803d', marginLeft: 6 }}
                    >
                      <MessageCircle size={13} style={{ verticalAlign: 'middle' }} /> WA
                    </a>
                  ) : null}
                </label>
                <input
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Email</label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
              <div>
                <label style={labelStyle}>Introducer</label>
                <input
                  list="v5-introducer-list"
                  value={introducer}
                  onChange={(e) => setIntroducer(e.target.value)}
                  style={inputStyle}
                />
                <datalist id="v5-introducer-list">
                  {V5_INTRODUCERS.map((i) => (
                    <option key={i} value={i} />
                  ))}
                </datalist>
              </div>
              <div>
                <label style={labelStyle}>Source</label>
                <select
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  style={{
                    ...inputStyle,
                    fontWeight: 700,
                    ...(source.toUpperCase() === 'TMSB'
                      ? { background: '#e0f2fe', color: '#0369a1', borderColor: '#7dd3fc' }
                      : {}),
                  }}
                >
                  {V5_SOURCES.map((s) => (
                    <option
                      key={s}
                      value={s}
                      style={
                        s.toUpperCase() === 'TMSB'
                          ? { background: '#e0f2fe', color: '#0369a1' }
                          : { background: '#ffffff', color: '#0f172a' }
                      }
                    >
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Open By</label>
                <select
                  value={openBy}
                  onChange={(e) => setOpenBy(e.target.value)}
                  style={{
                    ...inputStyle,
                    fontWeight: 700,
                    ...(openBy.toLowerCase() === 'leena'
                      ? { background: '#dcfce7', color: '#166534', borderColor: '#86efac' }
                      : openBy.toLowerCase() === 'shalihin'
                        ? { background: '#f3e8ff', color: '#6b21a8', borderColor: '#d8b4fe' }
                        : {}),
                  }}
                >
                  {V5_OPEN_BY.map((o) => (
                    <option
                      key={o}
                      value={o}
                      style={
                        o.toLowerCase() === 'leena'
                          ? { background: '#dcfce7', color: '#166534' }
                          : o.toLowerCase() === 'shalihin'
                            ? { background: '#f3e8ff', color: '#6b21a8' }
                            : { background: '#ffffff', color: '#0f172a' }
                      }
                    >
                      {o}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Level / Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  style={{
                    ...inputStyle,
                    fontWeight: 700,
                    ...(priority.toLowerCase() === 'low'
                      ? { background: '#dcfce7', color: '#166534', borderColor: '#86efac' }
                      : priority.toLowerCase() === 'urgent'
                        ? { background: '#fee2e2', color: '#991b1b', borderColor: '#fca5a5' }
                        : priority.toLowerCase() === 'high'
                          ? { background: '#ffedd5', color: '#9a3412', borderColor: '#fdba74' }
                          : { background: '#fef3c7', color: '#92400e', borderColor: '#fcd34d' }),
                  }}
                >
                  {V5_PRIORITIES.map((p) => (
                    <option
                      key={p}
                      value={p}
                      style={
                        p.toLowerCase() === 'low'
                          ? { background: '#dcfce7', color: '#166534' }
                          : p.toLowerCase() === 'urgent'
                            ? { background: '#fee2e2', color: '#991b1b' }
                            : p.toLowerCase() === 'high'
                              ? { background: '#ffedd5', color: '#9a3412' }
                              : { background: '#fef3c7', color: '#92400e' }
                      }
                    >
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label style={labelStyle}>Job Status</label>
                <select
                  value={jobStatus}
                  onChange={(e) => setJobStatus(e.target.value)}
                  style={inputStyle}
                >
                  {!V5_JOB_STATUSES.includes(jobStatus as (typeof V5_JOB_STATUSES)[number]) ? (
                    <option value={jobStatus}>{jobStatus}</option>
                  ) : null}
                  {V5_JOB_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Folder URL (Drive / Share)</label>
                <input
                  value={folderUrl}
                  onChange={(e) => setFolderUrl(e.target.value)}
                  placeholder="https://..."
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Machinery Units (Rows 11-12) */}
            <div
              style={{
                borderTop: '1px solid var(--line)',
                paddingTop: 12,
                display: 'grid',
                gridTemplateColumns: 'repeat(6, 1fr)',
                gap: 8,
                alignItems: 'end',
              }}
            >
              <div>
                <div style={labelStyle}>Total Unit</div>
                <div
                  style={{
                    minHeight: 42,
                    display: 'grid',
                    placeItems: 'center',
                    fontWeight: 800,
                    background: '#eff6ff',
                    borderRadius: 8,
                    color: 'var(--blue)',
                  }}
                >
                  {totalUnits}
                </div>
              </div>
              {[
                { label: 'PMT', val: unitPmt, set: setUnitPmt },
                { label: 'PMA', val: unitPma, set: setUnitPma },
                { label: 'PMD', val: unitPmd, set: setUnitPmd },
                { label: 'General', val: unitGeneral, set: setUnitGeneral },
                { label: 'Other', val: unitOther, set: setUnitOther },
              ].map((u) => (
                <div key={u.label}>
                  <label style={labelStyle}>{u.label}</label>
                  <input
                    type="number"
                    min={0}
                    value={u.val}
                    onChange={(e) => u.set(Math.max(0, Number.parseInt(e.target.value || '0', 10)))}
                    style={inputStyle}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Right: QUOTE & COST SUMMARY */}
          <div
            style={{
              background: '#ffffff',
              border: '1px solid var(--line)',
              borderRadius: 14,
              padding: 18,
              display: 'grid',
              gap: 10,
              alignContent: 'start',
            }}
          >
            <h3 style={{ margin: '0 0 6px', fontSize: 18, color: 'var(--navy)' }}>
              QUOTE &amp; COST SUMMARY
            </h3>

            {[
              { label: 'TOTAL QUOTE (-) Discount', val: formatRm(financials.totalQuote), bold: true },
              { label: 'TOTAL COST', val: formatRm(financials.totalCost), bold: false },
              {
                label: `DEPOSIT (${depositPct}%)`,
                val: formatRm(financials.depositAmount),
                bold: false,
              },
              { label: 'BALANCE', val: formatRm(financials.balanceAmount), bold: false },
              {
                label: 'TOTAL COMMISSION',
                val: formatRm(financials.totalCommission),
                bold: false,
              },
            ].map((row) => (
              <div
                key={row.label}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 15,
                  padding: '6px 0',
                  borderBottom: '1px solid #f1f5f9',
                }}
              >
                <span style={{ color: 'var(--muted)' }}>{row.label}</span>
                <strong style={{ fontWeight: row.bold ? 800 : 700 }}>{row.val}</strong>
              </div>
            ))}

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '10px 12px',
                borderRadius: 10,
                background: financials.companyNetProfit >= 0 ? 'var(--green-soft)' : 'var(--red-soft)',
                color: financials.companyNetProfit >= 0 ? '#166534' : '#991b1b',
                fontWeight: 800,
                fontSize: 17,
              }}
            >
              <span>COMPANY NET PROFIT</span>
              <span>{formatRm(financials.companyNetProfit)}</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 6 }}>
              <div>
                <label style={labelStyle}>Payment Status</label>
                <input
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value)}
                  placeholder="e.g. Deposit Paid"
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Payment Date</label>
                <input
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  placeholder="YYYY-MM-DD"
                  style={inputStyle}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ISSUE, PROGRESS & UPDATE, SUMMARY & SOLUTION, TERMS */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {[
            { key: 'issues' as const, title: 'ISSUE' },
            { key: 'progressUpdates' as const, title: 'PROGRESS & UPDATE' },
            { key: 'summaryRemarks' as const, title: 'SUMMARY & SOLUTION' },
            { key: 'terms' as const, title: 'Terms & Condition (1–5)' },
          ].map((sec) => (
            <div
              key={sec.key}
              style={{
                background: '#ffffff',
                border: '1px solid var(--line)',
                borderRadius: 14,
                padding: 16,
                display: 'grid',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 15 }}>{sec.title}</strong>
                {sec.key !== 'terms' ? (
                  <button
                    type="button"
                    onClick={() =>
                      setDetails((prev) => ({ ...prev, [sec.key]: [...prev[sec.key], ''] }))
                    }
                    style={{
                      minHeight: 32,
                      padding: '0 10px',
                      borderRadius: 6,
                      border: '1px solid var(--line)',
                      background: '#ffffff',
                      fontSize: 13,
                      fontWeight: 700,
                    }}
                  >
                    + Add Line
                  </button>
                ) : null}
              </div>
              {details[sec.key].map((line, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ fontSize: 13, color: 'var(--muted)', width: 22 }}>{i + 1}.</span>
                  <input
                    value={line}
                    onChange={(e) => updateTextRow(sec.key, i, e.target.value)}
                    style={inputStyle}
                  />
                </div>
              ))}
              {sec.key === 'summaryRemarks' ? (
                <div style={{ marginTop: 6, paddingTop: 10, borderTop: '1px dashed var(--line)', display: 'grid', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#334155' }}>
                      Summary Images ({details.summaryImages?.length ?? 0}/10)
                    </span>
                    <label
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        minHeight: 32,
                        padding: '0 10px',
                        borderRadius: 6,
                        border: '1px solid #1769ff',
                        background: '#eff6ff',
                        color: '#1769ff',
                        fontSize: 13,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      + Add Image
                      <input
                        type="file"
                        multiple
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleSummaryImagesUpload}
                        style={{ display: 'none' }}
                      />
                    </label>
                  </div>
                  {(details.summaryImages ?? []).length > 0 ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(92px, 1fr))', gap: 8 }}>
                      {(details.summaryImages ?? []).map((src, imgIdx) => (
                        <div
                          key={imgIdx}
                          style={{
                            position: 'relative',
                            height: 82,
                            borderRadius: 8,
                            overflow: 'hidden',
                            border: '1px solid var(--line)',
                            background: '#f8fafc',
                          }}
                        >
                          <img
                            src={src}
                            alt={`Summary ${imgIdx + 1}`}
                            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                          />
                          <button
                            type="button"
                            aria-label={`Remove summary image ${imgIdx + 1}`}
                            onClick={() =>
                              setDetails((prev) => ({
                                ...prev,
                                summaryImages: (prev.summaryImages ?? []).filter((_, idx) => idx !== imgIdx),
                              }))
                            }
                            style={{
                              position: 'absolute',
                              top: 4,
                              right: 4,
                              width: 22,
                              height: 22,
                              borderRadius: 999,
                              border: 'none',
                              background: 'rgba(15, 23, 42, 0.78)',
                              color: '#ffffff',
                              fontSize: 13,
                              fontWeight: 800,
                              lineHeight: 1,
                              cursor: 'pointer',
                            }}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          ))}
        </div>

        {/* QUOTE TABLE (Rows 40-77) */}
        <div
          style={{
            border: '1px solid var(--line)',
            borderRadius: 14,
            padding: 16,
            background: '#ffffff',
            display: 'grid',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: 18 }}>QUOTE</h3>
            <button
              type="button"
              onClick={() => addLineItem('quoteItems')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                minHeight: 38,
                padding: '0 12px',
                borderRadius: 8,
                border: '1px solid var(--blue)',
                background: '#ffffff',
                color: 'var(--blue)',
                fontWeight: 700,
                fontSize: 14,
              }}
            >
              <Plus size={15} />
              <span>Add Quote Item</span>
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--line)' }}>
                  <th style={{ padding: '6px' }}>NO</th>
                  <th style={{ padding: '6px', minWidth: 260 }}>ITEM</th>
                  <th style={{ padding: '6px', width: 80 }}>QTY</th>
                  <th style={{ padding: '6px', width: 120 }}>PRICE (RM)</th>
                  <th style={{ padding: '6px', width: 80 }}>DAY</th>
                  <th style={{ padding: '6px', width: 130, textAlign: 'right' }}>AMOUNT</th>
                  <th style={{ padding: '6px', width: 130, textAlign: 'right' }}>
                    DISC UNIT PRICE
                  </th>
                  <th style={{ padding: '6px', width: 44 }} />
                </tr>
              </thead>
              <tbody>
                {details.quoteItems.map((row, idx) => {
                  const amt = (row.qty || 0) * (row.price || 0) * (row.day || 0);
                  const discPrice = (row.price || 0) * (1 - (discountPct || 0) / 100);
                  return (
                    <tr key={row.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '6px' }}>{row.fixed ? '#' : idx + 1}</td>
                      <td style={{ padding: '6px' }}>
                        <input
                          value={row.item}
                          onChange={(e) =>
                            updateLineItem('quoteItems', row.id, { item: e.target.value })
                          }
                          placeholder="Scope item"
                          style={inputStyle}
                        />
                      </td>
                      <td style={{ padding: '6px' }}>
                        <input
                          type="number"
                          min={0}
                          step="any"
                          value={row.qty}
                          onChange={(e) =>
                            updateLineItem('quoteItems', row.id, {
                              qty: Number(e.target.value) || 0,
                            })
                          }
                          style={inputStyle}
                        />
                      </td>
                      <td style={{ padding: '6px' }}>
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          value={row.price}
                          onChange={(e) =>
                            updateLineItem('quoteItems', row.id, {
                              price: Number(e.target.value) || 0,
                            })
                          }
                          style={inputStyle}
                        />
                      </td>
                      <td style={{ padding: '6px' }}>
                        <input
                          type="number"
                          min={0}
                          step="any"
                          value={row.day}
                          onChange={(e) =>
                            updateLineItem('quoteItems', row.id, {
                              day: Number(e.target.value) || 0,
                            })
                          }
                          style={inputStyle}
                        />
                      </td>
                      <td style={{ padding: '6px', textAlign: 'right', fontWeight: 700 }}>
                        {amt.toFixed(2)}
                      </td>
                      <td style={{ padding: '6px', textAlign: 'right', color: 'var(--muted)' }}>
                        {discPrice.toFixed(2)}
                      </td>
                      <td style={{ padding: '6px' }}>
                        {!row.fixed ? (
                          <button
                            type="button"
                            onClick={() => removeLineItem('quoteItems', row.id)}
                            aria-label="Remove quote item"
                            style={{
                              minWidth: 36,
                              minHeight: 36,
                              borderRadius: 6,
                              border: '1px solid #fecaca',
                              background: '#ffffff',
                              color: 'var(--red)',
                            }}
                          >
                            <Trash2 size={15} />
                          </button>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 12,
              paddingTop: 8,
              borderTop: '1px solid var(--line)',
            }}
          >
            <div>
              <label style={labelStyle}>Discount (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                step="0.5"
                value={discountPct}
                onChange={(e) => setDiscountPct(Number(e.target.value) || 0)}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Deposit (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                step="1"
                value={depositPct}
                onChange={(e) => setDepositPct(Number(e.target.value) || 0)}
                style={inputStyle}
              />
            </div>
            <div style={{ alignSelf: 'end', textAlign: 'right' }}>
              <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                Subtotal: {formatRm(financials.quoteSubtotal)} · Discount:{' '}
                {formatRm(financials.discountAmount)}
              </div>
              <div style={{ fontSize: 18, fontWeight: 800 }}>
                TOTAL QUOTE: {formatRm(financials.totalQuote)}
              </div>
            </div>
          </div>
        </div>

        {/* COST TABLES */}
        {renderCostTable('COST (Supplier/Subcon)', 'supplierCosts', financials.supplierCostTotal)}
        {renderCostTable('COST (Company)', 'companyCosts', financials.companyCostTotal)}

        {/* SUMMARY & 9-WAY COMMISSION SPLIT (Rows 130-149) */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid var(--line)',
            borderRadius: 14,
            padding: 18,
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.2fr) minmax(260px, 0.8fr)',
            gap: 20,
          }}
        >
          <div style={{ display: 'grid', gap: 10 }}>
            <h3 style={{ margin: 0, fontSize: 18 }}>SUMMARY &amp; COMMISSIONS</h3>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}>
              <span>Total Quote</span>
              <strong>{formatRm(financials.totalQuote)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}>
              <span>(-) Total Cost</span>
              <strong>{formatRm(financials.totalCost)}</strong>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 16,
                fontWeight: 800,
                padding: '6px 0',
                borderTop: '1px solid var(--line)',
              }}
            >
              <span>GROSS MARGIN (+/-)</span>
              <span>{formatRm(financials.grossMargin)}</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px 140px', gap: 10, alignItems: 'center' }}>
              <span>(-) Introducer Commission ({introducer})</span>
              <input
                type="number"
                min={0}
                max={100}
                step="0.5"
                value={introducerCommPct}
                onChange={(e) => setIntroducerCommPct(Number(e.target.value) || 0)}
                aria-label="Introducer commission percentage"
                style={inputStyle}
              />
              <strong style={{ textAlign: 'right' }}>
                {formatRm(financials.introducerCommission)}
              </strong>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px 140px', gap: 10, alignItems: 'center' }}>
              <span>(-) Personal Sales Commission ({openBy})</span>
              <input
                type="number"
                min={0}
                max={100}
                step="0.5"
                value={salesCommPct}
                onChange={(e) => setSalesCommPct(Number(e.target.value) || 0)}
                aria-label="Personal sales commission percentage"
                style={inputStyle}
              />
              <strong style={{ textAlign: 'right' }}>{formatRm(financials.salesCommission)}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, fontWeight: 700 }}>
              <span>COMPANY GROSS PROFIT</span>
              <span>{formatRm(financials.companyGrossProfit)}</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px 140px', gap: 10, alignItems: 'center' }}>
              <span>(-) Teamwork Commission (÷ 9)</span>
              <input
                type="number"
                min={0}
                max={100}
                step="0.5"
                value={teamworkCommPct}
                onChange={(e) => setTeamworkCommPct(Number(e.target.value) || 0)}
                aria-label="Teamwork commission percentage"
                style={inputStyle}
              />
              <strong style={{ textAlign: 'right' }}>
                {formatRm(financials.teamworkCommission)}
              </strong>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 17,
                fontWeight: 800,
                paddingTop: 8,
                borderTop: '1px solid var(--line)',
              }}
            >
              <span>COMPANY NET PROFIT</span>
              <span style={{ color: 'var(--green)' }}>
                {formatRm(financials.companyNetProfit)}
              </span>
            </div>
          </div>

          <div
            style={{
              border: '1px solid var(--line)',
              borderRadius: 12,
              padding: 14,
              background: '#f8fafc',
            }}
          >
            <strong style={{ display: 'block', fontSize: 15, marginBottom: 10 }}>
              Teamwork Split (9 Members)
            </strong>
            <div style={{ display: 'grid', gap: 6, fontSize: 14 }}>
              {V5_TEAMWORK_MEMBERS.map((member) => (
                <div
                  key={member}
                  style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0' }}
                >
                  <span>{member}</span>
                  <strong>{formatRm(financials.teamworkPerMember)}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        {error ? (
          <div
            role="alert"
            style={{
              padding: '12px 16px',
              borderRadius: 10,
              background: 'var(--red-soft)',
              color: '#991b1b',
              fontWeight: 700,
              fontSize: 15,
            }}
          >
            {error}
          </div>
        ) : null}
      </form>
    </div>
  );
}
