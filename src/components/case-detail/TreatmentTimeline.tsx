import { Card, SectionHeader } from "@/components/ui/Card";
import { STAGE_ORDER, type TreatmentStage as TS } from "@/data/types";
import { cn } from "@/lib/utils";
import {
  UserRound,
  Ruler,
  Glasses,
  SmilePlus,
  RefreshCw,
  CalendarCheck,
  Award,
} from "lucide-react";
import { formatDate } from "@/utils/format";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  初诊: UserRound,
  取模: Ruler,
  试戴: Glasses,
  初戴: SmilePlus,
  复诊1: RefreshCw,
  复诊2: RefreshCw,
  完成: Award,
};

interface Props {
  stages: TS[];
}

export const TreatmentTimeline = ({ stages }: Props) => {
  return (
    <Card>
      <SectionHeader
        title="治疗阶段时间线"
        subtitle="从初诊到完成的关键阶段，当前阶段高亮且带脉冲提示"
        extra={
          <div className="flex items-center gap-2 text-[11px]">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-success-500" /> 已完成
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-brand-700" /> 进行中
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-slate-300" /> 待开始
            </span>
          </div>
        }
      />

      <div className="relative pl-1">
        <div className="absolute left-[18px] top-2 bottom-2 w-px bg-gradient-to-b from-brand-200 via-slate-200 to-slate-100" />

        <ul className="space-y-4">
          {stages.map((s, idx) => {
            const Icon = ICON_MAP[s.stageName] || CalendarCheck;
            const isCurrent = s.status === "current";
            const isDone = s.status === "done";
            return (
              <li key={s.id} className="relative pl-12">
                <div
                  className={cn(
                    "absolute left-0 top-0 w-10 h-10 rounded-xl flex items-center justify-center border-2 transition-all",
                    isDone && "bg-brand-700 border-brand-700 text-white",
                    isCurrent &&
                      "bg-white border-brand-700 text-brand-700",
                    !isDone && !isCurrent && "bg-white border-slate-200 text-slate-400"
                  )}
                >
                  {isCurrent && (
                    <span
                      className="absolute inset-0 rounded-xl bg-brand-600/30 animate-pulse-ring"
                      aria-hidden
                    />
                  )}
                  <Icon className="w-4.5 h-4.5 relative z-10" />
                </div>

                <div
                  className={cn(
                    "rounded-xl border p-3.5 transition-all",
                    isCurrent
                      ? "bg-brand-50/50 border-brand-200"
                      : isDone
                      ? "bg-white border-slate-200"
                      : "bg-slate-50 border-slate-100"
                  )}
                >
                  <div className="flex items-start justify-between gap-3 mb-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={cn(
                          "text-sm font-semibold",
                          isDone ? "text-slate-800" : isCurrent ? "text-brand-800" : "text-slate-500"
                        )}
                      >
                        {s.stageName}
                      </span>
                      {isCurrent && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-700 text-white text-[11px] font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                          当前阶段
                        </span>
                      )}
                      {isDone && (
                        <span className="text-[11px] text-success-600 font-medium">
                          ✓ 已完成
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 tabular-nums whitespace-nowrap">
                      {s.date ? formatDate(s.date) : "预计"}
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <CalendarCheck className="w-3 h-3" />
                    {isDone || isCurrent
                      ? `操作医生：${s.operator || "待填写"}`
                      : "进入该阶段后更新"}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </Card>
  );
};
