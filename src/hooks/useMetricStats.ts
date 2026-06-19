import { useMemo } from "react";
import type { DentalCase, MaterialKey } from "@/data/types";
import { MATERIAL_KEYS } from "@/data/types";
import { cases } from "@/data/mock";

export interface ClinicRankItem {
  clinicId: string;
  total: number;
  complete: number;
  rate: number;
}

export interface HeatmapCell {
  clinicId: string;
  materialKey: MaterialKey;
  missingCount: number;
  total: number;
}

export const useMetricStats = (filtered: DentalCase[]) => {
  const auditCount = 0;

  const clinicRank: ClinicRankItem[] = useMemo(() => {
    const byClinic = new Map<string, { total: number; complete: number }>();
    filtered.forEach((c) => {
      const cur = byClinic.get(c.clinicId) ?? { total: 0, complete: 0 };
      cur.total++;
      const allPass = MATERIAL_KEYS.every((k) => c.materialRecord[k]);
      if (allPass) cur.complete++;
      byClinic.set(c.clinicId, cur);
    });
    return Array.from(byClinic.entries())
      .map(([clinicId, v]) => ({
        clinicId,
        total: v.total,
        complete: v.complete,
        rate: v.total === 0 ? 0 : v.complete / v.total,
      }))
      .sort((a, b) => b.rate - a.rate);
  }, [filtered]);

  const heatmap: HeatmapCell[] = useMemo(() => {
    const result: HeatmapCell[] = [];
    const clinics = Array.from(new Set(filtered.map((c) => c.clinicId)));
    clinics.forEach((clinicId) => {
      const cs = filtered.filter((c) => c.clinicId === clinicId);
      MATERIAL_KEYS.forEach((mk) => {
        const missingCount = cs.filter((c) => !c.materialRecord[mk]).length;
        result.push({ clinicId, materialKey: mk, missingCount, total: cs.length });
      });
    });
    return result;
  }, [filtered]);

  return { clinicRank, heatmap, auditCount };
};

export const useTrend = () => {
  return useMemo(() => {
    const all = cases;
    const total = all.length;
    const complete = all.filter((c) => MATERIAL_KEYS.every((k) => c.materialRecord[k])).length;
    return {
      totalTrend: 0.082,
      completeRateTrend: 0.034,
      missingTrend: -0.112,
      auditTrend: 0.186,
      baselineTotal: Math.max(1, Math.floor(total * 0.92)),
      baselineCompleteRate: Math.max(0.5, complete / total - 0.034),
    };
  }, []);
};
