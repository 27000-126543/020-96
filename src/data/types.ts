export interface Clinic {
  id: string;
  name: string;
  city: string;
  establishedYear: number;
}

export type DoctorTitle = "主任医师" | "副主任医师" | "主治医师" | "执业医师";

export interface Doctor {
  id: string;
  name: string;
  clinicId: string;
  title: DoctorTitle;
  yearsExperience: number;
}

export type MaterialKey =
  | "facePhoto"
  | "centricRelation"
  | "occlusalContact"
  | "verticalDistance"
  | "revisitAdjust";

export const MATERIAL_LABELS: Record<MaterialKey, string> = {
  facePhoto: "面像照",
  centricRelation: "正中关系记录",
  occlusalContact: "咬合接触记录",
  verticalDistance: "垂直距离复核",
  revisitAdjust: "复诊咬合调整记录",
};

export const MATERIAL_KEYS: MaterialKey[] = [
  "facePhoto",
  "centricRelation",
  "occlusalContact",
  "verticalDistance",
  "revisitAdjust",
];

export interface MaterialRecord {
  caseId: string;
  facePhoto: boolean;
  facePhotoAt?: string;
  centricRelation: boolean;
  centricRelationAt?: string;
  occlusalContact: boolean;
  occlusalContactAt?: string;
  verticalDistance: boolean;
  verticalDistanceAt?: string;
  revisitAdjust: boolean;
  revisitAdjustAt?: string;
}

export type StageName = "初诊" | "取模" | "试戴" | "初戴" | "复诊1" | "复诊2" | "完成";
export type StageStatus = "done" | "current" | "pending";

export const STAGE_ORDER: StageName[] = ["初诊", "取模", "试戴", "初戴", "复诊1", "复诊2", "完成"];

export interface TreatmentStage {
  id: string;
  caseId: string;
  stageName: StageName;
  status: StageStatus;
  date: string;
  operator: string;
}

export interface DoctorNote {
  id: string;
  caseId: string;
  content: string;
  createdAt: string;
}

export type CaseType = "全口义齿" | "全口种植修复" | "咬合重建" | "局部可摘";

export const CASE_TYPES: CaseType[] = ["全口义齿", "全口种植修复", "咬合重建", "局部可摘"];

export interface DentalCase {
  id: string;
  patientName: string;
  patientAge: number;
  patientGender: "男" | "女";
  doctorId: string;
  clinicId: string;
  caseType: CaseType;
  currentStage: StageName;
  createdAt: string;
  materialRecord: MaterialRecord;
  stages: TreatmentStage[];
  notes: DoctorNote[];
}

export interface QcAudit {
  id: string;
  caseId: string;
  severity: 1 | 2 | 3;
  opinion: string;
  addedToList: boolean;
  createdAt: string;
}

export type CompareDimension =
  | "materialIntegrity"
  | "processStandard"
  | "revisitTimely"
  | "recordDetail"
  | "reviewIntegrity";

export const DIMENSION_LABELS: Record<CompareDimension, string> = {
  materialIntegrity: "材料完整性",
  processStandard: "流程规范性",
  revisitTimely: "复诊及时性",
  recordDetail: "记录详细度",
  reviewIntegrity: "复核完整度",
};

export const DIMENSION_KEYS: CompareDimension[] = [
  "materialIntegrity",
  "processStandard",
  "revisitTimely",
  "recordDetail",
  "reviewIntegrity",
];

export interface CompareScore {
  id: string;
  name: string;
  type: "doctor" | "clinic";
  scores: Record<CompareDimension, number>;
  habitTags: { label: string; count: number }[];
}

export interface FilterState {
  clinicIds: string[];
  doctorIds: string[];
  caseTypes: CaseType[];
  dateRange: [string, string] | null;
}

export type MaterialStatus = "complete" | "missing" | "review";

export const MATERIAL_STATUS_LABEL: Record<MaterialStatus, string> = {
  complete: "已上传",
  missing: "缺失",
  review: "待复核",
};
