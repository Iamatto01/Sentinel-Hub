import { NextResponse, type NextRequest } from 'next/server';
import { writeAuditLog } from '@/lib/audit';
import { withTenantContext } from '@/lib/db';
import {
  MACHINE_INCLUDE,
  serializeMachineForClient,
  type MachineWithRelations,
} from '@/lib/machinery-service';
import { updateMachineSchema } from '@/lib/machinery-validation';
import { EXTRA_PHOTO_SLOTS, MULTI_DOC_SLOTS } from '@/lib/machinery-slots';
import { AuthError, isStaffRole, requireAuth, resolveTenantContext } from '@/lib/rbac';
import {
  canAdminOrgRecord,
  getClientIp,
  parseFieldsAndFiles,
  resolveSiteForOrg,
  saveUploadedFileObject,
} from '@/lib/request-helpers';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await requireAuth();
    const tenantCtx = resolveTenantContext(session);

    const machine = await withTenantContext(tenantCtx, (tx) =>
      tx.machine.findUnique({
        where: { id },
        include: MACHINE_INCLUDE,
      })
    );

    if (!machine) {
      return NextResponse.json({ error: 'Machinery record not found' }, { status: 404 });
    }

    return NextResponse.json({
      machine: serializeMachineForClient(machine as unknown as MachineWithRelations),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[machinery/:id GET] Failed:', err);
    return NextResponse.json({ error: 'Unable to load machinery record' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await requireAuth();
    const tenantCtx = resolveTenantContext(session);
    const ip = getClientIp(req);
    const { fields, files, fileLists } = await parseFieldsAndFiles(req);

    const parsed = updateMachineSchema.safeParse(fields);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid update input' },
        { status: 400 }
      );
    }

    const input = parsed.data;

    const result = await withTenantContext(tenantCtx, async (tx) => {
      const existing = await tx.machine.findUnique({
        where: { id },
        select: {
          id: true,
          orgId: true,
          siteId: true,
          category: true,
          name: true,
          registrationNo: true,
          inUse: true,
          cfExpiryDate: true,
          photoFileId: true,
        },
      });

      if (!existing) return null;

      let nextSiteId = existing.siteId;
      if (input.newSiteName) {
        nextSiteId = await resolveSiteForOrg(tx, {
          orgId: existing.orgId,
          newSiteName: input.newSiteName,
        });
      } else if (input.siteId !== undefined) {
        nextSiteId =
          input.siteId === null
            ? null
            : await resolveSiteForOrg(tx, { orgId: existing.orgId, siteId: input.siteId });
      }

      let nextPhotoFileId = existing.photoFileId;
      if (files.photo) {
        const photoFile = await saveUploadedFileObject(tx, {
          orgId: existing.orgId,
          file: files.photo,
          uploadedById: session.user.id,
          allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
        });
        nextPhotoFileId = photoFile.id;
      }

      await tx.machine.update({
        where: { id: existing.id },
        data: {
          siteId: nextSiteId,
          category: input.category,
          machineType: input.machineType,
          name: input.name,
          registrationNo: input.registrationNo,
          serialNo: input.serialNo,
          maker: input.maker,
          model: input.model,
          manufactureYear: input.manufactureYear,
          capacityOrPressure: input.capacityOrPressure,
          inUse: input.inUse,
          cfExpiryDate: input.cfExpiryDate,
          photoFileId: nextPhotoFileId,
          notes: input.notes,
        },
      });

      for (const slot of EXTRA_PHOTO_SLOTS) {
        const extraPhoto = files[slot.key];
        if (!extraPhoto) continue;
        const saved = await saveUploadedFileObject(tx, {
          orgId: existing.orgId,
          file: extraPhoto,
          uploadedById: session.user.id,
          allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
        });
        await tx.machineDocument.deleteMany({
          where: {
            machineId: existing.id,
            kind: 'OTHER',
            title: { startsWith: slot.tag },
          },
        });
        await tx.machineDocument.create({
          data: {
            orgId: existing.orgId,
            machineId: existing.id,
            kind: 'OTHER',
            title: `${slot.tag} ${(extraPhoto.name || slot.label).slice(0, 140)}`,
            fileId: saved.id,
            uploadedById: session.user.id,
          },
        });
      }

      for (const slot of MULTI_DOC_SLOTS) {
        const uploadedList = fileLists[slot.key] ?? [];
        for (const file of uploadedList) {
          const saved = await saveUploadedFileObject(tx, {
            orgId: existing.orgId,
            file,
            uploadedById: session.user.id,
          });
          await tx.machineDocument.create({
            data: {
              orgId: existing.orgId,
              machineId: existing.id,
              kind: slot.kind,
              title: `${slot.tag} ${(file.name || slot.label).slice(0, 140)}`,
              fileId: saved.id,
              uploadedById: session.user.id,
            },
          });
        }
      }

      const updated = await tx.machine.findUniqueOrThrow({
        where: { id: existing.id },
        include: MACHINE_INCLUDE,
      });

      return { existing, updated };
    });

    if (!result) {
      return NextResponse.json({ error: 'Machinery record not found' }, { status: 404 });
    }

    await writeAuditLog({
      actorId: session.user.id,
      orgId: result.existing.orgId,
      action: 'MACHINE_UPDATED',
      entityType: 'Machine',
      entityId: result.updated.id,
      ip,
      before: {
        inUse: result.existing.inUse,
        cfExpiryDate: result.existing.cfExpiryDate,
        registrationNo: result.existing.registrationNo,
      },
      after: {
        inUse: result.updated.inUse,
        cfExpiryDate: result.updated.cfExpiryDate,
        registrationNo: result.updated.registrationNo,
      },
    });

    return NextResponse.json({
      machine: serializeMachineForClient(result.updated as unknown as MachineWithRelations),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    if (err instanceof Error && /Unsupported file format|exceeds maximum size/.test(err.message)) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error('[machinery/:id PATCH] Failed:', err);
    return NextResponse.json({ error: 'Unable to update machinery record' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await requireAuth();
    const tenantCtx = resolveTenantContext(session);
    const ip = getClientIp(req);

    const existing = await withTenantContext(tenantCtx, (tx) =>
      tx.machine.findUnique({
        where: { id },
        select: { id: true, orgId: true, registrationNo: true, name: true },
      })
    );

    if (!existing) {
      return NextResponse.json({ error: 'Machinery record not found' }, { status: 404 });
    }

    if (!canAdminOrgRecord(session, existing.orgId)) {
      return NextResponse.json(
        { error: 'Only organisation or TMSB admins can delete machinery records' },
        { status: 403 }
      );
    }

    await withTenantContext(
      { isStaff: isStaffRole(session.user.staffRole), orgId: existing.orgId },
      (tx) => tx.machine.delete({ where: { id: existing.id } })
    );

    await writeAuditLog({
      actorId: session.user.id,
      orgId: existing.orgId,
      action: 'MACHINE_DELETED',
      entityType: 'Machine',
      entityId: existing.id,
      ip,
      before: { registrationNo: existing.registrationNo, name: existing.name },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[machinery/:id DELETE] Failed:', err);
    return NextResponse.json({ error: 'Unable to delete machinery record' }, { status: 500 });
  }
}
