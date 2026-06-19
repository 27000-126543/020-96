import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ClipboardList,
  Check,
  ChevronRight,
  ArrowUpDown,
  Eye,
} from "lucide-react";
import { Card, SectionHeader } from "@/components/ui/Card";
import { Badge, Dot } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { DentalCase, MaterialKey } from "@/data/types";
import { MATERIAL_LABELS } from "@/data/types";
import { clinics, doctors, getDoctorName } from "@/data/mock";
import { countMissingMaterials } from "@/hooks/useFilteredCases";
import { useQcStore } from "@/store/useQcStore";
import { formatDate } from "@/utils/format";

interface Props {
  cases: DentalCase[];
}

type SortKey = "date" | "missing" | "stage";

export const AbnormalCaseTable = ({ cases: list }: Props) => {
  const nav = useNavigate();
  const [sortKey, setSortKey] = useState<SortKey>("missing");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [flashing, setFlashing] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(0);
  const auditIds = useQcStore((s) => s.auditCaseIds);
  const toggle = useQcStore((s) => s.toggleAuditCase);
  const pushToast = useQcStore((s) => s.pushToast);

  const pageSize = 8;
  const stageOrder: Record<string, number> = {
    初诊: 0, 取模: 1, 试戴: 2, 初戴: 3, 复诊1: 4, 复诊2: 5, 完成: 6,
  };

  const sorted = useMemo(() => {
    const arr = [...list];
    arr.sort((a, b) => {
      let va = 0, vb = 0;
      if (sortKey === "date") {
        va = a.createdAt.localeCompare(b.createdAt);
        return sortDir === "desc" ? -va : va;
      }
      if (sortKey === "missing") {
        va = countMissingMaterials(a).length;
        vb = countMissingMaterials(b).length;
      } else if (sortKey === "stage") {
        va = stageOrder[a.currentStage] ?? 0;
        vb = stageOrder[b.currentStage] ?? 0;
      }
      return sortDir === "desc" ? vb - va : va - vb;
    });
    return arr;
  }, [list, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const curPage = Math.min(page, totalPages - 1);
  const pageData = sorted.slice(curPage * pageSize, (curPage + 1) * pageSize);

  const toggleSort = (k: SortKey) => {
    if (sortKey === k) {
      setSortDir(sortDir === "desc" ? "asc" : "desc");
    } else {
      setSortKey(k);
      setSortDir("desc");
    }
  };

  const missingBadgeTone = (c: DentalCase): "warn" | "danger" => {
    const n = countMissingMaterials(c).length;
    return n >= 3 ? "danger" : "warn";
  };

  const handleToggle = (c: DentalCase, e: React.MouseEvent) => {
    e.stopPropagation();
    toggle(c.id);
    const added = !auditIds.includes(c.id);
    if (added) {
      setFlashing((prev) => {
        const next = new Set(prev);
        next.add(c.id);
        return next;
      });
      setTimeout(() => {
        setFlashing((prev) => {
          const next = new Set(prev);
          next.delete(c.id);
          return next;
        });
      }, 1000);
      pushToast("success", `病例 ${c.id} 已加入抽查清单`);
    } else {
      pushToast("info", `病例 ${c.id} 已移出抽查清单`);
    }
  };

  const SortHeader = ({ label, k }: { label: string; k: SortKey }) => (
    <button
      type="button"
      onClick={() => toggleSort(k)}
      className="inline-flex items-center gap-1 hover:text-brand-700 transition"
    >
      {label}
      <ArrowUpDown
        className={cn(
          "w-3 h-3 transition",
          sortKey === k ? "text-brand-700" : "text-slate-400"
        )}
      />
    </button>
  );

  return (
    <Card padding="none">
      <div className="p-5 pb-3">
        <SectionHeader
          title={`异常病例列表（缺项 ${sorted.length}）`}
          subtitle="按缺失项数量排序，可一键加入抽查清单；点击行进入详情"
          extra={
            <div className="flex items-center gap-2 text-xs">
              <Badge tone="danger">严重 ≥3 项</Badge>
              <Badge tone="warn">一般 1~2 项</Badge>
            </div>
          }
          className="mb-0"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50/70 text-[11px] uppercase tracking-wider text-slate-500">
              <th className="text-left px-5 py-2.5 font-medium">病例 / 患者</th>
              <th className="text-left px-4 py-2.5 font-medium">门店 · 医生</th>
              <th className="text-left px-4 py-2.5 font-medium">
                <SortHeader label="类型" k="stage" />
              </th>
              <th className="text-left px-4 py-2.5 font-medium">
                <SortHeader label="缺失材料" k="missing" />
              </th>
              <th className="text-left px-4 py-2.5 font-medium">
                <SortHeader label="创建日期" k="date" />
              </th>
              <th className="text-left px-4 py-2.5 font-medium">当前阶段</th>
              <th className="text-right px-5 py-2.5 font-medium pr-5">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pageData.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-12 text-center text-sm text-slate-500">
                  筛选后暂无缺项病例
                </td>
              </tr>
            )}
            {pageData.map((c) => {
              const missing = countMissingMaterials(c);
              const inList = auditIds.includes(c.id);
              const clinic = clinics.find((x) => x.id === c.clinicId);
              const doctor = doctors.find((d) => d.id === c.doctorId);
              return (
                <tr
                  key={c.id}
                  onClick={() => nav(`/case/${c.id}`)}
                  className={cn(
                    "group cursor-pointer transition-colors",
                    flashing.has(c.id) && "animate-flash-teal",
                    "hover:bg-brand-50/40"
                  )}
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          "w-9 h-9 rounded-lg flex items-center justify-center text-[13px] font-semibold",
                          c.patientGender === "男"
                            ? "bg-brand-50 text-brand-700"
                            : "bg-warn-50 text-warn-600"
                        )}
                      >
                        {c.patientName.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-slate-800">{c.id}</span>
                          <span className="text-[11px] text-slate-400">/</span>
                          <span className="text-sm text-slate-700">{c.patientName}</span>
                          <span className="text-[11px] text-slate-500">
                            {c.patientGender} · {c.patientAge}岁
                          </span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-xs text-slate-600">{clinic?.city}店</div>
                    <div className="text-[11px] text-slate-500">
                      {getDoctorName(c.doctorId)}{" "}
                      <span className="text-slate-400">· {doctor?.title}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone="outline">{c.caseType}</Badge>
                  </td>
                  <td className="px-4 py-3 max-w-[320px]">
                    <div className="flex items-start gap-2 flex-wrap">
                      <Badge tone={missingBadgeTone(c)} size="sm">
                        缺 {missing.length} 项
                      </Badge>
                      {missing.slice(0, 3).map((k) => (
                        <span
                          key={k}
                          className={cn(
                            "inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded",
                            missing.length >= 3
                              ? "bg-danger-50 text-danger-600"
                              : "bg-warn-50 text-warn-600"
                          )}
                        >
                          <Dot tone={missing.length >= 3 ? "danger" : "warn"} className="w-1.5 h-1.5" />
                          {MATERIAL_LABELS[k as MaterialKey]}
                        </span>
                      ))}
                      {missing.length > 3 && (
                        <span className="text-[11px] text-slate-500">
                          +{missing.length - 3}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 tabular-nums">
                    {formatDate(c.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-700">
                      <Dot tone={c.currentStage === "完成" ? "success" : "brand"} />
                      {c.currentStage}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        size="sm"
                        variant={inList ? "secondary" : "ghost"}
                        icon={inList ? <Check className="w-3.5 h-3.5" /> : <ClipboardList className="w-3.5 h-3.5" />}
                        onClick={(e) => handleToggle(c, e)}
                        className="border border-slate-200"
                      >
                        {inList ? "已加入" : "加入抽查"}
                      </Button>
                      <button
                        type="button"
                        className="w-8 h-8 rounded-lg text-slate-500 hover:text-brand-700 hover:bg-slate-100 flex items-center justify-center"
                        onClick={(e) => {
                          e.stopPropagation();
                          nav(`/case/${c.id}`);
                        }}
                        title="查看详情"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100">
          <div className="text-xs text-slate-500">
            显示 <span className="font-medium text-slate-700">{curPage * pageSize + 1}</span> -{" "}
            <span className="font-medium text-slate-700">
              {Math.min((curPage + 1) * pageSize, sorted.length)}
            </span>{" "}
            / 共 {sorted.length} 条
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={curPage === 0}
              onClick={() => setPage(curPage - 1)}
              className="qc-btn-ghost h-8 w-8 p-0 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4 rotate-180" />
            </button>
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setPage(i)}
                className={cn(
                  "qc-btn h-8 min-w-[32px] px-2 text-xs",
                  i === curPage
                    ? "bg-brand-700 text-white hover:bg-brand-800"
                    : "text-slate-600 hover:bg-slate-100"
                )}
              >
                {i + 1}
              </button>
            ))}
            <button
              type="button"
              disabled={curPage === totalPages - 1}
              onClick={() => setPage(curPage + 1)}
              className="qc-btn-ghost h-8 w-8 p-0 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </Card>
  );
};
