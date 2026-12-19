import { NextResponse, type NextRequest } from 'next/server';
import { writeAuditLog } from '@/lib/audit';
import { withTenantContext } from '@/lib/db';
import {
  buildSwpDocumentData,
  findTable1Factor,
  getRiskBand,
  HAZARD_CATEGORIES,
  HAZARD_CATEGORY_LABELS,
  POP_LEVEL_LABELS,
  type SwpDocumentBody,
} from '@/lib/hafyx-library';
import { escapeHtml, sanitizeCsvCell } from '@/lib/hafyx-validation';
import { AuthError, requireAuth, resolveTenantContext } from '@/lib/rbac';
import { getClientIp } from '@/lib/request-helpers';
import {
  ASSESSMENT_INCLUDE,
  buildSwpInputsFromAssessment,
  serializeAssessment,
} from '@/app/api/hirarc/_service';

export const dynamic = 'force-dynamic';

function renderSwpSectionHtml(doc: SwpDocumentBody): string {
  const sectionsHtml = doc.sections
    .map((sec) => {
      if (sec.rows && sec.rows.length > 0) {
        return `
          <div class="swp-sec">
            <h4>${sec.number}. ${escapeHtml(sec.title)}</h4>
            <table>
              <thead>
                <tr>
                  <th>Phase</th>
                  <th>Work Sequence</th>
                  <th>Hazard / Event</th>
                  <th>Required Safe Method / Control</th>
                  <th>Responsible Person</th>
                </tr>
              </thead>
              <tbody>
                ${sec.rows
                  .map(
                    (r) => `
                  <tr>
                    <td>${escapeHtml(r.phase)}</td>
                    <td>${escapeHtml(r.workSequence)}</td>
                    <td>${escapeHtml(r.hazardEvent)}</td>
                    <td>${escapeHtml(r.safeMethodControl)}</td>
                    <td>${escapeHtml(r.responsiblePerson)}</td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>`;
      }
      if (sec.text) {
        return `
          <div class="swp-sec">
            <h4>${sec.number}. ${escapeHtml(sec.title)}</h4>
            <p>${escapeHtml(sec.text)}</p>
          </div>`;
      }
      const items = sec.items ?? [];
      return `
        <div class="swp-sec">
          <h4>${sec.number}. ${escapeHtml(sec.title)}</h4>
          ${
            items.length > 0
              ? `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
              : `<p class="muted">Pending / Not Yet Assessed</p>`
          }
        </div>`;
    })
    .join('');

  return `
    <section class="swp-block">
      <div class="swp-head">
        <div>
          <h3>${escapeHtml(doc.title)}</h3>
          <div class="muted">${escapeHtml(doc.meta.processName)} · HIRARC ${escapeHtml(doc.meta.hirarcReference)}</div>
        </div>
        <span class="badge ${doc.isFinal ? 'badge-low' : 'badge-med'}">${escapeHtml(doc.statusLabel)}</span>
      </div>
      ${sectionsHtml}
    </section>`;
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await requireAuth();
    const tenantCtx = resolveTenantContext(session);
    const ip = getClientIp(req);
    const format = req.nextUrl.searchParams.get('format') || 'csv';
    const activityFilterId = req.nextUrl.searchParams.get('activityId');

    if (format !== 'csv' && format !== 'print') {
      return NextResponse.json({ error: 'Unsupported format. Use format=csv or format=print.' }, { status: 400 });
    }

    const raw = await withTenantContext(tenantCtx, (tx) =>
      tx.assessment.findUnique({
        where: { id },
        include: ASSESSMENT_INCLUDE,
      })
    );

    if (!raw) {
      return NextResponse.json({ error: 'HIRARC assessment not found' }, { status: 404 });
    }

    const assessment = serializeAssessment(raw);

    await writeAuditLog({
      actorId: session.user.id,
      orgId: assessment.orgId,
      action: `HIRARC_EXPORTED_${format.toUpperCase()}`,
      entityType: 'Assessment',
      entityId: assessment.id,
      ip,
      after: { referenceNo: assessment.referenceNo, format },
    });

    if (format === 'csv') {
      const headers = [
        'No.',
        'Activity',
        'Category',
        'Hazard',
        'Event',
        'Consequence',
        'Existing Controls',
        'L',
        'S',
        'RMN',
        'Table 1',
        'POP Controls',
        "L'",
        "S'",
        "RMN'",
        'Remarks',
      ];

      const rows: string[] = [headers.map(sanitizeCsvCell).join(',')];

      assessment.activities.forEach((act, idx) => {
        for (const cat of HAZARD_CATEGORIES) {
          const naEntry = act.naCategories[cat];
          const catHazards = act.hazards.filter((h) => h.category === cat);

          if (naEntry) {
            rows.push(
              [
                idx + 1,
                act.name,
                HAZARD_CATEGORY_LABELS[cat],
                `N/A — ${naEntry.reason}`,
                '',
                '',
                '',
                '',
                '',
                '',
                '',
                '',
                '',
                '',
                '',
                '',
              ]
                .map(sanitizeCsvCell)
                .join(',')
            );
            continue;
          }

          if (catHazards.length === 0) {
            rows.push(
              [
                idx + 1,
                act.name,
                HAZARD_CATEGORY_LABELS[cat],
                'Pending',
                'Pending',
                'Pending',
                'Pending',
                '',
                '',
                '',
                '',
                '',
                '',
                '',
                '',
                '',
              ]
                .map(sanitizeCsvCell)
                .join(',')
            );
            continue;
          }

          for (const h of catHazards) {
            const table1Text = h.table1Factors
              .map((k) => {
                const f = findTable1Factor(k);
                return f ? `${f.key}: ${f.description}` : k;
              })
              .join(' / ');
            const popText = h.controls
              .map((c) => `${POP_LEVEL_LABELS[c.popLevel]}: ${c.description} [${c.status}]`)
              .join(' | ');

            rows.push(
              [
                idx + 1,
                act.name,
                HAZARD_CATEGORY_LABELS[cat],
                h.hazardText,
                h.eventText,
                h.consequenceText,
                h.existingControl ?? '',
                h.likelihood,
                h.severity,
                h.rmn,
                table1Text,
                popText,
                h.residualL ?? '',
                h.residualS ?? '',
                h.residualRmn ?? '',
                h.remarks ?? '',
              ]
                .map(sanitizeCsvCell)
                .join(',')
            );
          }
        }
      });

      const safeFilename = assessment.referenceNo.replace(/[^a-zA-Z0-9._-]/g, '_');
      return new NextResponse(rows.join('\r\n'), {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="${safeFilename}-hirarc.csv"`,
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': 'private, no-store',
        },
      });
    }

    // Printable HTML (HIRARC 16-column Table + Approval History + 19-Section SWP)
    const tableRowsHtml: string[] = [];
    assessment.activities.forEach((act, idx) => {
      for (const cat of HAZARD_CATEGORIES) {
        const naEntry = act.naCategories[cat];
        const catHazards = act.hazards.filter((h) => h.category === cat);
        const catLabel = HAZARD_CATEGORY_LABELS[cat];

        if (naEntry) {
          tableRowsHtml.push(`
            <tr class="na-row">
              <td>${idx + 1}</td>
              <td>${escapeHtml(act.name)}</td>
              <td>${escapeHtml(catLabel)}</td>
              <td colspan="13"><strong>N/A</strong> — ${escapeHtml(naEntry.reason)}</td>
            </tr>`);
          continue;
        }

        if (catHazards.length === 0) {
          tableRowsHtml.push(`
            <tr>
              <td>${idx + 1}</td>
              <td>${escapeHtml(act.name)}</td>
              <td>${escapeHtml(catLabel)}</td>
              <td colspan="13" class="muted">Pending assessment</td>
            </tr>`);
          continue;
        }

        for (const h of catHazards) {
          const band = getRiskBand(h.rmn);
          const resBand = getRiskBand(h.residualRmn);
          const bandCls = band === 'HIGH' ? 'badge-high' : band === 'MEDIUM' ? 'badge-med' : 'badge-low';
          const resCls =
            resBand === 'HIGH'
              ? 'badge-high'
              : resBand === 'MEDIUM'
                ? 'badge-med'
                : resBand === 'LOW'
                  ? 'badge-low'
                  : '';

          const table1Text = h.table1Factors
            .map((k) => {
              const f = findTable1Factor(k);
              return f ? `${f.key}: ${f.description}` : k;
            })
            .join(' / ');

          const popText = h.controls
            .map((c) => `${POP_LEVEL_LABELS[c.popLevel]}: ${c.description}`)
            .join(' | ');

          tableRowsHtml.push(`
            <tr>
              <td>${idx + 1}</td>
              <td>${escapeHtml(act.name)}</td>
              <td>${escapeHtml(catLabel)}</td>
              <td>${escapeHtml(h.hazardText)}</td>
              <td>${escapeHtml(h.eventText)}</td>
              <td>${escapeHtml(h.consequenceText)}</td>
              <td>${escapeHtml(h.existingControl ?? '')}</td>
              <td>${escapeHtml(h.likelihood)}</td>
              <td>${escapeHtml(h.severity)}</td>
              <td><span class="badge ${bandCls}">${escapeHtml(h.rmn)} (${escapeHtml(band)})</span></td>
              <td>${escapeHtml(table1Text)}</td>
              <td>${escapeHtml(popText || '—')}</td>
              <td>${escapeHtml(h.residualL ?? '—')}</td>
              <td>${escapeHtml(h.residualS ?? '—')}</td>
              <td>${h.residualRmn ? `<span class="badge ${resCls}">${escapeHtml(h.residualRmn)} (${escapeHtml(resBand)})</span>` : '—'}</td>
              <td>${escapeHtml(h.remarks ?? '')}</td>
            </tr>`);
        }
      }
    });

    const swpActivities = activityFilterId
      ? raw.activities.filter((a) => a.id === activityFilterId)
      : raw.activities;

    const swpBlocksHtml = swpActivities
      .map((act) => {
        const { swpAssessment, swpActivity } = buildSwpInputsFromAssessment(raw, act);
        const doc = buildSwpDocumentData(swpAssessment, swpActivity);
        return renderSwpSectionHtml(doc);
      })
      .join('');

    const approvalsHtml =
      assessment.approvalSteps.length > 0
        ? `<table>
            <thead><tr><th>Stage</th><th>Decision</th><th>By</th><th>Comment</th><th>Date</th></tr></thead>
            <tbody>
              ${assessment.approvalSteps
                .map(
                  (s) => `
                <tr>
                  <td>${escapeHtml(s.stage)}</td>
                  <td>${escapeHtml(s.decision)}</td>
                  <td>${escapeHtml(s.actorName)}</td>
                  <td>${escapeHtml(s.comment ?? '—')}</td>
                  <td>${escapeHtml(s.decidedAt.slice(0, 10))}</td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>`
        : `<p class="muted">No approval sign-offs recorded yet.</p>`;

    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>HIRARC &amp; SWP — ${escapeHtml(assessment.referenceNo)}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: Inter, Segoe UI, Arial, sans-serif; color: #10213b; margin: 24px; font-size: 13px; line-height: 1.45; }
    .header { background: #071c37; color: #fff; padding: 18px 22px; border-radius: 10px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
    .header h1 { margin: 0 0 4px; font-size: 20px; }
    .meta-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-bottom: 18px; }
    .meta-card { border: 1px solid #dbe3ee; border-radius: 8px; padding: 10px 12px; background: #f8fafc; }
    .meta-card span { display: block; font-size: 11px; color: #52627a; text-transform: uppercase; }
    .meta-card strong { font-size: 13px; }
    h2 { font-size: 16px; margin: 22px 0 10px; color: #071c37; border-bottom: 2px solid #dbe3ee; padding-bottom: 4px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 11.5px; }
    th, td { border: 1px solid #cbd5e1; padding: 6px 7px; text-align: left; vertical-align: top; }
    th { background: #eef4fb; color: #0a315e; font-weight: 700; }
    .na-row td { background: #f8fafc; color: #475569; }
    .muted { color: #64748b; }
    .badge { display: inline-block; padding: 2px 7px; border-radius: 999px; font-weight: 700; font-size: 10.5px; }
    .badge-low { background: #dcfce7; color: #166534; }
    .badge-med { background: #fef9c3; color: #854d0e; }
    .badge-high { background: #fee2e2; color: #991b1b; }
    .swp-block { border: 1px solid #cbd5e1; border-radius: 10px; padding: 16px; margin-top: 18px; page-break-before: always; }
    .swp-head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #dbe3ee; padding-bottom: 10px; margin-bottom: 12px; }
    .swp-head h3 { margin: 0 0 4px; font-size: 16px; color: #071c37; }
    .swp-sec { margin-bottom: 10px; }
    .swp-sec h4 { margin: 0 0 4px; font-size: 13px; color: #0a315e; }
    .swp-sec ul { margin: 4px 0; padding-left: 18px; }
    .print-bar { margin-bottom: 14px; display: flex; gap: 10px; }
    .print-btn { background: #1769ff; color: #fff; border: none; padding: 10px 16px; border-radius: 8px; font-weight: 700; cursor: pointer; }
    @media print {
      .print-bar { display: none; }
      body { margin: 0; }
      .header { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .badge { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      @page { size: A4 landscape; margin: 12mm; }
    }
  </style>
</head>
<body>
  <div class="print-bar">
    <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
  <div class="header">
    <div>
      <h1>HIRARC Risk Register &amp; Safe Work Procedure</h1>
      <div>${escapeHtml(assessment.organisationName)} · ${escapeHtml(assessment.processName)}</div>
    </div>
    <div>
      <strong>${escapeHtml(assessment.referenceNo)}</strong><br/>
      <span>Rev ${escapeHtml(assessment.revision)} · ${escapeHtml(assessment.status)}</span>
    </div>
  </div>
  <div class="meta-grid">
    <div class="meta-card"><span>Industry</span><strong>${escapeHtml(assessment.industry)}</strong></div>
    <div class="meta-card"><span>Department / Location</span><strong>${escapeHtml(assessment.department || '—')} / ${escapeHtml(assessment.location || '—')}</strong></div>
    <div class="meta-card"><span>Assessor</span><strong>${escapeHtml(assessment.assessorName || '—')}</strong></div>
    <div class="meta-card"><span>Assessment Date</span><strong>${escapeHtml(assessment.assessmentDate)}</strong></div>
  </div>

  <h2>16-Column HIRARC Register</h2>
  <table>
    <thead>
      <tr>
        <th>No.</th><th>Activity</th><th>Category</th><th>Hazard</th><th>Event</th><th>Consequence</th>
        <th>Existing Controls</th><th>L</th><th>S</th><th>RMN</th><th>Table 1</th><th>POP Controls</th>
        <th>L′</th><th>S′</th><th>RMN′</th><th>Remarks</th>
      </tr>
    </thead>
    <tbody>${tableRowsHtml.join('')}</tbody>
  </table>

  <h2>Approval Workflow Sign-Offs</h2>
  ${approvalsHtml}

  <h2>19-Section DOSH Safe Work Procedures (SWP)</h2>
  ${swpBlocksHtml || '<p class="muted">No activities recorded.</p>'}
</body>
</html>`;

    return new NextResponse(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'private, no-store',
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[hirarc/assessments/:id/export GET] Failed:', err);
    return NextResponse.json({ error: 'Unable to export HIRARC report' }, { status: 500 });
  }
}
