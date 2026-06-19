import { Card, SectionHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StickyNote, User2, Clock, MessageSquareWarning } from "lucide-react";
import type { DoctorNote, DentalCase } from "@/data/types";
import { getDoctorName } from "@/data/mock";
import { formatDate, formatDateTime } from "@/utils/format";

interface Props {
  notes: DoctorNote[];
  caseData: DentalCase;
}

const MISSING_EXPLANATIONS = [
  "患者暂未进入复诊阶段，后续补传",
  "材料系统上传延迟，预计今日内补全",
  "纸质记录已保存，电子档待扫描导入",
];

export const DoctorNotes = ({ notes, caseData }: Props) => {
  const missing = (["verticalDistance", "revisitAdjust"] as const).filter(
    (k) => !caseData.materialRecord[k]
  );
  const hasMissing = missing.length > 0;

  return (
    <Card>
      <SectionHeader
        title="医生备注与说明"
        subtitle="主治医生填写的临床观察与特殊情况，质控时请综合判断"
        extra={<Badge tone="outline">共 {notes.length} 条</Badge>}
      />

      {hasMissing && (
        <div className="mb-4 rounded-xl border border-warn-200 bg-warn-50/60 p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-warn-100 text-warn-600 flex items-center justify-center flex-shrink-0">
              <MessageSquareWarning className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <div className="text-sm font-semibold text-warn-700 mb-1">
                关于缺项材料的医生补充解释
              </div>
              <ul className="text-xs text-warn-700/90 space-y-1.5 leading-5">
                {missing.map((k, idx) => (
                  <li key={k} className="flex gap-2">
                    <span className="text-warn-500">·</span>
                    <span>
                      {k === "verticalDistance" ? "垂直距离复核" : "复诊咬合调整记录"}：
                      {MISSING_EXPLANATIONS[idx % MISSING_EXPLANATIONS.length]}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 text-[11px] text-warn-600/80">
                备注：系统仅用于核查流程完整度，临床判断以主治医生意见为准
              </div>
            </div>
          </div>
        </div>
      )}

      <ul className="space-y-3">
        {notes.length === 0 && (
          <li className="py-8 text-center text-sm text-slate-500">暂无医生备注</li>
        )}
        {notes.map((n, idx) => (
          <li
            key={n.id}
            className="relative pl-10 animate-fade-up"
            style={{ animationDelay: `${idx * 50}ms` }}
          >
            <div className="absolute left-0 top-1 w-8 h-8 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center">
              <StickyNote className="w-4 h-4" />
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-1.5 text-xs">
                  <User2 className="w-3 h-3 text-slate-400" />
                  <span className="font-medium text-slate-700">
                    {getDoctorName(caseData.doctorId)}
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-500 tabular-nums">{formatDate(n.createdAt)}</span>
                </div>
                <div className="hidden sm:flex items-center gap-1 text-[11px] text-slate-400">
                  <Clock className="w-3 h-3" />
                  {formatDateTime(n.createdAt)}
                </div>
              </div>
              <p className="text-sm leading-6 text-slate-700">{n.content}</p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
};
