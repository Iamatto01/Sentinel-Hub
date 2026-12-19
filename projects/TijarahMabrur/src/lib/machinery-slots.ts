import type { MachineDocKindValue, SerializedDocument } from './machinery-validation';

export interface ExtraPhotoSlot {
  key: 'photo_before' | 'photo_sv' | 'photo_pg';
  tag: '[PHOTO:BEFORE]' | '[PHOTO:SV]' | '[PHOTO:PG]';
  label: string;
}

export interface MultiDocSlot {
  key:
    | 'doc_design_approval'
    | 'doc_design_drawing'
    | 'doc_ht_cert'
    | 'doc_oem'
    | 'doc_service_report'
    | 'doc_uttm_report'
    | 'doc_sv_cal'
    | 'doc_pg_cal';
  kind: MachineDocKindValue;
  tag: string;
  label: string;
}

export const EXTRA_PHOTO_SLOTS: readonly ExtraPhotoSlot[] = [
  { key: 'photo_before', tag: '[PHOTO:BEFORE]', label: 'Before Photo' },
  { key: 'photo_sv', tag: '[PHOTO:SV]', label: 'Safety Valve Photo' },
  { key: 'photo_pg', tag: '[PHOTO:PG]', label: 'Pressure Gauge Photo' },
] as const;

export const MULTI_DOC_SLOTS: readonly MultiDocSlot[] = [
  { key: 'doc_design_approval', kind: 'CF', tag: '[DESIGN_APPROVAL]', label: 'Design approval / CF' },
  { key: 'doc_design_drawing', kind: 'DRAWING', tag: '[DRAWING]', label: 'Design drawing' },
  { key: 'doc_ht_cert', kind: 'INSPECTION_REPORT', tag: '[HT]', label: 'HT certificate' },
  { key: 'doc_oem', kind: 'MANUAL', tag: '[OEM]', label: 'OEM documents' },
  { key: 'doc_service_report', kind: 'SERVICE_REPORT', tag: '[SERVICE_REPORT]', label: 'Service report' },
  { key: 'doc_uttm_report', kind: 'INSPECTION_REPORT', tag: '[UTTM]', label: 'UTTM report' },
  { key: 'doc_sv_cal', kind: 'CALIBRATION_CERT', tag: '[SV_CAL]', label: 'SV calibration certificate' },
  { key: 'doc_pg_cal', kind: 'CALIBRATION_CERT', tag: '[PG_CAL]', label: 'PG calibration certificate' },
] as const;

export function findExtraPhoto(
  documents: SerializedDocument[],
  tag: ExtraPhotoSlot['tag']
): SerializedDocument | undefined {
  return documents.find((d) => d.title.startsWith(tag));
}

export function findSlotDocuments(
  documents: SerializedDocument[],
  slot: MultiDocSlot
): SerializedDocument[] {
  const tagged = documents.filter((d) => d.title.startsWith(slot.tag));
  if (tagged.length > 0) return tagged;
  // Fallback for legacy untagged documents of unambiguous kinds
  if (
    slot.key === 'doc_design_approval' ||
    slot.key === 'doc_design_drawing' ||
    slot.key === 'doc_oem' ||
    slot.key === 'doc_service_report'
  ) {
    return documents.filter((d) => d.kind === slot.kind && !d.title.startsWith('[PHOTO:'));
  }
  return [];
}

export function stripSlotTag(title: string): string {
  return title.replace(/^\[[A-Z0-9_:]+\]\s*/, '').trim() || title;
}
