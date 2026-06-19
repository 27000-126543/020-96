import { useState } from "react";
import {
  ClipboardCheck,
  ClipboardList,
  Send,
  Save,
  Star,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import { useQcStore } from "@/store/useQcStore";
import type { DentalCase } from "@/data/types";
import { countMissingMaterials } from "@/hooks/useFilteredCases";

interface Props {
  caseId: string;
  caseData: DentalCase;
}

export const AuditActionBar = ({ caseId, caseData }: Props) => {
  const auditIds = useQcStore((s) => s.auditCaseIds);
  const audits = useQcStore((s) => s.audits);
  const addAuditCase = useQcStore((s) => s.addAuditCase);
  const removeAuditCase = useQcStore((s) => s.removeAuditCase);
  const setAudit = useQcStore((s) => s.setAudit);
  const pushToast = useQcStore((s) => s.pushToast);

  const existing = audits[caseId];
  const inList = auditIds.includes(caseId);
  const missingCount = countMissingMaterials(caseData).length;
  const suggestedSeverity: 1 | 2 | 3 =
    missingCount >= 3 ? 3 : missingCount === 2 ? 2 : 1;

  const [severity, setSeverity] = useState<1 | 2 | 3>(existing?.severity ?? suggestedSeverity);
  const [opinion, setOpinion] = useState<string>(existing?.opinion ?? "");
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);

  const toggleList = () => {
    if (inList) {
      removeAuditCase(caseId);
      setAudit(caseId, { addedToList: false });
      pushToast("info", "已移出抽查清单");
    } else {
      addAuditCase(caseId);
      setAudit(caseId, { addedToList: true, severity });
      pushToast("success", "已加入抽查清单");
    }
  };

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setAudit(caseId, { severity, opinion });
      setSaving(false);
      pushToast("success", "质控意见已保存");
    }, 450);
  };

  const handleSend = () => {
    setSending(true);
    setTimeout(() => {
      setAudit(caseId, { severity, opinion });
      addAuditCase(caseId);
      setAudit(caseId, { addedToList: true });
      setSending(false);
      pushToast("success", "提醒已发送给主治医生");
    }, 700);
  };

  const severityLabel = ["", "轻微", "一般", "严重"];
  const severityTone = ["", "warn", "warn", "danger"] as const;

  return (
    <div className="sticky bottom-4 z-30 mt-4">
      <div className="qc-card p-4 shadow-card-hover animate-fade-up">
        <div className="flex flex-wrap items-start gap-4">
          <div className="flex flex-col gap-2 min-w-[220px]">
            <div className="flex items-center justify-between gap-2">
              <div className="qc-label">严重程度</div>
              {inList && <Badge tone="brand">已在抽查清单</Badge>}
            </div>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3].map((n) => {
                const active = severity >= n;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setSeverity(n as 1 | 2 | 3)}
                    className={cn(
                      "flex items-center gap-1 px-2.5 py-1.5 rounded-lg border transition-all",
                      severity === n
                        ? n === 3
                          ? "border-danger-300 bg-danger-50 text-danger-700"
                          : "border-warn-300 bg-warn-50 text-warn-700"
                        : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                    )}
                  >
                    <Star
                      className={cn(
                        "w-3.5 h-3.5",
                        active
                          ? n === 3
                            ? "fill-danger-500 text-danger-500"
                            : "fill-warn-500 text-warn-500"
                          : "text-slate-300"
                      )}
                    />
                    <span className="text-xs font-medium">
                      {n}星 · {severityLabel[n]}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="text-[11px] text-slate-500">
              系统建议：<Badge tone={severityTone[suggestedSeverity]} size="sm">{severityLabel[suggestedSeverity]}</Badge>
              （基于缺 {missingCount} 项材料）
            </div>
          </div>

          <div className="flex-1 min-w-[300px]">
            <div className="qc-label mb-1.5">质控意见（聚焦流程而非临床判断）</div>
            <textarea
              value={opinion}
              onChange={(e) => setOpinion(e.target.value)}
              rows={2}
              placeholder="例：请在 2 个工作日内补传垂直距离复核记录，并安排患者复诊时完善咬合调整记录。"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition resize-y"
            />
          </div>

          <div className="flex flex-col gap-2 pt-5 min-w-[240px]">
            <div className="flex items-center gap-2">
              <Button
                variant={inList ? "secondary" : "primary"}
                icon={inList ? <CheckCircle2 className="w-4 h-4" /> : <ClipboardList className="w-4 h-4" />}
                onClick={toggleList}
              >
                {inList ? "已加入清单" : "加入抽查清单"}
              </Button>
              <Button variant="ghost" icon={<Save className="w-4 h-4" />} loading={saving} onClick={handleSave}>
                保存
              </Button>
            </div>
            <Button
              block
              variant="warn"
              icon={<Send className="w-4 h-4" />}
              loading={sending}
              onClick={handleSend}
              className="h-10"
            >
              发送提醒给主治医生
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
