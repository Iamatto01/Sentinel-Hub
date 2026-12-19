import { NextResponse, type NextRequest } from 'next/server';
import { writeAuditLog } from '@/lib/audit';
import { withTenantContext } from '@/lib/db';
import {
  MACHINE_INCLUDE,
  queryMachineryForTenant,
  serializeMachineForClient,
  type MachineWithRelations,
} from '@/lib/machinery-service';
import {
  createMachineSchema,
  MACHINE_DOC_KINDS,
  type MachineDocKindValue,
} from '@/lib/machinery-validation';
import { EXTRA_PHOTO_SLOTS, MULTI_DOC_SLOTS } from '@/lib/machinery-slots';
import { AuthError, isStaffRole, requireAuth, resolveTenantContext } from '@/lib/rbac';
import {
  getClientIp,
  parseFieldsAndFiles,
  resolveSiteForOrg,
  resolveWriteOrgId,
  saveUploadedFileObject,
} from '@/lib/request-helpers';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth();
    const tenantCtx = resolveTenantContext(session);
    const sp = req.nextUrl.searchParams;

    const data = await queryMachineryForTenant(tenantCtx, {
      category: sp.get('category'),
      q: sp.get('q'),
      status: sp.get('status'),
      orgIdFilter: isStaffRole(session.user.staffRole) ? sp.get('orgId') : null,
    });

    return NextResponse.json(data);
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[machinery GET] Failed:', err);
    return NextResponse.json({ error: 'Unable to load machinery register' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth();
    const ip = getClientIp(req);
    const { fields, files, fileLists } = await parseFieldsAndFiles(req);

    const parsed = createMachineSchema.safeParse(fields);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid machinery input' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const targetOrgId = resolveWriteOrgId(session, input.orgId);
    const staff = isStaffRole(session.user.staffRole);

    const initialDocKindRaw =
      typeof fields.initialDocKind === 'string' ? fields.initialDocKind : 'CF';
    const initialDocKind: MachineDocKindValue = (MACHINE_DOC_KINDS as readonly string[]).includes(
      initialDocKindRaw
    )
      ? (initialDocKindRaw as MachineDocKindValue)
      : 'CF';

    const created = await withTenantContext({ isStaff: staff, orgId: targetOrgId }, async (tx) => {
      const siteId = await resolveSiteForOrg(tx, {
        orgId: targetOrgId,
        siteId: input.siteId,
        newSiteName: input.newSiteName,
      });

      let photoFileId: string | null = null;
      if (files.photo) {
        const photoFile = await saveUploadedFileObject(tx, {
          orgId: targetOrgId,
          file: files.photo,
          uploadedById: session.user.id,
          allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
        });
        photoFileId = photoFile.id;
      }

      const machine = await tx.machine.create({
        data: {
          orgId: targetOrgId,
          siteId,
          category: input.category,
          machineType: input.machineType,
          name: input.name,
          registrationNo: input.registrationNo,
          serialNo: input.serialNo,
          maker: input.maker ?? null,
          model: input.model ?? null,
          manufactureYear: input.manufactureYear ?? null,
          capacityOrPressure: input.capacityOrPressure ?? null,
          inUse: input.inUse ?? true,
          cfExpiryDate: input.cfExpiryDate ?? null,
          photoFileId,
          notes: input.notes ?? null,
        },
      });

      if (files.initialDoc) {
        const docFile = await saveUploadedFileObject(tx, {
          orgId: targetOrgId,
          file: files.initialDoc,
          uploadedById: session.user.id,
        });
        await tx.machineDocument.create({
          data: {
            orgId: targetOrgId,
            machineId: machine.id,
            kind: initialDocKind,
            title:
              typeof fields.initialDocTitle === 'string' && fields.initialDocTitle.trim()
                ? fields.initialDocTitle.trim().slice(0, 180)
                : files.initialDoc.name || 'Initial Compliance Document',
            expiryDate: input.cfExpiryDate ?? null,
            fileId: docFile.id,
            uploadedById: session.user.id,
          },
        });
      }

      for (const slot of EXTRA_PHOTO_SLOTS) {
        const extraPhoto = files[slot.key];
        if (!extraPhoto) continue;
        const saved = await saveUploadedFileObject(tx, {
          orgId: targetOrgId,
          file: extraPhoto,
          uploadedById: session.user.id,
          allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
        });
        await tx.machineDocument.create({
          data: {
            orgId: targetOrgId,
            machineId: machine.id,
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
            orgId: targetOrgId,
            file,
            uploadedById: session.user.id,
          });
          await tx.machineDocument.create({
            data: {
              orgId: targetOrgId,
              machineId: machine.id,
              kind: slot.kind,
              title: `${slot.tag} ${(file.name || slot.label).slice(0, 140)}`,
              expiryDate: slot.kind === 'CF' ? input.cfExpiryDate ?? null : null,
              fileId: saved.id,
              uploadedById: session.user.id,
            },
          });
        }
      }

      return tx.machine.findUniqueOrThrow({
        where: { id: machine.id },
        include: MACHINE_INCLUDE,
      });
    });

    await writeAuditLog({
      actorId: session.user.id,
      orgId: targetOrgId,
      action: 'MACHINE_CREATED',
      entityType: 'Machine',
      entityId: created.id,
      ip,
      after: {
        category: created.category,
        registrationNo: created.registrationNo,
        name: created.name,
      },
    });

    return NextResponse.json(
      { machine: serializeMachineForClient(created as unknown as MachineWithRelations) },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    if (err instanceof Error && /Unsupported file format|exceeds maximum size/.test(err.message)) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error('[machinery POST] Failed:', err);
    return NextResponse.json({ error: 'Unable to save machinery record' }, { status: 500 });
  }
}
