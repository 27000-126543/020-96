import { useMemo } from "react";
import type { DentalCase, FilterState, MaterialKey } from "@/data/types";
import { MATERIAL_KEYS } from "@/data/types";
import { cases } from "@/data/mock";

export const countMissingMaterials = (c: DentalCase): MaterialKey[] =>
  MATERIAL_KEYS.filter((k) => !c.materialRecord[k]);

export const isCaseComplete = (c: DentalCase): boolean =>
  MATERIAL_KEYS.every((k) => c.materialRecord[k]);

const applyFilter = (list: DentalCase[], f: FilterState): DentalCase[] => {
  return list.filter((c) => {
    if (f.clinicIds.length && !f.clinicIds.includes(c.clinicId)) return false;
    if (f.doctorIds.length && !f.doctorIds.includes(c.doctorId)) return false;
    if (f.caseTypes.length && !f.caseTypes.includes(c.caseType)) return false;
    if (f.dateRange) {
      const [start, end] = f.dateRange;
      if (c.createdAt < start || c.createdAt > end) return false;
    }
    return true;
  });
};

export const useFilteredCases = (filter: FilterState) => {
  const filtered = useMemo(() => applyFilter(cases, filter), [filter]);

  const abnormal = useMemo(
    () => filtered.filter((c) => !isCaseComplete(c)),
    [filtered]
  );

  const completeCount = useMemo(
    () => filtered.filter((c) => isCaseComplete(c)).length,
    [filtered]
  );

  const total = filtered.length;
  const completeRate = total === 0 ? 0 : completeCount / total;

  return { filtered, abnormal, completeCount, total, completeRate };
};
