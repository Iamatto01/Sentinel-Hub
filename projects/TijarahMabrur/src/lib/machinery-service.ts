import type { Prisma } from '@prisma/client';
import { withTenantContext, type TenantContext } from './db';
import { getExpiryStatus } from './expiry';
import {
  DOC_KIND_LABELS,
  type MachineCategoryValue,
  type MachineDocKindValue,
  type SerializedMachine,
} from './machinery-validation';
import { signFileToken } from './storage';

export interface MachineWithRelations {
  id: string;
  orgId: string;
  siteId: string | null;
  category: MachineCategoryValue;
  machineType: string;
  name: string;
  registrationNo: string;
  serialNo: string;
  maker: string | null;
  model: string | null;
  manufactureYear: number | null;
  capacityOrPressure: string | null;
  inUse: boolean;
  cfExpiryDate: Date | null;
  photoFileId: string | null;
  notes: string | null;
  updatedAt: Date;
  organisation?: { id: string; name: string } | null;
  site?: { id: string; name: string } | null;
  documents: Array<{
    id: string;
    kind: MachineDocKindValue;
    title: string;
    issuedDate: Date | null;
    expiryDate: Date | null;
    fileId: string;
    createdAt: Date;
    file: {
      id: string;
      originalName: string;
      mimeType: string;
      sizeBytes: number;
    };
  }>;
}

export function serializeMachineForClient(machine: MachineWithRelations): SerializedMachine {
  const photoToken = machine.photoFileId
    ? signFileToken({ fileId: machine.photoFileId, orgId: machine.orgId })
    : null;

  return {
    id: machine.id,
    orgId: machine.orgId,
    organisationName: machine.organisation?.name ?? '',
    siteId: machine.siteId,
    siteName: machine.site?.name ?? null,
    category: machine.category,
    machineType: machine.machineType,
    name: machine.name,
    registrationNo: machine.registrationNo,
    serialNo: machine.serialNo,
    maker: machine.maker,
    model: machine.model,
    manufactureYear: machine.manufactureYear,
    capacityOrPressure: machine.capacityOrPressure,
    inUse: machine.inUse,
    cfExpiryDate: machine.cfExpiryDate ? machine.cfExpiryDate.toISOString().slice(0, 10) : null,
    expiry: getExpiryStatus(machine.cfExpiryDate),
    photoFileId: machine.photoFileId,
    photoUrl:
      machine.photoFileId && photoToken
        ? `/api/files/${machine.photoFileId}?token=${encodeURIComponent(photoToken)}`
        : null,
    notes: machine.notes,
    documents: machine.documents.map((doc) => {
      const token = signFileToken({ fileId: doc.fileId, orgId: machine.orgId });
      return {
        id: doc.id,
        kind: doc.kind,
        kindLabel: DOC_KIND_LABELS[doc.kind],
        title: doc.title,
        issuedDate: doc.issuedDate ? doc.issuedDate.toISOString().slice(0, 10) : null,
        expiryDate: doc.expiryDate ? doc.expiryDate.toISOString().slice(0, 10) : null,
        fileId: doc.fileId,
        originalName: doc.file.originalName,
        mimeType: doc.file.mimeType,
        sizeBytes: doc.file.sizeBytes,
        createdAt: doc.createdAt.toISOString().slice(0, 10),
        downloadUrl: `/api/files/${doc.fileId}?token=${encodeURIComponent(token)}`,
      };
    }),
    updatedAt: machine.updatedAt.toISOString(),
  };
}

export interface MachineryQueryFilter {
  category?: string | null;
  q?: string | null;
  status?: string | null;
  orgIdFilter?: string | null;
}

export const MACHINE_INCLUDE = {
  organisation: { select: { id: true, name: true } },
  site: { select: { id: true, name: true } },
  documents: {
    orderBy: { createdAt: 'desc' as const },
    include: {
      file: {
        select: { id: true, originalName: true, mimeType: true, sizeBytes: true },
      },
    },
  },
} satisfies Prisma.MachineInclude;

export async function queryMachineryForTenant(
  tenantCtx: TenantContext,
  filter: MachineryQueryFilter = {}
): Promise<{
  machines: SerializedMachine[];
  sites: Array<{ id: string; orgId: string; name: string }>;
  counts: { PMT: number; PMA: number; PMD: number; total: number };
}> {
  const { allMachines, sites } = await withTenantContext(tenantCtx, async (tx) => {
    const whereOrg =
      tenantCtx.isStaff && filter.orgIdFilter ? { orgId: filter.orgIdFilter } : undefined;

    const [rows, siteRows] = await Promise.all([
      tx.machine.findMany({
        where: whereOrg,
        include: MACHINE_INCLUDE,
        orderBy: [{ cfExpiryDate: 'asc' }, { registrationNo: 'asc' }],
      }),
      tx.site.findMany({
        where: whereOrg,
        select: { id: true, orgId: true, name: true },
        orderBy: { name: 'asc' },
      }),
    ]);

    return { allMachines: rows, sites: siteRows };
  });

  const serializedAll = allMachines.map((row) =>
    serializeMachineForClient(row as unknown as MachineWithRelations)
  );

  const counts = {
    PMT: serializedAll.filter((m) => m.category === 'PMT').length,
    PMA: serializedAll.filter((m) => m.category === 'PMA').length,
    PMD: serializedAll.filter((m) => m.category === 'PMD').length,
    total: serializedAll.length,
  };

  const category = filter.category?.toUpperCase();
  const status = filter.status?.toUpperCase();
  const q = filter.q?.trim().toLowerCase() || '';

  const filtered = serializedAll.filter((m) => {
    if (category && category !== 'ALL' && m.category !== category) {
      return false;
    }

    if (status && status !== 'ALL') {
      if (status === 'INACTIVE') {
        if (m.inUse) return false;
      } else if (m.expiry.status !== status) {
        return false;
      }
    }

    if (q) {
      const haystack = [
        m.registrationNo,
        m.serialNo,
        m.name,
        m.machineType,
        m.maker ?? '',
        m.model ?? '',
        m.siteName ?? '',
        m.organisationName,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  return { machines: filtered, sites, counts };
}
