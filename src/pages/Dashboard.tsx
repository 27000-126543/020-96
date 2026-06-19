import { FilterBar } from "@/components/dashboard/FilterBar";
import { MetricCards } from "@/components/dashboard/MetricCards";
import { ClinicRankBar } from "@/components/dashboard/ClinicRankBar";
import { MaterialHeatmap } from "@/components/dashboard/MaterialHeatmap";
import { AbnormalCaseTable } from "@/components/dashboard/AbnormalCaseTable";
import { useQcStore } from "@/store/useQcStore";
import { useFilteredCases } from "@/hooks/useFilteredCases";
import { useMetricStats } from "@/hooks/useMetricStats";

export default function Dashboard() {
  const filter = useQcStore((s) => s.filter);
  const auditIds = useQcStore((s) => s.auditCaseIds);
  const { filtered, abnormal, total, completeRate } = useFilteredCases(filter);
  const { clinicRank, heatmap } = useMetricStats(filtered);

  const auditInView = filtered.filter((c) => auditIds.includes(c.id)).length;
  const auditRate = total === 0 ? 0 : auditInView / total;

  return (
    <div className="animate-fade-up">
      <div className="flex items-end justify-between mb-4 pt-1">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-800">
            评估完整度统计
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            检查全口修复病例是否按规范完成评估材料上传，点击缺项病例加入抽查清单。
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
          数据更新于 <span className="font-medium text-slate-700 tabular-nums">今天 09:15</span>
        </div>
      </div>

      <FilterBar />

      <MetricCards
        total={total}
        completeRate={completeRate}
        missingCount={abnormal.length}
        auditRate={auditRate}
        auditTotal={auditInView}
      />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-5">
        <div className="lg:col-span-2">
          <ClinicRankBar data={clinicRank} />
        </div>
        <div className="lg:col-span-3">
          <MaterialHeatmap data={heatmap} />
        </div>
      </div>

      <AbnormalCaseTable cases={abnormal} />
    </div>
  );
}
