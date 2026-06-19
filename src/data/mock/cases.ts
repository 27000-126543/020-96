import type {
  DentalCase,
  CaseType,
  StageName,
  StageStatus,
  MaterialKey,
  TreatmentStage,
  DoctorNote,
} from "../types";
import { STAGE_ORDER, CASE_TYPES, MATERIAL_KEYS } from "../types";
import { clinics } from "./clinics";
import { doctors } from "./doctors";
import { pickOne, randomBetween, addDays, todayISO } from "@/utils/format";

const patientFirstNames = [
  "张", "李", "王", "赵", "刘", "陈", "杨", "黄", "周", "吴",
  "徐", "孙", "胡", "朱", "高", "林", "何", "郭", "马", "罗",
];
const patientLastNames = [
  "伟", "芳", "娜", "敏", "静", "强", "磊", "洋", "勇", "艳",
  "军", "杰", "娟", "涛", "明", "超", "秀英", "霞", "平", "刚",
];

const caseDoctorProfile: Record<string, { missPattern: MaterialKey[]; noteStyle: string }> = {
  "d-03": { missPattern: ["verticalDistance"], noteStyle: "简洁" },
  "d-04": { missPattern: ["revisitAdjust", "verticalDistance"], noteStyle: "简短" },
  "d-07": { missPattern: ["revisitAdjust"], noteStyle: "标准" },
  "d-08": { missPattern: ["centricRelation", "verticalDistance"], noteStyle: "简洁" },
  "d-11": { missPattern: ["occlusalContact"], noteStyle: "详细" },
  "d-14": { missPattern: ["revisitAdjust", "facePhoto"], noteStyle: "简短" },
  "d-17": { missPattern: ["verticalDistance", "revisitAdjust"], noteStyle: "标准" },
  "d-20": { missPattern: ["centricRelation", "occlusalContact"], noteStyle: "简洁" },
  "d-10": { missPattern: ["revisitAdjust"], noteStyle: "详细" },
  "d-13": { missPattern: ["verticalDistance"], noteStyle: "标准" },
};

const generatePatientName = () => pickOne(patientFirstNames) + pickOne(patientLastNames);

const generateStages = (caseId: string, baseDate: string, currentIdx: number, operator: string): TreatmentStage[] => {
  return STAGE_ORDER.map((name, idx) => {
    let status: StageStatus = "pending";
    let date = "";
    if (idx < currentIdx) {
      status = "done";
      date = addDays(baseDate, idx * randomBetween(4, 10));
    } else if (idx === currentIdx) {
      status = "current";
      date = addDays(baseDate, idx * randomBetween(5, 9));
    }
    return {
      id: `${caseId}-stg-${idx}`,
      caseId,
      stageName: name,
      status,
      date,
      operator: idx < currentIdx ? operator : "",
    };
  });
};

const generateNotes = (caseId: string, baseDate: string, style: string, count: number): DoctorNote[] => {
  const templatesByStyle: Record<string, string[]> = {
    简洁: [
      "患者配合度良好，咬合位稳定。",
      "取模清晰，边缘整塑到位。",
      "初戴无明显压痛，嘱一周后复诊。",
    ],
    详细: [
      "患者72岁，牙槽嵴吸收中度，上颌结节肥大需缓冲。面弓转移记录哥特式弓轨迹，垂直距离息止颌间隙3mm。",
      "试戴时检查正中关系稳定，前伸及侧方咬合平衡，双侧颞下颌关节无弹响。美学区牙位排列符合面型。",
      "初戴3天后复诊，左下牙槽嵴顶有两处压痛点，已调磨抛光。患者自述咀嚼效率较前明显提高。",
    ],
    标准: [
      "初诊：主诉咀嚼无力，既往全口义齿使用10年，固位差。检查上下颌牙槽嵴丰满度尚可，颌间距离足够。",
      "取模：采用二次印模法，个别托盘边缘整塑2mm。正中关系记录用哥特式弓描记确定正中位。",
      "复诊：戴牙两周后复查，咬合接触均匀（>90%），患者进食舒适。建议每月定期复查一次。",
    ],
    简短: [
      "常规处理，无特殊。",
      "按计划进行。",
      "状态良好，约复诊。",
    ],
  };
  const templates = templatesByStyle[style] || templatesByStyle["标准"];
  return Array.from({ length: count }, (_, i) => ({
    id: `${caseId}-note-${i}`,
    caseId,
    content: templates[i % templates.length],
    createdAt: addDays(baseDate, i * randomBetween(3, 8)),
  }));
};

const buildMaterial = (caseId: string, doctorId: string, currentIdx: number, baseDate: string) => {
  const profile = caseDoctorProfile[doctorId] || { missPattern: [], noteStyle: "标准" };
  const material: DentalCase["materialRecord"] = {
    caseId,
    facePhoto: true,
    facePhotoAt: addDays(baseDate, 0),
    centricRelation: true,
    centricRelationAt: addDays(baseDate, 6),
    occlusalContact: true,
    occlusalContactAt: addDays(baseDate, 14),
    verticalDistance: true,
    verticalDistanceAt: addDays(baseDate, 6),
    revisitAdjust: true,
    revisitAdjustAt: addDays(baseDate, 30),
  };
  const extraMissChance = randomBetween(0, 100) < 25;
  const missed = new Set<MaterialKey>(profile.missPattern);
  if (extraMissChance) {
    const others = MATERIAL_KEYS.filter((k) => !missed.has(k));
    if (others.length) missed.add(pickOne(others));
  }
  if (currentIdx < 2) {
    if (!material.occlusalContactAt) missed.add("occlusalContact");
    missed.delete("revisitAdjust");
    material.revisitAdjust = false;
    delete material.revisitAdjustAt;
  }
  if (currentIdx < 1) {
    missed.delete("centricRelation");
    missed.delete("occlusalContact");
    missed.delete("verticalDistance");
  }
  missed.forEach((k) => {
    material[k] = false;
    const dateKey = `${k}At` as keyof typeof material;
    delete material[dateKey];
  });
  return material;
};

const generateCases = (): DentalCase[] => {
  const list: DentalCase[] = [];
  const today = todayISO();
  let caseIdx = 1;
  const countsPerClinic = [18, 15, 16, 14, 13, 14];
  clinics.forEach((clinic, ci) => {
    const clinicDocs = doctors.filter((d) => d.clinicId === clinic.id);
    const count = countsPerClinic[ci];
    for (let i = 0; i < count; i++) {
      const doctor = pickOne(clinicDocs);
      const profile = caseDoctorProfile[doctor.id] || { missPattern: [], noteStyle: "标准" };
      const caseId = `CASE-${(20260000 + caseIdx).toString()}`;
      const createdDaysAgo = randomBetween(3, 85);
      const createdAt = addDays(today, -createdDaysAgo);
      const caseType: CaseType = pickOne(CASE_TYPES);
      const currentStageIdx =
        caseType === "局部可摘"
          ? randomBetween(0, 4)
          : caseType === "咬合重建"
          ? randomBetween(1, 6)
          : randomBetween(0, 6);
      const currentStage: StageName = STAGE_ORDER[Math.min(currentStageIdx, STAGE_ORDER.length - 1)];
      const material = buildMaterial(caseId, doctor.id, currentStageIdx, createdAt);
      const stages = generateStages(caseId, createdAt, currentStageIdx, doctor.name);
      const noteCount = randomBetween(1, 3);
      const notes = generateNotes(caseId, createdAt, profile.noteStyle, noteCount);
      list.push({
        id: caseId,
        patientName: generatePatientName(),
        patientAge: randomBetween(55, 86),
        patientGender: Math.random() < 0.45 ? "男" : "女",
        doctorId: doctor.id,
        clinicId: clinic.id,
        caseType,
        currentStage,
        createdAt,
        materialRecord: material,
        stages,
        notes,
      });
      caseIdx++;
    }
  });
  return list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
};

export const cases: DentalCase[] = generateCases();

export const defaultAuditCaseIds = cases
  .filter((c) => {
    const m = c.materialRecord;
    const missingCount = MATERIAL_KEYS.filter((k) => !m[k]).length;
    return missingCount >= 2;
  })
  .slice(0, 9)
  .map((c) => c.id);

export const getCaseById = (id: string): DentalCase | undefined =>
  cases.find((c) => c.id === id);
