import { useState } from "react";
import { Card, SectionHeader } from "@/components/ui/Card";
import {
  DIMENSION_KEYS,
  DIMENSION_LABELS,
  type CompareDimension,
  type CompareScore,
} from "@/data/types";
import { cn } from "@/lib/utils";
import { ArrowUpDown, TrendingDown, TrendingUp, Minus } from "lucide-react";

interface Props {
  data: CompareScore[];
  type: "doctor" | "clinic";
}

type SortState = { dim: CompareDimension | "avg" | null; dir: "asc" | "desc" };

const THRESHOLD = 60;

export const ClinicCompareTable = ({ data, type }: Props) => {
  const [sort, setSort] = useState<SortState>({ dim: "avg", dir: "desc" });

  const avgOf = (it: CompareScore) =>
    DIMENSION_KEYS.reduce((s, d) => s + it.scores[d], 0) / DIMENSION_KEYS.length;

  const sorted = [...data].sort((a, b) => {
    let va = 0, vb = 0;
    if (sort.dim === null) return 0;
    if (sort.dim === "avg") {
      va = avgOf(a);
      vb = avgOf(b);
    } else {
      va = a.scores[sort.dim];
      vb = b.scores[sort.dim];
    }
    return sort.dir === "desc" ? vb - va : va - vb;
  });

  const toggleSort = (dim: SortState["dim"]) => {
    setSort((prev) => {
      if (prev.dim === dim) {
        return { dim, dir: prev.dir === "desc" ? "asc" : "desc" };
      }
      return { dim, dir: "desc" };
    });
  };

  const icon = (dir: "asc" | "desc") =>
    dir === "desc" ? <TrendingDown className="w-3 h-3" /> : <TrendingUp className="w-3 h-3" />;

  const ThCell = ({
    dim,
    label,
    align = "center",
  }: {
    dim: CompareDimension | "avg";
    label: string;
    align?: "left" | "center" | "right";
  }) => {
    const active = sort.dim === dim;
    return (
      <th
        className={cn(
          "px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-slate-500 cursor-pointer select-none hover:text-brand-700 transition",
          align === "right" && "text-right",
          align === "left" && "text-left"
        )}
        onClick={() => toggleSort(dim)}
      >
        <span className="inline-flex items-center gap-1">
          {label}
          {active ? (
            icon(sort.dir)
          ) : (
            <ArrowUpDown className="w-3 h-3 text-slate-400" />
          )}
        </span>
      </th>
    );
  };

  return (
    <Card padding="none">
      <div className="p-5 pb-3">
        <SectionHeader
          title={`${type === "doctor" ? "医生" : "门店"}横向对比表`}
          subtitle={`低于 ${THRESHOLD} 分的维度将高亮标注，建议纳入月度质控培训计划`}
          className="mb-0"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50/70 border-y border-slate-100">
              <th className="px-4 py-2 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500 w-10">
                #
              </th>
              <th className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500">
                {type === "doctor" ? "医生" : "门店"}
              </th>
              {DIMENSION_KEYS.map((d) => (
                <ThCell key={d} dim={d} label={DIMENSION_LABELS[d]} />
              ))}
              <ThCell dim="avg" label="综合得分" align="right" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sorted.length === 0 && (
              <tr>
                <td
                  colSpan={DIMENSION_KEYS.length + 3}
                  className="px-5 py-12 text-center text-sm text-slate-500"
                >
                  请在上方选择至少一个{type === "doctor" ? "医生" : "门店"}
                </td>
              </tr>
            )}
            {sorted.map((item, idx) => {
              const avg = avgOf(item);
              return (
                <tr
                  key={item.id}
                  className={cn(
                    "transition-colors group",
                    idx < 3 && "bg-brand-50/20",
                    "hover:bg-slate-50"
                  )}
                >
                  <td className="px-4 py-3 text-[11px] text-slate-500 tabular-nums">
                    <span
                      className={cn(
                        "inline-flex items-center justify-center w-6 h-6 rounded-md text-[11px] font-semibold",
                        idx === 0
                          ? "bg-brand-700 text-white"
                          : idx === 1
                          ? "bg-brand-600/80 text-white"
                          : idx === 2
                          ? "bg-brand-500/60 text-white"
                          : "text-slate-500"
                      )}
                    >
                      {idx + 1}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <div className="text-sm font-semibold text-slate-800">{item.name}</div>
                    <div className="text-[11px] text-slate-500">
                      {item.habitTags.length} 项习惯标签
                    </div>
                  </td>
                  {DIMENSION_KEYS.map((d) => {
                    const v = item.scores[d];
                    const low = v < THRESHOLD;
                    return (
                      <td key={d} className="px-3 py-3">
                        <div className="relative">
                          {low && (
                            <div className="absolute -left-1 top-1 bottom-1 w-0.5 rounded-full bg-danger-500" />
                          )}
                          <div className="relative">
                            <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className={cn(
                                  "h-full rounded-full transition-all duration-500",
                                  low
                                    ? "bg-gradient-to-r from-danger-400 to-danger-600"
                                    : "bg-gradient-to-r from-brand-400 to-brand-700"
                                )}
                                style={{ width: `${v}%` }}
                              />
                            </div>
                            <div
                              className={cn(
                                "mt-1 text-[11px] font-semibold tabular-nums text-right",
                                low ? "text-danger-600" : "text-slate-700"
                              )}
                            >
                              {v}
                              {low && (
                                <span className="ml-1 inline-flex items-center text-danger-500">
                                  <Minus className="w-3 h-3" />低
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                    );
                  })}
                  <td className="px-3 py-3 text-right">
                    <div
                      className={cn(
                        "inline-flex items-center justify-center min-w-[56px] px-2.5 py-1.5 rounded-lg text-sm font-bold tabular-nums",
                        avg >= 85
                          ? "bg-success-50 text-success-700"
                          : avg >= 70
                          ? "bg-brand-50 text-brand-700"
                          : "bg-warn-50 text-warn-700"
                      )}
                    >
                      {avg.toFixed(0)}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {sorted.length > 0 && (
        <div className="px-5 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <div>
            综合得分 = 五维得分算术平均。
            <span className="text-success-600 font-medium ml-1">≥85 优秀</span>
            <span className="text-brand-600 font-medium ml-2">70–84 良好</span>
            <span className="text-warn-600 font-medium ml-2">{`<70 待提升`}</span>
          </div>
          <div>
            阈值线：<span className="font-semibold text-danger-600">{THRESHOLD} 分</span>
            ，低于该值进入培训名单
          </div>
        </div>
      )}
    </Card>
  );
};
