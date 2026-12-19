import type { Prisma } from '@prisma/client';
import { NextResponse, type NextRequest } from 'next/server';
import { writeAuditLog } from '@/lib/audit';
import { withTenantContext } from '@/lib/db';
import {
  CALIBRATION_INCLUDE,
  generateSequenceCode,
  serializeCalibrationCert,
} from '@/lib/field-service-server';
import {
  computeCalibrationResult,
  createCalibrationSchema,
} from '@/lib/field-service-validation';
import {
  AuthError,
  isStaffRole,
  requireAuth,
  requireStaff,
  resolveTenantContext,
} from '@/lib/rbac';
import { getClientIp, resolveWriteOrgId } from '@/lib/request-helpers';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth();
    const tenantCtx = resolveTenantContext(session);
    const sp = req.nextUrl.searchParams;
    const orgIdFilter = isStaffRole(session.user.staffRole) ? sp.get('orgId')?.trim() || null : null;
    const typeFilter = sp.get('instrumentType')?.trim().toUpperCase() || null;

    const certs = await withTenantContext(tenantCtx, (tx) => {
      const where: Record<string, unknown> = {};
      if (orgIdFilter) where.orgId = orgIdFilter;
      if (typeFilter === 'SAFETY_VALVE' || typeFilter === 'PRESSURE_GAUGE') {
        where.instrumentType = typeFilter;
      }

      return tx.calibrationCert.findMany({
        where,
        include: CALIBRATION_INCLUDE,
        orderBy: [{ calibratedAt: 'desc' }, { createdAt: 'desc' }],
      });
    });

    return NextResponse.json({
      certificates: certs.map((c) => serializeCalibrationCert(c)),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[calibration GET] Failed:', err);
    return NextResponse.json({ error: 'Unable to load calibration certificates' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireStaff();
    const ip = getClientIp(req);

    const body = (await req.json().catch(() => null)) as unknown;
    const parsed = createCalibrationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid calibration certificate input' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const evaluation =
      input.instrumentType === 'SAFETY_VALVE'
        ? computeCalibrationResult({
            instrumentType: 'SAFETY_VALVE',
            setPressure: input.setPressure,
            readings: input.readings,
          })
        : computeCalibrationResult({
            instrumentType: 'PRESSURE_GAUGE',
            setPressure: input.setPressure ?? null,
            readings: input.readings,
          });

    const certNo = input.certNo || generateSequenceCode('CAL');
    const targetOrgIdHint = input.orgId ?? session.activeOrgId ?? null;

    const created = await withTenantContext(
      { isStaff: true, orgId: targetOrgIdHint },
      async (tx) => {
        let resolvedOrgId = input.orgId ?? null;

        if (input.machineId) {
          const machine = await tx.machine.findUnique({
            where: { id: input.machineId },
            select: { id: true, orgId: true },
          });
          if (!machine) {
            throw new AuthError('Selected machine not found', 404);
          }
          if (resolvedOrgId && resolvedOrgId !== machine.orgId) {
            throw new AuthError('Selected machine does not belong to this organisation', 400);
          }
          resolvedOrgId = machine.orgId;
        }

        const targetOrgId = resolvedOrgId || resolveWriteOrgId(session, input.orgId);

        const org = await tx.organisation.findUnique({
          where: { id: targetOrgId },
          select: { id: true },
        });
        if (!org) {
          throw new AuthError('Selected client organisation not found', 404);
        }

        if (input.jobId) {
          const job = await tx.job.findUnique({
            where: { id: input.jobId },
            select: { id: true, orgId: true },
          });
          if (!job || job.orgId !== targetOrgId) {
            throw new AuthError('Selected job does not belong to this organisation', 400);
          }
        }

        const dup = await tx.calibrationCert.findUnique({
          where: { certNo },
          select: { id: true },
        });
        if (dup) {
          throw new AuthError(`Certificate number ${certNo} already exists`, 409);
        }

        const calibratedAt = input.calibratedAt ?? new Date();
        const nextDueDate =
          input.nextDueDate !== undefined
            ? input.nextDueDate
            : new Date(
                Date.UTC(
                  calibratedAt.getUTCFullYear() + 1,
                  calibratedAt.getUTCMonth(),
                  calibratedAt.getUTCDate()
                )
              );

        const row = await tx.calibrationCert.create({
          data: {
            orgId: targetOrgId,
            jobId: input.jobId ?? null,
            machineId: input.machineId ?? null,
            certNo,
            instrumentType: input.instrumentType,
            tagNo: input.tagNo ?? null,
            setPressure: input.setPressure ?? null,
            readingsJson: input.readings as unknown as Prisma.InputJsonValue,
            referenceStandard: input.referenceStandard,
            result: evaluation.result,
            calibratedAt,
            nextDueDate,
            calibratedById: session.user.id,
          },
          include: CALIBRATION_INCLUDE,
        });

        return serializeCalibrationCert(row);
      }
    );

    await writeAuditLog({
      actorId: session.user.id,
      orgId: created.orgId,
      action: 'CALIBRATION_CERT_CREATED',
      entityType: 'CalibrationCert',
      entityId: created.id,
      ip,
      after: {
        certNo: created.certNo,
        instrumentType: created.instrumentType,
        result: created.result,
        tagNo: created.tagNo,
      },
    });

    return NextResponse.json({ certificate: created }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[calibration POST] Failed:', err);
    return NextResponse.json({ error: 'Unable to save calibration certificate' }, { status: 500 });
  }
}
