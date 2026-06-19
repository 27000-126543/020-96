import type { CompareScore, CompareDimension } from "../types";
import { DIMENSION_KEYS } from "../types";
import { clinics, doctors } from "./index";
import { randomBetween } from "@/utils/format";

const habitPoolByIssue = {
  verticalDistance: ["缺少垂直距离复核", "垂直距离记录过于简单"],
  revisit: ["复诊咬合调整记录偏少", "缺少复诊调记录"],
  centric: ["正中关系记录不完整", "未使用哥特式弓描记"],
  occlusal: ["咬合接触记录缺失", "未记录双侧平衡咬合"],
  face: ["缺少面像照正面位", "面像照未按规范拍摄"],
};

const buildHabitTags = (doctorId: string) => {
  const mapping: Record<string, [keyof typeof habitPoolByIssue, number][]> = {
    "d-03": [["verticalDistance", 4]],
    "d-04": [["revisit", 5], ["verticalDistance", 2]],
    "d-07": [["revisit", 3]],
    "d-08": [["centric", 3], ["verticalDistance", 4]],
    "d-11": [["occlusal", 3]],
    "d-14": [["revisit", 4], ["face", 2]],
    "d-17": [["verticalDistance", 5], ["revisit", 3]],
    "d-20": [["centric", 4], ["occlusal", 2]],
    "d-10": [["revisit", 2]],
    "d-13": [["verticalDistance", 3]],
  };
  const cfg = mapping[doctorId] || [];
  const tags: { label: string; count: number }[] = [];
  cfg.forEach(([issue, baseCnt]) => {
    const options = habitPoolByIssue[issue];
    const label = options[randomBetween(0, options.length - 1)];
    tags.push({ label, count: baseCnt + randomBetween(-1, 2) });
  });
  if (tags.length === 0) {
    tags.push({ label: "记录完整度待提升", count: 1 });
  }
  return tags.filter((t) => t.count > 0);
};

const scoreByDoctor: Record<string, Record<CompareDimension, number>> = {
  "d-01": { materialIntegrity: 96, processStandard: 94, revisitTimely: 95, recordDetail: 92, reviewIntegrity: 97 },
  "d-02": { materialIntegrity: 92, processStandard: 90, revisitTimely: 88, recordDetail: 86, reviewIntegrity: 93 },
  "d-03": { materialIntegrity: 78, processStandard: 82, revisitTimely: 80, recordDetail: 75, reviewIntegrity: 68 },
  "d-04": { materialIntegrity: 65, processStandard: 72, revisitTimely: 62, recordDetail: 68, reviewIntegrity: 70 },
  "d-05": { materialIntegrity: 97, processStandard: 95, revisitTimely: 96, recordDetail: 94, reviewIntegrity: 96 },
  "d-06": { materialIntegrity: 88, processStandard: 86, revisitTimely: 84, recordDetail: 85, reviewIntegrity: 89 },
  "d-07": { materialIntegrity: 82, processStandard: 80, revisitTimely: 72, recordDetail: 78, reviewIntegrity: 81 },
  "d-08": { materialIntegrity: 70, processStandard: 74, revisitTimely: 76, recordDetail: 70, reviewIntegrity: 65 },
  "d-09": { materialIntegrity: 90, processStandard: 92, revisitTimely: 88, recordDetail: 91, reviewIntegrity: 89 },
  "d-10": { materialIntegrity: 76, processStandard: 78, revisitTimely: 70, recordDetail: 75, reviewIntegrity: 78 },
  "d-11": { materialIntegrity: 80, processStandard: 76, revisitTimely: 82, recordDetail: 72, reviewIntegrity: 84 },
  "d-12": { materialIntegrity: 91, processStandard: 88, revisitTimely: 90, recordDetail: 87, reviewIntegrity: 92 },
  "d-13": { materialIntegrity: 83, processStandard: 82, revisitTimely: 84, recordDetail: 80, reviewIntegrity: 74 },
  "d-14": { materialIntegrity: 68, processStandard: 72, revisitTimely: 66, recordDetail: 70, reviewIntegrity: 76 },
  "d-15": { materialIntegrity: 93, processStandard: 94, revisitTimely: 92, recordDetail: 93, reviewIntegrity: 91 },
  "d-16": { materialIntegrity: 87, processStandard: 85, revisitTimely: 88, recordDetail: 83, reviewIntegrity: 86 },
  "d-17": { materialIntegrity: 64, processStandard: 68, revisitTimely: 70, recordDetail: 66, reviewIntegrity: 62 },
  "d-18": { materialIntegrity: 89, processStandard: 90, revisitTimely: 85, recordDetail: 88, reviewIntegrity: 87 },
  "d-19": { materialIntegrity: 85, processStandard: 83, revisitTimely: 82, recordDetail: 81, reviewIntegrity: 84 },
  "d-20": { materialIntegrity: 72, processStandard: 70, revisitTimely: 74, recordDetail: 68, reviewIntegrity: 73 },
};

export const doctorCompareScores: CompareScore[] = doctors.map((d) => {
  const s = scoreByDoctor[d.id];
  return {
    id: d.id,
    name: d.name,
    type: "doctor",
    scores: s
      ? s
      : DIMENSION_KEYS.reduce((acc, k) => {
          acc[k] = randomBetween(70, 95);
          return acc;
        }, {} as Record<CompareDimension, number>),
    habitTags: buildHabitTags(d.id),
  };
});

export const clinicCompareScores: CompareScore[] = clinics.map((c) => {
  const docScores = doctorCompareScores.filter(
    (s) => doctors.find((d) => d.id === s.id)?.clinicId === c.id
  );
  const mean = DIMENSION_KEYS.reduce((acc, dim) => {
    const vals = docScores.map((s) => s.scores[dim]);
    acc[dim] = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
    return acc;
  }, {} as Record<CompareDimension, number>);
  const mergedTags = new Map<string, number>();
  docScores.forEach((s) =>
    s.habitTags.forEach((t) => mergedTags.set(t.label, (mergedTags.get(t.label) || 0) + t.count))
  );
  const tags = Array.from(mergedTags.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);
  return {
    id: c.id,
    name: c.city + "店",
    type: "clinic",
    scores: mean,
    habitTags: tags,
  };
});
