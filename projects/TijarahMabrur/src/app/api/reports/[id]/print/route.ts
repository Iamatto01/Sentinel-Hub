import { NextResponse, type NextRequest } from 'next/server';
import { withTenantContext } from '@/lib/db';
import {
  escapeHtml,
  loadFileLookupForReports,
  REPORT_INCLUDE,
  serializeServiceReport,
} from '@/lib/field-service-server';
import { AuthError, requireAuth, resolveTenantContext } from '@/lib/rbac';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await requireAuth();
    const tenantCtx = resolveTenantContext(session);

    const data = await withTenantContext(tenantCtx, async (tx) => {
      const row = await tx.serviceReport.findUnique({
        where: { id },
        include: REPORT_INCLUDE,
      });
      if (!row) return null;
      const fileLookup = await loadFileLookupForReports(tx, [row]);
      return {
        raw: row,
        serialized: serializeServiceReport(row, fileLookup),
      };
    });

    if (!data) {
      return new NextResponse('Service report not found', {
        status: 404,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }

    const { raw, serialized } = data;
    const readingsEntries = Object.entries(serialized.answersJson.readings || {});

    const checklistRowsHtml =
      serialized.answersJson.checklist.length > 0
        ? serialized.answersJson.checklist
            .map(
              (item, idx) => `
          <tr>
            <td>${idx + 1}</td>
            <td>${escapeHtml(item.label)}</td>
            <td><span class="pill pill-${escapeHtml(item.status.toLowerCase())}">${escapeHtml(item.status)}</span></td>
            <td>${escapeHtml(item.remarks || '—')}</td>
          </tr>`
            )
            .join('')
        : '<tr><td colspan="4">No checklist items recorded.</td></tr>';

    const readingsHtml =
      readingsEntries.length > 0
        ? readingsEntries
            .map(
              ([k, v]) => `
          <div class="kv">
            <div class="kv-label">${escapeHtml(k)}</div>
            <div class="kv-val">${escapeHtml(v ?? '—')}</div>
          </div>`
            )
            .join('')
        : '<p class="muted">No readings recorded.</p>';

    const photosHtml =
      serialized.photos.length > 0
        ? `<div class="photo-grid">${serialized.photos
            .map(
              (p) => `
          <figure class="photo-card">
            <img src="${escapeHtml(p.downloadUrl)}" alt="${escapeHtml(p.originalName)}" />
            <figcaption>${escapeHtml(p.originalName)}</figcaption>
          </figure>`
            )
            .join('')}</div>`
        : '<p class="muted">No field photos attached.</p>';

    const renderSignatureBox = (
      title: string,
      sign: typeof serialized.techSignJson,
      fallbackName: string | null
    ) => {
      const imgHtml = sign?.dataUrl
        ? `<img class="sig-img" src="${escapeHtml(sign.dataUrl)}" alt="${escapeHtml(title)}" />`
        : '<div class="sig-empty">Not signed</div>';
      const name = sign?.signerName || fallbackName || '—';
      const signedAt = sign?.signedAt ? new Date(sign.signedAt).toLocaleString('en-MY') : '';
      return `
        <div class="sig-box">
          <div class="sig-title">${escapeHtml(title)}</div>
          ${imgHtml}
          <div class="sig-meta"><strong>Name:</strong> ${escapeHtml(name)}</div>
          ${signedAt ? `<div class="sig-meta"><strong>Date:</strong> ${escapeHtml(signedAt)}</div>` : ''}
        </div>`;
    };

    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Field Service Report — ${escapeHtml(serialized.reportNo)}</title>
  <style>
    :root { --navy: #071c37; --blue: #1769ff; --line: #d4deec; --text: #10213b; --muted: #52627a; }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 24px; font-family: Inter, 'Segoe UI', Arial, sans-serif; color: var(--text); background: #f4f7fb; font-size: 14px; line-height: 1.5; }
    .toolbar { max-width: 920px; margin: 0 auto 16px; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .btn { display: inline-flex; align-items: center; gap: 8px; padding: 10px 18px; border-radius: 8px; border: 1px solid var(--line); background: #fff; color: var(--text); font-weight: 700; font-size: 14px; cursor: pointer; text-decoration: none; }
    .btn-primary { background: var(--blue); border-color: var(--blue); color: #fff; }
    .sheet { max-width: 920px; margin: 0 auto; background: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 32px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid var(--navy); padding-bottom: 18px; margin-bottom: 22px; gap: 20px; }
    .brand { font-size: 20px; font-weight: 800; color: var(--navy); letter-spacing: -0.02em; }
    .subbrand { font-size: 12px; color: var(--muted); margin-top: 4px; }
    .doc-meta { text-align: right; }
    .doc-title { font-size: 18px; font-weight: 800; color: var(--navy); }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; background: #eaf2ff; color: #0b4ec9; margin-top: 6px; }
    h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--navy); border-bottom: 1px solid var(--line); padding-bottom: 6px; margin: 22px 0 12px; }
    .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 20px; }
    .kv { padding: 6px 0; border-bottom: 1px dashed #e6edf6; }
    .kv-label { font-size: 11px; text-transform: uppercase; color: var(--muted); font-weight: 700; }
    .kv-val { font-size: 14px; font-weight: 600; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th, td { border: 1px solid var(--line); padding: 8px 10px; text-align: left; vertical-align: top; }
    th { background: #f6f8fc; font-size: 12px; text-transform: uppercase; color: var(--navy); }
    .pill { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 700; }
    .pill-pass { background: #dcfce7; color: #166534; }
    .pill-fail { background: #fee2e2; color: #991b1b; }
    .pill-na { background: #edf2f7; color: #475569; }
    .findings-box { background: #f9fbfe; border: 1px solid var(--line); border-radius: 8px; padding: 12px 14px; white-space: pre-wrap; }
    .photo-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 12px; }
    .photo-card { margin: 0; border: 1px solid var(--line); border-radius: 8px; padding: 8px; background: #fafcff; }
    .photo-card img { width: 100%; height: 140px; object-fit: cover; border-radius: 4px; }
    .photo-card figcaption { font-size: 11px; color: var(--muted); margin-top: 6px; word-break: break-all; }
    .sigs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; margin-top: 14px; }
    .sig-box { border: 1px solid var(--line); border-radius: 8px; padding: 12px; }
    .sig-title { font-size: 12px; font-weight: 700; text-transform: uppercase; color: var(--muted); margin-bottom: 8px; }
    .sig-img { max-width: 100%; height: 90px; object-fit: contain; display: block; border-bottom: 1px solid var(--line); margin-bottom: 8px; }
    .sig-empty { height: 90px; display: flex; align-items: center; justify-content: center; color: var(--muted); border: 1px dashed var(--line); border-radius: 6px; margin-bottom: 8px; }
    .sig-meta { font-size: 12px; margin-top: 2px; }
    .muted { color: var(--muted); }
    @media print {
      body { background: #fff; padding: 0; }
      .toolbar { display: none !important; }
      .sheet { border: none; border-radius: 0; padding: 0; max-width: 100%; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <a class="btn" href="/portal/reports">Back to Portal</a>
    <button class="btn btn-primary" type="button" onclick="window.print()">Print / Save PDF</button>
  </div>

  <article class="sheet">
    <header class="header">
      <div>
        <div class="brand">TIJARAH MABRUR SDN. BHD.</div>
        <div class="subbrand">DOSH Compliance, Field Service &amp; Engineering Inspection</div>
      </div>
      <div class="doc-meta">
        <div class="doc-title">FIELD SERVICE REPORT</div>
        <div><strong>Report No:</strong> ${escapeHtml(serialized.reportNo)}</div>
        ${serialized.jobNo ? `<div><strong>Job Ref:</strong> ${escapeHtml(serialized.jobNo)}</div>` : ''}
        <span class="badge">${escapeHtml(serialized.statusLabel)}</span>
      </div>
    </header>

    <h2>Client &amp; Machinery Details</h2>
    <div class="grid">
      <div class="kv"><div class="kv-label">Client Organisation</div><div class="kv-val">${escapeHtml(raw.organisation?.name)}</div></div>
      <div class="kv"><div class="kv-label">Site / Location</div><div class="kv-val">${escapeHtml(raw.machine?.site?.name || raw.organisation?.address || '—')}</div></div>
      <div class="kv"><div class="kv-label">Machinery Name</div><div class="kv-val">${escapeHtml(raw.machine?.name)}</div></div>
      <div class="kv"><div class="kv-label">Category &amp; Type</div><div class="kv-val">${escapeHtml(raw.machine?.category)} — ${escapeHtml(raw.machine?.machineType)}</div></div>
      <div class="kv"><div class="kv-label">DOSH Registration No.</div><div class="kv-val">${escapeHtml(raw.machine?.registrationNo)}</div></div>
      <div class="kv"><div class="kv-label">Serial No. / Maker</div><div class="kv-val">${escapeHtml(raw.machine?.serialNo)}${raw.machine?.maker ? ` (${escapeHtml(raw.machine.maker)})` : ''}</div></div>
      <div class="kv"><div class="kv-label">Inspection Date</div><div class="kv-val">${escapeHtml(serialized.answersJson.inspectionDate || serialized.createdAt.slice(0, 10))}</div></div>
      <div class="kv"><div class="kv-label">Template</div><div class="kv-val">${escapeHtml(serialized.templateName)}</div></div>
    </div>

    <h2>Inspection Checklist</h2>
    <table>
      <thead>
        <tr>
          <th style="width: 44px;">#</th>
          <th>Inspection Item</th>
          <th style="width: 90px;">Status</th>
          <th>Remarks</th>
        </tr>
      </thead>
      <tbody>
        ${checklistRowsHtml}
      </tbody>
    </table>

    <h2>Measured Readings</h2>
    <div class="grid">
      ${readingsHtml}
    </div>

    <h2>Findings &amp; Recommendations</h2>
    <div class="findings-box">${escapeHtml(serialized.findings || serialized.answersJson.serviceSummary || 'No adverse findings recorded.')}</div>
    ${
      serialized.answersJson.recommendations
        ? `<div class="findings-box" style="margin-top: 10px;"><strong>Recommendations:</strong>\n${escapeHtml(serialized.answersJson.recommendations)}</div>`
        : ''
    }

    <h2>Site Inspection Photos</h2>
    ${photosHtml}

    <h2>Sign-Off &amp; Verification</h2>
    <div class="sigs">
      ${renderSignatureBox('Technician Signature', serialized.techSignJson, serialized.technicianName)}
      ${renderSignatureBox('Client Representative Signature', serialized.clientSignJson, null)}
    </div>
    ${
      serialized.approvedByName
        ? `<p style="margin-top: 14px; font-size: 13px;"><strong>Admin Review:</strong> ${escapeHtml(serialized.statusLabel)} by ${escapeHtml(serialized.approvedByName)} on ${escapeHtml(serialized.approvedAt ? new Date(serialized.approvedAt).toLocaleString('en-MY') : '')}</p>`
        : ''
    }
  </article>
</body>
</html>`;

    return new NextResponse(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return new NextResponse(escapeHtml(err.message), {
        status: err.statusCode,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }
    console.error('[reports/:id/print GET] Failed:', err);
    return new NextResponse('Unable to render printable report', {
      status: 500,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}
