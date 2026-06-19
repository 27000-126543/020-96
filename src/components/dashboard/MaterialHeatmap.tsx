import { useState } from "react";
import { Card, SectionHeader } from "@/components/ui/Card";
import {
  MATERIAL_LABELS,
  MATERIAL_KEYS,
  type MaterialKey,
} from "@/data/types";
import { clinics, getClinicShortName } from "@/data/mock";
import type { HeatmapCell } from "@/hooks/useMetricStats";
import { getHeatColor } from "@/utils/color";
import { cn } from "@/lib/utils";

interface Props {
  data: HeatmapCell[];
}

export const MaterialHeatmap = ({ data }: Props) => {
  const [hover, setHover] = useState<{
    clinicId: string;
    key: MaterialKey;
    x: number;
    y: number;
    cell: HeatmapCell;
  } | null>(null);

  const clinicIds = Array.from(new Set(data.map((d) => d.clinicId)));
  const max = Math.max(...data.map((d) => d.missingCount), 1);
  const cellBy = (cid: string, mk: MaterialKey) =>
    data.find((d) => d.clinicId === cid && d.materialKey === mk);

  const totalMissingByMaterial = MATERIAL_KEYS.map((mk) => {
    const sum = data
      .filter((d) => d.materialKey === mk)
      .reduce((s, d) => s + d.missingCount, 0);
    return { key: mk, sum };
  }).sort((a, b) => b.sum - a.sum);
  const orderedKeys = totalMissingByMaterial.map((m) => m.key);

  return (
    <Card hoverable className="relative">
      <SectionHeader
        title="材料缺失热力分布"
        subtitle="颜色越深表示缺失频次越高，按总缺失数自动排序"
        extra={
          <div className="flex items-center gap-2 text-[11px] text-slate-500">
            <span>缺失数</span>
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-sm bg-[#F0FDFA]" />
              <div className="w-3 h-3 rounded-sm bg-[#99F6E4]" />
              <div className="w-3 h-3 rounded-sm bg-[#2DD4BF]" />
              <div className="w-3 h-3 rounded-sm bg-[#0F766E]" />
            </div>
            <span className="tabular-nums">0 ~ {max}</span>
          </div>
        }
      />

      <div className="overflow-auto -mx-2 px-2">
        <table className="w-full min-w-[520px] border-collapse">
          <thead>
            <tr>
              <th className="text-left text-[11px] font-medium text-slate-500 pb-2 pr-3 w-[140px] sticky left-0 bg-white z-10">
                材料类型
              </th>
              {clinicIds.map((cid) => (
                <th
                  key={cid}
                  className="text-[11px] font-medium text-slate-500 pb-2 px-1 text-center"
                >
                  <div className="whitespace-nowrap">{getClinicShortName(cid)}</div>
                </th>
              ))}
              <th className="text-[11px] font-medium text-slate-500 pb-2 pl-2 w-14 text-right">
                合计
              </th>
            </tr>
          </thead>
          <tbody>
            {orderedKeys.map((mk) => {
              const rowSum = data
                .filter((d) => d.materialKey === mk)
                .reduce((s, d) => s + d.missingCount, 0);
              return (
                <tr key={mk}>
                  <td className="py-1 pr-3 text-sm font-medium text-slate-700 whitespace-nowrap sticky left-0 bg-white z-10">
                    {MATERIAL_LABELS[mk]}
                  </td>
                  {clinicIds.map((cid) => {
                    const cell = cellBy(cid, mk);
                    const v = cell?.missingCount ?? 0;
                    const bg = getHeatColor(v, 0, max);
                    const textDark = v / max > 0.55;
                    return (
                      <td key={cid} className="p-1">
                        <button
                          type="button"
                          onMouseEnter={(e) =>
                            cell &&
                            setHover({
                              clinicId: cid,
                              key: mk,
                              x: e.clientX,
                              y: e.clientY,
                              cell,
                            })
                          }
                          onMouseLeave={() => setHover(null)}
                          className={cn(
                            "w-full h-10 rounded-md flex items-center justify-center text-xs font-semibold tabular-nums transition-all duration-150",
                            textDark ? "text-white" : "text-slate-700",
                            "hover:scale-105 hover:shadow-md"
                          )}
                          style={{ backgroundColor: bg }}
                        >
                          {v === 0 ? "·" : v}
                        </button>
                      </td>
                    );
                  })}
                  <td className="pl-2 text-right text-xs font-semibold text-slate-700 tabular-nums">
                    {rowSum}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {hover && (
        <div
          className="fixed z-50 pointer-events-none px-3 py-2 rounded-lg bg-slate-900 text-white text-xs shadow-lg animate-fade-up"
          style={{ left: hover.x + 14, top: hover.y - 10 }}
        >
          <div className="font-medium mb-0.5">
            {getClinicShortName(hover.clinicId)} · {MATERIAL_LABELS[hover.key]}
          </div>
          <div className="text-slate-300 tabular-nums">
            缺失 <span className="text-warn-400 font-semibold">{hover.cell.missingCount}</span> /{" "}
            全部病例 {hover.cell.total} · 占比{" "}
            {((hover.cell.missingCount / Math.max(1, hover.cell.total)) * 100).toFixed(0)}%
          </div>
        </div>
      )}
    </Card>
  );
};
