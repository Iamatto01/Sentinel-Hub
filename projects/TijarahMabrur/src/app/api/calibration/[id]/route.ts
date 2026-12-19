import type { Prisma } from '@prisma/client';
import { NextResponse, type NextRequest } from 'next/server';
import { isAdminStaff } from '@/lib/field-service-server';
import { writeAuditLog } from '@/lib/audit';
import { withTenantContext } from '@/lib/db';
import {
  CALIBRATION_INCLUDE,
  serializeCalibrationCert,
} from '@/lib/field-service-server';
import {
  computeCalibrationResult,
  pressureGaugeReadingsSchema,
  safetyValveReadingsSchema,
  updateCalibrationSchema,
} from '@/lib/field-service-validation';
import { AuthError, requireAuth, requireStaff, resolveTenantContext } from '@/lib/rbac';
import { getClientIp } from '@/lib/request-helpers';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await requireAuth();
    const tenantCtx = resolveTenantContext(session);

    const cert = await withTenantContext(tenantCtx, (tx) =>
      tx.calibrationCert.findUnique({
        where: { id },
        include: CALIBRATION_INCLUDE,
      })
    );

    if (!cert) {
      return NextResponse.json({ error: 'Calibration certificate not found' }, { status: 404 });
    }

    return NextResponse.json({ certificate: serializeCalibrationCert(cert) });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[calibration/:id GET] Failed:', err);
    return NextResponse.json({ error: 'Unable to load calibration certificate' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await requireStaff();
    const tenantCtx = resolveTenantContext(session);
    const ip = getClientIp(req);

    const body = (await req.json().catch(() => null)) as unknown;
    const parsed = updateCalibrationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid calibration update input' },
        { status: 400 }
      );
    }

    const input = parsed.data;

    const result = await withTenantContext(tenantCtx, async (tx) => {
      const existing = await tx.calibrationCert.findUnique({
        where: { id },
        select: {
          id: true,
          orgId: true,
          instrumentType: true,
          setPressure: true,
          readingsJson: true,
          result: true,
        },
      });
      if (!existing) return null;

      if (input.machineId) {
        const machine = await tx.machine.findUnique({
          where: { id: input.machineId },
          select: { id: true, orgId: true },
        });
        if (!machine || machine.orgId !== existing.orgId) {
          throw new AuthError('Selected machine does not belong to this organisation', 400);
        }
      }

      if (input.jobId) {
        const job = await tx.job.findUnique({
          where: { id: input.jobId },
          select: { id: true, orgId: true },
        });
        if (!job || job.orgId !== existing.orgId) {
          throw new AuthError('Selected job does not belong to this organisation', 400);
        }
      }

      const nextSetPressure =
        input.setPressure !== undefined ? input.setPressure : existing.setPressure;
      const nextReadingsRaw = input.readings ?? existing.readingsJson;

      let computedResult = existing.result;
      let validatedReadings: unknown = nextReadingsRaw;

      if (existing.instrumentType === 'SAFETY_VALVE') {
        const rParsed = safetyValveReadingsSchema.safeParse(nextReadingsRaw);
        if (!rParsed.success) {
          throw new AuthError(
            rParsed.error.issues[0]?.message || 'Invalid Safety Valve readings',
            400
          );
        }
        if (typeof nextSetPressure !== 'number' || nextSetPressure <= 0) {
          throw new AuthError('Set pressure must be > 0 for Safety Valve calibration', 400);
        }
        const evalRes = computeCalibrationResult({
          instrumentType: 'SAFETY_VALVE',
          setPressure: nextSetPressure,
          readings: rParsed.data,
        });
        computedResult = evalRes.result;
        validatedReadings = rParsed.data;
      } else {
        const rParsed = pressureGaugeReadingsSchema.safeParse(nextReadingsRaw);
        if (!rParsed.success) {
          throw new AuthError(
            rParsed.error.issues[0]?.message || 'Invalid Pressure Gauge readings',
            400
          );
        }
        const evalRes = computeCalibrationResult({
          instrumentType: 'PRESSURE_GAUGE',
          setPressure: nextSetPressure,
          readings: rParsed.data,
        });
        computedResult = evalRes.result;
        validatedReadings = rParsed.data;
      }

      const updated = await tx.calibrationCert.update({
        where: { id: existing.id },
        data: {
          jobId: input.jobId,
          machineId: input.machineId,
          tagNo: input.tagNo,
          setPressure: nextSetPressure,
          referenceStandard: input.referenceStandard,
          calibratedAt: input.calibratedAt ?? undefined,
          nextDueDate: input.nextDueDate,
          readingsJson: validatedReadings as Prisma.InputJsonValue,
          result: computedResult,
        },
        include: CALIBRATION_INCLUDE,
      });

      return {
        beforeResult: existing.result,
        certificate: serializeCalibrationCert(updated),
      };
    });

    if (!result) {
      return NextResponse.json({ error: 'Calibration certificate not found' }, { status: 404 });
    }

    await writeAuditLog({
      actorId: session.user.id,
      orgId: result.certificate.orgId,
      action: 'CALIBRATION_CERT_UPDATED',
      entityType: 'CalibrationCert',
      entityId: result.certificate.id,
      ip,
      before: { result: result.beforeResult },
      after: { result: result.certificate.result },
    });

    return NextResponse.json({ certificate: result.certificate });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[calibration/:id PATCH] Failed:', err);
    return NextResponse.json({ error: 'Unable to update calibration certificate' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await requireStaff();
    if (!isAdminStaff(session.user.staffRole)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    const tenantCtx = resolveTenantContext(session);
    const ip = getClientIp(req);

    const existing = await withTenantContext(tenantCtx, (tx) =>
      tx.calibrationCert.findUnique({ where: { id }, select: { id: true, certNo: true, orgId: true, result: true } })
    );
    if (!existing) {
      return NextResponse.json({ error: 'Calibration certificate not found' }, { status: 404 });
    }

    await withTenantContext(tenantCtx, (tx) => tx.calibrationCert.delete({ where: { id } }));

    await writeAuditLog({
      actorId: session.user.id,
      orgId: existing.orgId,
      action: 'CALIBRATION_CERT_DELETED',
      entityType: 'CalibrationCert',
      entityId: id,
      ip,
      before: { certNo: existing.certNo, result: existing.result },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[calibration/:id DELETE] Failed:', err);
    return NextResponse.json({ error: 'Unable to delete calibration certificate' }, { status: 500 });
  }
}
