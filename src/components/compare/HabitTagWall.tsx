import { useState, useMemo } from "react";
import { Card, SectionHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { CompareScore } from "@/data/types";
import { tagFrequencyColor } from "@/utils/color";
import { cn } from "@/lib/utils";
import { FilterX, Lightbulb } from "lucide-react";

interface Props {
  data: CompareScore[];
  onTagFilter?: (tagLabel: string | null) => void;
}

export const HabitTagWall = ({ data, onTagFilter }: Props) => {
  const [active, setActive] = useState<string | null>(null);

  const allTags = useMemo(() => {
    const map = new Map<string, { label: string; count: number; owners: string[] }>();
    data.forEach((item) => {
      item.habitTags.forEach((t) => {
        const cur = map.get(t.label) ?? { label: t.label, count: 0, owners: [] };
        cur.count += t.count;
        cur.owners.push(item.name);
        map.set(t.label, cur);
      });
    });
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [data]);

  const max = Math.max(1, ...allTags.map((t) => t.count));

  const handleClick = (label: string) => {
    const next = active === label ? null : label;
    setActive(next);
    onTagFilter?.(next);
  };

  return (
    <Card hoverable>
      <SectionHeader
        title="异常习惯标签墙"
        subtitle="系统自动识别的高频流程薄弱项，点击标签可筛选对应对象"
        extra={
          <div className="flex items-center gap-2">
            {active && (
              <button
                type="button"
                onClick={() => {
                  setActive(null);
                  onTagFilter?.(null);
                }}
                className="qc-btn-ghost h-8 text-xs border border-slate-200 bg-white"
              >
                <FilterX className="w-3.5 h-3.5" /> 清除筛选
              </button>
            )}
            <Badge tone="outline">共 {allTags.length} 项</Badge>
          </div>
        }
      />

      {allTags.length === 0 ? (
        <div className="py-10 text-center text-sm text-slate-500">
          <Lightbulb className="w-8 h-8 mx-auto mb-2 text-slate-300" />
          所选对象未识别出异常习惯，保持得很好！
        </div>
      ) : (
        <div className="flex flex-wrap gap-2.5">
          {allTags.map((t) => {
            const bg = tagFrequencyColor(t.count, max);
            const isDark = t.count / max > 0.55;
            const isActive = active === t.label;
            return (
              <button
                key={t.label}
                type="button"
                onClick={() => handleClick(t.label)}
                className={cn(
                  "relative group px-3.5 py-2 rounded-lg border transition-all text-left",
                  "hover:-translate-y-0.5 hover:shadow-md",
                  isActive
                    ? "ring-2 ring-brand-500 ring-offset-1 border-transparent"
                    : "border-transparent"
                )}
                style={{ backgroundColor: bg }}
              >
                <div
                  className={cn(
                    "text-xs font-semibold",
                    isDark ? "text-white" : "text-slate-800"
                  )}
                >
                  {t.label}
                </div>
                <div
                  className={cn(
                    "flex items-center justify-between gap-2 mt-1",
                    isDark ? "text-white/80" : "text-slate-600"
                  )}
                >
                  <span className="text-[11px]">
                    {t.owners.length} 个对象
                  </span>
                  <span
                    className={cn(
                      "px-1.5 py-0.5 rounded-md text-[11px] font-bold",
                      isDark ? "bg-white/20 text-white" : "bg-white/60 text-slate-700"
                    )}
                  >
                    ×{t.count}
                  </span>
                </div>
                <div
                  className={cn(
                    "absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition pointer-events-none z-10",
                  )}
                >
                  <div className="px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-[11px] whitespace-nowrap shadow-lg">
                    涉及：{t.owners.join("、")}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {active && (
        <div className="mt-4 pt-4 border-t border-dashed border-slate-200">
          <div className="flex items-center gap-2 text-xs text-brand-700">
            <Lightbulb className="w-3.5 h-3.5 flex-shrink-0" />
            <div>
              质控建议：针对「<span className="font-semibold">{active}</span>
              」问题，建议在月度质控会议中安排对应 SOP 流程复训，联系教学部制作教学小视频。
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};
