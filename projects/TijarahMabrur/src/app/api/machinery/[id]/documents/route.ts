import { NextResponse, type NextRequest } from 'next/server';
import { writeAuditLog } from '@/lib/audit';
import { withTenantContext } from '@/lib/db';
import { DOC_KIND_LABELS, uploadDocumentSchema } from '@/lib/machinery-validation';
import { AuthError, requireAuth, resolveTenantContext } from '@/lib/rbac';
import { getClientIp, parseFieldsAndFiles, saveUploadedFileObject } from '@/lib/request-helpers';
import { signFileToken } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await requireAuth();
    const tenantCtx = resolveTenantContext(session);
    const ip = getClientIp(req);
    const { fields, files } = await parseFieldsAndFiles(req);

    if (!files.file) {
      return NextResponse.json({ error: 'Please select a PDF or image file to upload' }, { status: 400 });
    }

    const parsed = uploadDocumentSchema.safeParse(fields);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid document metadata' },
        { status: 400 }
      );
    }

    const input = parsed.data;

    const created = await withTenantContext(tenantCtx, async (tx) => {
      const machine = await tx.machine.findUnique({
        where: { id },
        select: { id: true, orgId: true },
      });
      if (!machine) return null;

      const fileRow = await saveUploadedFileObject(tx, {
        orgId: machine.orgId,
        file: files.file,
        uploadedById: session.user.id,
      });

      const doc = await tx.machineDocument.create({
        data: {
          orgId: machine.orgId,
          machineId: machine.id,
          kind: input.kind,
          title: input.title,
          issuedDate: input.issuedDate ?? null,
          expiryDate: input.expiryDate ?? null,
          fileId: fileRow.id,
          uploadedById: session.user.id,
        },
        include: {
          file: {
            select: { id: true, originalName: true, mimeType: true, sizeBytes: true },
          },
        },
      });

      return { doc, orgId: machine.orgId };
    });

    if (!created) {
      return NextResponse.json({ error: 'Machinery record not found' }, { status: 404 });
    }

    await writeAuditLog({
      actorId: session.user.id,
      orgId: created.orgId,
      action: 'MACHINE_DOCUMENT_UPLOADED',
      entityType: 'MachineDocument',
      entityId: created.doc.id,
      ip,
      after: {
        machineId: id,
        kind: created.doc.kind,
        title: created.doc.title,
        fileId: created.doc.fileId,
      },
    });

    const token = signFileToken({ fileId: created.doc.fileId, orgId: created.orgId });

    return NextResponse.json(
      {
        document: {
          id: created.doc.id,
          kind: created.doc.kind,
          kindLabel: DOC_KIND_LABELS[created.doc.kind],
          title: created.doc.title,
          issuedDate: created.doc.issuedDate ? created.doc.issuedDate.toISOString().slice(0, 10) : null,
          expiryDate: created.doc.expiryDate ? created.doc.expiryDate.toISOString().slice(0, 10) : null,
          fileId: created.doc.fileId,
          originalName: created.doc.file.originalName,
          mimeType: created.doc.file.mimeType,
          sizeBytes: created.doc.file.sizeBytes,
          createdAt: created.doc.createdAt.toISOString().slice(0, 10),
          downloadUrl: `/api/files/${created.doc.fileId}?token=${encodeURIComponent(token)}`,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    if (err instanceof Error && /Unsupported file format|exceeds maximum size/.test(err.message)) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error('[machinery/:id/documents POST] Failed:', err);
    return NextResponse.json({ error: 'Unable to upload document' }, { status: 500 });
  }
}
