import type { Prisma } from '@prisma/client';
import type { AuthenticatedSession } from '@/lib/auth';
import {
  buildSwpDocumentData,
  HAZARD_CATEGORIES,
  type ControlStatusValue,
  type HazardCategoryValue,
  type PopLevelValue,
  type SwpDocumentBody,
  type SwpInputActivity,
  type SwpInputAssessment,
} from '@/lib/hafyx-library';
import type {
  ApprovalDecisionValue,
  ApprovalStageValue,
  AssessmentStatusValue,
  AssignableUserOption,
  NaCategoryEntry,
  SerializedActivity,
  SerializedApprovalStep,
  SerializedAssessment,
  SerializedControl,
  SerializedHazard,
  SerializedSwpDocument,
} from '@/lib/hafyx-validation';
import { AuthError, isStaffRole } from '@/lib/rbac';

export const ASSESSMENT_INCLUDE = {
  organisation: { select: { id: true, name: true } },
  assessor: { select: { id: true, fullName: true, email: true } },
  activities: {
    orderBy: { seq: 'asc' as const },
    include: {
      hazards: {
        orderBy: { createdAt: 'asc' as const },
        include: {
          controls: {
            orderBy: { createdAt: 'asc' as const },
            include: {
              owner: { select: { id: true, fullName: true, email: true } },
            },
          },
        },
      },
      swpDocuments: {
        orderBy: { updatedAt: 'desc' as const },
      },
    },
  },
  approvalSteps: {
    orderBy: { decidedAt: 'asc' as const },
    include: {
      actor: { select: { id: true, fullName: true, email: true } },
    },
  },
} satisfies Prisma.AssessmentInclude;

export type AssessmentWithRelations = Prisma.AssessmentGetPayload<{
  include: typeof ASSESSMENT_INCLUDE;
}>;

export function parseNaCategories(
  raw: Prisma.JsonValue | null | undefined
): Partial<Record<HazardCategoryValue, NaCategoryEntry>> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const obj = raw as Record<string, unknown>;
  const out: Partial<Record<HazardCategoryValue, NaCategoryEntry>> = {};
  for (const cat of HAZARD_CATEGORIES) {
    const entry = obj[cat];
    if (typeof entry === 'string' && entry.trim()) {
      out[cat] = { reason: entry.trim() };
    } else if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
      const reason = (entry as Record<string, unknown>).reason;
      const markedAt = (entry as Record<string, unknown>).markedAt;
      if (typeof reason === 'string' && reason.trim()) {
        out[cat] = {
          reason: reason.trim(),
          markedAt: typeof markedAt === 'string' ? markedAt : undefined,
        };
      }
    }
  }
  return out;
}

export function serializeControl(
  c: AssessmentWithRelations['activities'][number]['hazards'][number]['controls'][number]
): SerializedControl {
  return {
    id: c.id,
    hazardId: c.hazardId,
    popLevel: c.popLevel as PopLevelValue,
    description: c.description,
    status: c.status as ControlStatusValue,
    ownerId: c.ownerId,
    ownerName: c.owner?.fullName ?? null,
    dueDate: c.dueDate ? c.dueDate.toISOString().slice(0, 10) : null,
    completedAt: c.completedAt ? c.completedAt.toISOString() : null,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  };
}

export function serializeHazard(
  h: AssessmentWithRelations['activities'][number]['hazards'][number]
): SerializedHazard {
  return {
    id: h.id,
    activityId: h.activityId,
    category: h.category as HazardCategoryValue,
    hazardText: h.hazardText,
    eventText: h.eventText,
    consequenceText: h.consequenceText,
    existingControl: h.existingControl,
    table1Factors: h.table1Factors,
    supportNotes: h.supportNotes,
    likelihood: h.likelihood,
    severity: h.severity,
    rmn: h.rmn,
    residualL: h.residualL,
    residualS: h.residualS,
    residualRmn: h.residualRmn,
    remarks: h.remarks,
    controls: h.controls.map(serializeControl),
    createdAt: h.createdAt.toISOString(),
    updatedAt: h.updatedAt.toISOString(),
  };
}

export function serializeActivity(
  act: AssessmentWithRelations['activities'][number]
): SerializedActivity {
  return {
    id: act.id,
    assessmentId: act.assessmentId,
    seq: act.seq,
    name: act.name,
    description: act.description,
    equipment: act.equipment,
    naCategories: parseNaCategories(act.naCategories),
    hazards: act.hazards.map(serializeHazard),
    swpDocuments: act.swpDocuments.map(
      (doc): SerializedSwpDocument => ({
        id: doc.id,
        activityId: doc.activityId,
        title: doc.title,
        isFinal: doc.isFinal,
        bodyJson: doc.bodyJson as unknown as SerializedSwpDocument['bodyJson'],
        createdAt: doc.createdAt.toISOString(),
        updatedAt: doc.updatedAt.toISOString(),
      })
    ),
  };
}

export function serializeAssessment(a: AssessmentWithRelations): SerializedAssessment {
  return {
    id: a.id,
    orgId: a.orgId,
    organisationName: a.organisation?.name ?? '',
    referenceNo: a.referenceNo,
    revision: a.revision,
    status: a.status as AssessmentStatusValue,
    industry: a.industry,
    processName: a.processName,
    department: a.department,
    location: a.location,
    assessmentDate: a.assessmentDate.toISOString().slice(0, 10),
    description: a.description,
    equipmentList: a.equipmentList,
    assessorId: a.assessorId,
    assessorName: a.assessor?.fullName ?? null,
    lockedAt: a.lockedAt ? a.lockedAt.toISOString() : null,
    createdAt: a.createdAt.toISOString(),
    updatedAt: a.updatedAt.toISOString(),
    activities: a.activities.map(serializeActivity),
    approvalSteps: a.approvalSteps.map(
      (step): SerializedApprovalStep => ({
        id: step.id,
        stage: step.stage as ApprovalStageValue,
        decision: step.decision as ApprovalDecisionValue,
        actorId: step.actorId,
        actorName: step.actor?.fullName ?? 'Unknown',
        actorEmail: step.actor?.email ?? '',
        comment: step.comment,
        decidedAt: step.decidedAt.toISOString(),
      })
    ),
  };
}

export function resolveHirarcWriteOrgId(
  session: AuthenticatedSession,
  requestedOrgId?: string | null
): string {
  if (isStaffRole(session.user.staffRole)) {
    const orgId = requestedOrgId ?? session.activeOrgId;
    if (!orgId) {
      throw new AuthError('Select a client organisation before creating a HIRARC assessment', 400);
    }
    return orgId;
  }

  const clientOrgId = session.activeOrgId ?? session.user.memberships[0]?.orgId;
  if (!clientOrgId) {
    throw new AuthError('No organisation membership found', 403);
  }
  if (requestedOrgId && requestedOrgId !== clientOrgId) {
    throw new AuthError('Access denied for target organisation', 403);
  }
  return clientOrgId;
}

export async function generateUniqueReferenceNo(
  tx: Prisma.TransactionClient,
  prefix = `HIRARC-${new Date().getUTCFullYear()}`
): Promise<string> {
  const existing = await tx.assessment.findMany({
    where: { referenceNo: { startsWith: `${prefix}-` } },
    select: { referenceNo: true },
  });
  let maxSeq = 0;
  for (const row of existing) {
    const tail = row.referenceNo.slice(prefix.length + 1);
    const num = Number.parseInt(tail, 10);
    if (Number.isFinite(num) && num > maxSeq) maxSeq = num;
  }
  const next = String(maxSeq + 1).padStart(3, '0');
  return `${prefix}-${next}`;
}

export async function verifyOwnerEligibleForOrg(
  tx: Prisma.TransactionClient,
  orgId: string,
  ownerId: string | null | undefined
): Promise<string | null> {
  if (!ownerId) return null;
  const user = await tx.user.findUnique({
    where: { id: ownerId },
    select: {
      id: true,
      isActive: true,
      staffRole: true,
      memberships: { where: { orgId }, select: { id: true } },
    },
  });
  if (!user || !user.isActive) {
    throw new AuthError('Selected control owner was not found or is inactive', 400);
  }
  if (user.staffRole === 'NONE' && user.memberships.length === 0) {
    throw new AuthError('Selected control owner does not belong to this organisation', 400);
  }
  return user.id;
}

export async function listAssignableUsersForOrg(
  tx: Prisma.TransactionClient,
  orgId?: string | null
): Promise<AssignableUserOption[]> {
  const users = await tx.user.findMany({
    where: {
      isActive: true,
      OR: [
        { staffRole: { not: 'NONE' } },
        ...(orgId ? [{ memberships: { some: { orgId } } }] : [{ memberships: { some: {} } }]),
      ],
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      staffRole: true,
    },
    orderBy: { fullName: 'asc' },
  });

  return users.map((u) => ({
    id: u.id,
    fullName: u.fullName,
    email: u.email,
    roleLabel: u.staffRole === 'NONE' ? 'Client Team' : u.staffRole.replace('_', ' '),
  }));
}

export function buildSwpInputsFromAssessment(
  assessment: AssessmentWithRelations,
  activity: AssessmentWithRelations['activities'][number]
): { swpAssessment: SwpInputAssessment; swpActivity: SwpInputActivity } {
  const reviewerStep = [...assessment.approvalSteps]
    .reverse()
    .find((s) => s.stage === 'REVIEWER' && s.decision === 'APPROVED');
  const approverStep = [...assessment.approvalSteps]
    .reverse()
    .find((s) => s.stage === 'APPROVER' && s.decision === 'APPROVED');

  const swpAssessment: SwpInputAssessment = {
    referenceNo: assessment.referenceNo,
    revision: assessment.revision,
    status: assessment.status,
    processName: assessment.processName,
    department: assessment.department,
    location: assessment.location,
    assessmentDate: assessment.assessmentDate.toISOString().slice(0, 10),
    assessorName: assessment.assessor?.fullName ?? null,
    reviewerName: reviewerStep?.actor?.fullName ?? null,
    approverName: approverStep?.actor?.fullName ?? null,
    equipmentList: assessment.equipmentList,
  };

  const swpActivity: SwpInputActivity = {
    id: activity.id,
    name: activity.name,
    equipment: activity.equipment,
    naCategories: parseNaCategories(activity.naCategories),
    hazards: activity.hazards.map((h) => ({
      category: h.category as HazardCategoryValue,
      hazardText: h.hazardText,
      eventText: h.eventText,
      consequenceText: h.consequenceText,
      existingControl: h.existingControl,
      likelihood: h.likelihood,
      severity: h.severity,
      rmn: h.rmn,
      residualL: h.residualL,
      residualS: h.residualS,
      residualRmn: h.residualRmn,
      controls: h.controls.map((c) => ({
        popLevel: c.popLevel as PopLevelValue,
        description: c.description,
        status: c.status as ControlStatusValue,
      })),
    })),
  };

  return { swpAssessment, swpActivity };
}

export async function upsertActivitySwpSnapshot(
  tx: Prisma.TransactionClient,
  assessmentId: string,
  activityId: string
): Promise<SerializedSwpDocument | null> {
  const full = await tx.assessment.findUnique({
    where: { id: assessmentId },
    include: ASSESSMENT_INCLUDE,
  });
  if (!full) return null;
  const activity = full.activities.find((a) => a.id === activityId);
  if (!activity) return null;

  const { swpAssessment, swpActivity } = buildSwpInputsFromAssessment(full, activity);
  const body = buildSwpDocumentData(swpAssessment, swpActivity);
  const existingDoc = activity.swpDocuments[0];

  const saved = existingDoc
    ? await tx.swpDocument.update({
        where: { id: existingDoc.id },
        data: {
          title: body.title,
          isFinal: body.isFinal,
          bodyJson: body as unknown as Prisma.InputJsonValue,
        },
      })
    : await tx.swpDocument.create({
        data: {
          orgId: full.orgId,
          activityId: activity.id,
          title: body.title,
          isFinal: body.isFinal,
          bodyJson: body as unknown as Prisma.InputJsonValue,
        },
      });

  return {
    id: saved.id,
    activityId: saved.activityId,
    title: saved.title,
    isFinal: saved.isFinal,
    bodyJson: saved.bodyJson as unknown as SwpDocumentBody,
    createdAt: saved.createdAt.toISOString(),
    updatedAt: saved.updatedAt.toISOString(),
  };
}

export async function seedDemoAssessmentInTx(
  tx: Prisma.TransactionClient,
  orgId: string,
  assessorId: string
): Promise<AssessmentWithRelations> {
  const refNo = await generateUniqueReferenceNo(tx, `HIRARC-DEMO-${new Date().getUTCFullYear()}`);
  const duePlus14 = new Date();
  duePlus14.setUTCDate(duePlus14.getUTCDate() + 14);
  const duePlus30 = new Date();
  duePlus30.setUTCDate(duePlus30.getUTCDate() + 30);

  const assessment = await tx.assessment.create({
    data: {
      orgId,
      referenceNo: refNo,
      revision: 0,
      status: 'DRAFT',
      industry: 'Metal Fabrication & Engineering',
      processName: 'Pressure Vessel Fabrication',
      department: 'Production',
      location: 'Fabrication Workshop Bay 1',
      assessmentDate: new Date(),
      description:
        'Fabrication of a carbon-steel pressure vessel from plate rolling and fit-up through welding, grinding, and NDT inspection.',
      equipmentList: [
        'Angle grinder',
        'Bench grinder',
        'Portable extraction',
        'Welding machine',
        'Overhead crane',
      ],
      assessorId,
    },
  });

  const act1 = await tx.assessmentActivity.create({
    data: {
      orgId,
      assessmentId: assessment.id,
      seq: 1,
      name: 'Grinding welded joint',
      description: 'Grinding and finishing circumferential and longitudinal welded joints.',
      equipment: ['Angle grinder', 'Portable extraction'],
      naCategories: {
        CHEMICAL: {
          reason:
            'No significant chemical hazard identified for normal grinding under this demo scope.',
        },
        BIOLOGICAL: { reason: 'No credible biological exposure identified.' },
        ERGONOMIC: {
          reason: 'Assessed separately if sustained awkward posture or prolonged vibration occurs.',
        },
        PSYCHOSOCIAL: {
          reason: 'Assessed separately if shift fatigue or deadline pressure is significant.',
        },
      },
    },
  });

  const h1 = await tx.hazard.create({
    data: {
      orgId,
      activityId: act1.id,
      category: 'PHYSICAL',
      hazardText: 'Flying metal particles / sparks',
      eventText: 'Particles or hot sparks strike worker eyes or face',
      consequenceText: 'Eye injury / permanent vision impairment or facial burn',
      existingControl: 'Wheel guard fitted; safety glasses; face shield; trained operator',
      table1Factors: ['3-A-i', '3-B-ii', '3-B-iv'],
      supportNotes: 'Grinding is routine and exposure occurs during each weld finishing task.',
      likelihood: 3,
      severity: 4,
      rmn: 12,
      residualL: 2,
      residualS: 4,
      residualRmn: 8,
      remarks: 'Major consequence potential: verify critical controls and guard integrity before work starts.',
    },
  });

  await tx.control.createMany({
    data: [
      {
        orgId,
        hazardId: h1.id,
        popLevel: 'ELIMINATION',
        description: 'Improve weld fit-up accuracy to minimise excess weld dressing where practicable',
        status: 'PROPOSED',
        ownerId: assessorId,
        dueDate: duePlus30,
      },
      {
        orgId,
        hazardId: h1.id,
        popLevel: 'ENGINEERING',
        description: 'Verify grinder wheel guard and install portable spark containment screen',
        status: 'IN_PROGRESS',
        ownerId: assessorId,
        dueDate: duePlus14,
      },
      {
        orgId,
        hazardId: h1.id,
        popLevel: 'ADMINISTRATIVE',
        description: 'Enforce pre-use disc RPM rating inspection and SWP briefing',
        status: 'EXISTING',
        ownerId: assessorId,
        dueDate: duePlus14,
      },
      {
        orgId,
        hazardId: h1.id,
        popLevel: 'PPE',
        description: 'Wear EN166 safety glasses under full-face visor and hearing protection',
        status: 'EXISTING',
        ownerId: assessorId,
      },
    ],
  });

  const act2 = await tx.assessmentActivity.create({
    data: {
      orgId,
      assessmentId: assessment.id,
      seq: 2,
      name: 'Lifting & Fit-up of Vessel Shell',
      description: 'Positioning rolled shell courses using overhead crane and chain blocks.',
      equipment: ['Overhead crane', 'Chain block', 'Slings / shackles / lifting accessories'],
      naCategories: {
        BIOLOGICAL: { reason: 'No biological agents present in workshop assembly bay.' },
      },
    },
  });

  const h2 = await tx.hazard.create({
    data: {
      orgId,
      activityId: act2.id,
      category: 'PHYSICAL',
      hazardText: 'Suspended pressure vessel shell load',
      eventText: 'Sling failure or rigging slip causes load drop or swing',
      consequenceText: 'Crush injury or fatality',
      existingControl: 'Certified crane & slings; pre-lift inspection; designated banksman',
      table1Factors: ['3-A-i', '3-B-i'],
      supportNotes: 'High-consequence lift performed with exclusion zone and tag lines.',
      likelihood: 3,
      severity: 5,
      rmn: 15,
      residualL: 1,
      residualS: 5,
      residualRmn: 5,
      remarks: 'Catastrophic consequence potential: strictly prohibit standing under suspended load.',
    },
  });

  await tx.control.createMany({
    data: [
      {
        orgId,
        hazardId: h2.id,
        popLevel: 'ENGINEERING',
        description: 'Use certified lifting lugs, shackles, and dual tag lines for load stability',
        status: 'IN_PROGRESS',
        ownerId: assessorId,
        dueDate: duePlus14,
      },
      {
        orgId,
        hazardId: h2.id,
        popLevel: 'ADMINISTRATIVE',
        description: 'Barricade lifting exclusion zone and require PMA certificate verification prior to lift',
        status: 'PROPOSED',
        ownerId: assessorId,
        dueDate: duePlus14,
      },
    ],
  });

  await upsertActivitySwpSnapshot(tx, assessment.id, act1.id);

  return tx.assessment.findUniqueOrThrow({
    where: { id: assessment.id },
    include: ASSESSMENT_INCLUDE,
  });
}
