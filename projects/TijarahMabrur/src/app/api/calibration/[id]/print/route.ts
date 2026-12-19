import { NextResponse, type NextRequest } from 'next/server';
import { withTenantContext } from '@/lib/db';
import {
  CALIBRATION_INCLUDE,
  escapeHtml,
  serializeCalibrationCert,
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
      const row = await tx.calibrationCert.findUnique({
        where: { id },
        include: CALIBRATION_INCLUDE,
      });
      if (!row) return null;
      return {
        raw: row,
        serialized: serializeCalibrationCert(row),
      };
    });

    if (!data) {
      return new NextResponse('Calibration certificate not found', {
        status: 404,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }

    const { raw, serialized } = data;
    const evalData = serialized.evaluation;
    const unit = evalData?.unit || (serialized.readingsJson.unit as string) || 'bar';

    const tableRowsHtml = evalData
      ? evalData.points
          .map((pt) => {
            if (serialized.instrumentType === 'SAFETY_VALVE') {
              return `
                <tr>
                  <td>${escapeHtml(pt.label)}</td>
                  <td>${escapeHtml(pt.targetOrRef)} ${escapeHtml(unit)}</td>
                  <td>${escapeHtml(pt.measured)} ${escapeHtml(unit)}</td>
                  <td>${pt.measuredDown !== null && pt.measuredDown !== undefined ? `${escapeHtml(pt.measuredDown)} ${escapeHtml(unit)}` : '—'}</td>
                  <td>${pt.deviationPct >= 0 ? '+' : ''}${escapeHtml(pt.deviationPct)}%</td>
                  <td><span class="pill ${pt.passed ? 'pill-pass' : 'pill-fail'}">${pt.passed ? 'PASS' : 'FAIL'}</span></td>
                </tr>`;
            }
            return `
              <tr>
                <td>${escapeHtml(pt.label)}</td>
                <td>${escapeHtml(pt.targetOrRef)} ${escapeHtml(unit)}</td>
                <td>${escapeHtml(pt.measured)} ${escapeHtml(unit)}</td>
                <td>${pt.measuredDown !== null && pt.measuredDown !== undefined ? `${escapeHtml(pt.measuredDown)} ${escapeHtml(unit)}` : '—'}</td>
                <td>${pt.deviationPct >= 0 ? '+' : ''}${escapeHtml(pt.deviationPct)}% FS</td>
                <td><span class="pill ${pt.passed ? 'pill-pass' : 'pill-fail'}">${pt.passed ? 'PASS' : 'FAIL'}</span></td>
              </tr>`;
          })
          .join('')
      : '<tr><td colspan="6">No calibration test points recorded.</td></tr>';

    const tableHeaderHtml =
      serialized.instrumentType === 'SAFETY_VALVE'
        ? `
          <tr>
            <th>Trial</th>
            <th>Set Pressure</th>
            <th>Measured Pop Pressure</th>
            <th>Reseat Pressure</th>
            <th>Variance (%)</th>
            <th>Status</th>
          </tr>`
        : `
          <tr>
            <th>Test Point</th>
            <th>Reference Standard</th>
            <th>UUT Upscale</th>
            <th>UUT Downscale</th>
            <th>Error (% FS)</th>
            <th>Status</th>
          </tr>`;

    const notesText =
      typeof serialized.readingsJson.notes === 'string' ? serialized.readingsJson.notes : '';

    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Calibration Certificate — ${escapeHtml(serialized.certNo)}</title>
  <style>
    :root { --navy: #071c37; --blue: #1769ff; --line: #d4deec; --text: #10213b; --muted: #52627a; }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 24px; font-family: Inter, 'Segoe UI', Arial, sans-serif; color: var(--text); background: #f4f7fb; font-size: 14px; line-height: 1.5; }
    .toolbar { max-width: 920px; margin: 0 auto 16px; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .btn { display: inline-flex; align-items: center; gap: 8px; padding: 10px 18px; border-radius: 8px; border: 1px solid var(--line); background: #fff; color: var(--text); font-weight: 700; font-size: 14px; cursor: pointer; text-decoration: none; }
    .btn-primary { background: var(--blue); border-color: var(--blue); color: #fff; }
    .sheet { max-width: 920px; margin: 0 auto; background: #fff; border: 2px solid var(--navy); border-radius: 12px; padding: 32px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid var(--navy); padding-bottom: 18px; margin-bottom: 22px; gap: 20px; }
    .brand { font-size: 20px; font-weight: 800; color: var(--navy); letter-spacing: -0.02em; }
    .subbrand { font-size: 12px; color: var(--muted); margin-top: 4px; }
    .doc-meta { text-align: right; }
    .doc-title { font-size: 18px; font-weight: 800; color: var(--navy); }
    .result-banner { display: inline-block; padding: 6px 14px; border-radius: 999px; font-size: 14px; font-weight: 800; margin-top: 8px; }
    .result-pass { background: #dcfce7; color: #166534; border: 1px solid #86efac; }
    .result-fail { background: #fee2e2; color: #991b1b; border: 1px solid #fca5a5; }
    h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--navy); border-bottom: 1px solid var(--line); padding-bottom: 6px; margin: 22px 0 12px; }
    .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 20px; }
    .kv { padding: 6px 0; border-bottom: 1px dashed #e6edf6; }
    .kv-label { font-size: 11px; text-transform: uppercase; color: var(--muted); font-weight: 700; }
    .kv-val { font-size: 14px; font-weight: 600; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th, td { border: 1px solid var(--line); padding: 9px 10px; text-align: left; }
    th { background: #f6f8fc; font-size: 12px; text-transform: uppercase; color: var(--navy); }
    .pill { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 700; }
    .pill-pass { background: #dcfce7; color: #166534; }
    .pill-fail { background: #fee2e2; color: #991b1b; }
    .summary-box { margin-top: 14px; padding: 12px 14px; border-radius: 8px; background: #f6f8fc; border: 1px solid var(--line); font-weight: 600; }
    .footer-sign { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; margin-top: 28px; padding-top: 18px; border-top: 1px solid var(--line); }
    @media print {
      body { background: #fff; padding: 0; }
      .toolbar { display: none !important; }
      .sheet { border-width: 1px; border-radius: 0; max-width: 100%; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <a class="btn" href="/portal/calibration">Back to Calibration</a>
    <button class="btn btn-primary" type="button" onclick="window.print()">Print Certificate</button>
  </div>

  <article class="sheet">
    <header class="header">
      <div>
        <div class="brand">TIJARAH MABRUR SDN. BHD.</div>
        <div class="subbrand">Instrument &amp; Safety Valve Calibration Laboratory</div>
      </div>
      <div class="doc-meta">
        <div class="doc-title">CALIBRATION CERTIFICATE</div>
        <div><strong>Certificate No:</strong> ${escapeHtml(serialized.certNo)}</div>
        ${serialized.jobNo ? `<div><strong>Job Ref:</strong> ${escapeHtml(serialized.jobNo)}</div>` : ''}
        <div class="result-banner ${serialized.result === 'PASS' ? 'result-pass' : 'result-fail'}">
          OVERALL RESULT: ${escapeHtml(serialized.result)}
        </div>
      </div>
    </header>

    <h2>Client &amp; Instrument Identification</h2>
    <div class="grid">
      <div class="kv"><div class="kv-label">Client Organisation</div><div class="kv-val">${escapeHtml(raw.organisation?.name)}</div></div>
      <div class="kv"><div class="kv-label">Client Address</div><div class="kv-val">${escapeHtml(raw.organisation?.address || '—')}</div></div>
      <div class="kv"><div class="kv-label">Instrument Type</div><div class="kv-val">${escapeHtml(serialized.instrumentLabel)}</div></div>
      <div class="kv"><div class="kv-label">Tag / Serial No.</div><div class="kv-val">${escapeHtml(serialized.tagNo || raw.machine?.serialNo || '—')}</div></div>
      <div class="kv"><div class="kv-label">Associated Machinery</div><div class="kv-val">${raw.machine ? `${escapeHtml(raw.machine.registrationNo)} — ${escapeHtml(raw.machine.name)}` : 'Standalone / Unlinked'}</div></div>
      <div class="kv"><div class="kv-label">Reference Standard</div><div class="kv-val">${escapeHtml(serialized.referenceStandard)}</div></div>
      <div class="kv"><div class="kv-label">Calibration Date</div><div class="kv-val">${escapeHtml(serialized.calibratedAt.slice(0, 10))}</div></div>
      <div class="kv"><div class="kv-label">Next Calibration Due</div><div class="kv-val">${escapeHtml(serialized.nextDueDate || '—')}</div></div>
      ${
        serialized.instrumentType === 'SAFETY_VALVE'
          ? `<div class="kv"><div class="kv-label">Set Pressure</div><div class="kv-val">${escapeHtml(serialized.setPressure)} ${escapeHtml(unit)}</div></div>`
          : `<div class="kv"><div class="kv-label">Full Scale Range</div><div class="kv-val">${escapeHtml(serialized.readingsJson.fullScale)} ${escapeHtml(unit)}</div></div>`
      }
      <div class="kv"><div class="kv-label">Acceptance Tolerance</div><div class="kv-val">±${escapeHtml(evalData?.tolerancePct ?? (serialized.instrumentType === 'SAFETY_VALVE' ? 3 : 1.5))}%${serialized.instrumentType === 'PRESSURE_GAUGE' ? ' FS' : ''}</div></div>
    </div>

    <h2>Calibration Test Data</h2>
    <table>
      <thead>
        ${tableHeaderHtml}
      </thead>
      <tbody>
        ${tableRowsHtml}
      </tbody>
    </table>

    ${evalData ? `<div class="summary-box">${escapeHtml(evalData.summary)}</div>` : ''}
    ${notesText ? `<div class="summary-box" style="margin-top: 10px; font-weight: 400;"><strong>Remarks:</strong> ${escapeHtml(notesText)}</div>` : ''}

    <div class="footer-sign">
      <div>
        <div class="kv-label">Calibrated By</div>
        <div class="kv-val" style="margin-top: 6px;">${escapeHtml(serialized.calibratedByName || 'TMSB Calibration Technician')}</div>
        <div class="subbrand">Date: ${escapeHtml(serialized.calibratedAt.slice(0, 10))}</div>
      </div>
      <div>
        <div class="kv-label">Traceability Statement</div>
        <div class="subbrand" style="margin-top: 6px;">
          Calibrated against traceable reference standard (${escapeHtml(serialized.referenceStandard)}). Results apply only to the unit identified above at the time of test.
        </div>
      </div>
    </div>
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
    console.error('[calibration/:id/print GET] Failed:', err);
    return new NextResponse('Unable to render calibration certificate', {
      status: 500,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}
