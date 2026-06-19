import { Card, SectionHeader } from "@/components/ui/Card";
import { AlertTriangle, Eye } from "lucide-react";
import type { ClinicRankItem } from "@/hooks/useMetricStats";
import { getClinicShortName } from "@/data/mock";
import { cn } from "@/lib/utils";
import { useQcStore } from "@/store/useQcStore";
import { formatPercent, toFixed } from "@/utils/format";

interface Props {
  data: ClinicRankItem[];
  onDrilldown?: (clinicId: string) => void;
}

export const ClinicRankBar = ({ data, onDrilldown }: Props) => {
  const filterClinicIds = useQcStore((s) => s.filter.clinicIds);
  const setClinic = useQcStore((s) => s.setClinicIds);

  const max = Math.max(...data.map((d) => d.rate), 0.01);
  const maxBarValue = Math.min(1, max * 1.1);

  const toggle = (id: string) => {
    onDrilldown?.(id);
    const isSelected = filterClinicIds.includes(id);
    setClinic(isSelected ? [] : [id]);
  };

  return (
    <Card hoverable>
      <SectionHeader
        title="门店完整度排行"
        subtitle="完整率 = 材料齐全病例 / 全部病例，80% 为关注阈值"
        extra={
          <div className="text-xs text-slate-500">
            共 <span className="font-semibold text-slate-700">{data.length}</span> 家门店
          </div>
        }
      />
      <div className="space-y-3">
        {data.length === 0 && (
          <div className="py-8 text-center text-sm text-slate-500">暂无数据</div>
        )}
        {data.map((row, idx) => {
          const short = getClinicShortName(row.clinicId);
          const pct = row.rate;
          const belowThreshold = pct < 0.8;
          const selected = filterClinicIds.includes(row.clinicId);
          const barPct = (pct / maxBarValue) * 100;
          return (
            <div key={row.clinicId} className="group">
              <div className="flex items-center gap-3 mb-1.5">
                <span
                  className={cn(
                    "w-6 h-6 rounded-md flex items-center justify-center text-[11px] font-semibold",
                    idx < 3
                      ? "bg-brand-50 text-brand-700"
                      : "bg-slate-100 text-slate-500"
                  )}
                >
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-medium text-slate-700 truncate">{short}</span>
                      {belowThreshold && (
                        <span
                          className="flex items-center gap-0.5 text-[11px] text-warn-600"
                          title="完整率低于 80%"
                        >
                          <AlertTriangle className="w-3.5 h-3.5" />
                          待关注
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-[11px] text-slate-500">
                        {row.complete}/{row.total}
                      </span>
                      <span className="text-sm font-semibold tabular-nums text-slate-800 w-14 text-right">
                        {formatPercent(pct, 0)}
                      </span>
                    </div>
                  </div>
                  <div className="relative h-6 mt-0.5">
                    <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-3 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          belowThreshold
                            ? "bg-gradient-to-r from-warn-400 to-warn-600"
                            : "bg-gradient-to-r from-brand-400 to-brand-700"
                        )}
                        style={{ width: `${barPct}%` }}
                      />
                    </div>
                    <div
                      className="absolute top-1/2 -translate-y-1/2 h-4 w-px bg-slate-300"
                      style={{ left: `${(0.8 / maxBarValue) * 100}%` }}
                      title="80% 阈值"
                    />
                  </div>
                </div>
                <button
                  onClick={() => toggle(row.clinicId)}
                  className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center transition",
                    selected
                      ? "bg-brand-700 text-white"
                      : "text-slate-400 opacity-0 group-hover:opacity-100 hover:bg-slate-100 hover:text-brand-700"
                  )}
                  title={selected ? "查看全部门店" : "只看该门店"}
                >
                  <Eye className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
