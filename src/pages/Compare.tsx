import { useMemo, useState } from "react";
import { CompareSelector } from "@/components/compare/CompareSelector";
import { RadarChart } from "@/components/compare/RadarChart";
import { HabitTagWall } from "@/components/compare/HabitTagWall";
import { ClinicCompareTable } from "@/components/compare/ClinicCompareTable";
import { ExportButtons } from "@/components/compare/ExportButtons";
import { BarChart3, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Card, SectionHeader } from "@/components/ui/Card";
import { clinicCompareScores, doctorCompareScores } from "@/data/mock";

export default function Compare() {
  const nav = useNavigate();
  const [mode, setMode] = useState<"doctor" | "clinic">("doctor");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [tagFilter, setTagFilter] = useState<string | null>(null);

  const pool = mode === "doctor" ? doctorCompareScores : clinicCompareScores;

  const handleToggle = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const dataSet = useMemo(() => {
    let list = selectedIds.length
      ? pool.filter((x) => selectedIds.includes(x.id))
      : pool;
    if (tagFilter) {
      list = list.filter((x) => x.habitTags.some((t) => t.label === tagFilter));
    }
    return list;
  }, [pool, selectedIds, tagFilter]);

  const handleChangeMode = (m: "doctor" | "clinic") => {
    setMode(m);
    setSelectedIds([]);
    setTagFilter(null);
  };

  return (
    <div className="animate-fade-up space-y-5 pb-8">
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => nav(-1)}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:text-brand-700 hover:bg-brand-50 transition"
            title="返回"
          >
            <ArrowLeft className="w-4.5 h-4.5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-semibold tracking-tight text-slate-800">
                医生习惯对比
              </h1>
              <span className="qc-chip qc-chip--outline hidden sm:inline-flex">
                <BarChart3 className="w-3 h-3" />
                五维对比
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              所有比较均基于流程执行数据，不涉及临床能力评价，旨在识别需要培训的流程环节。
            </p>
          </div>
        </div>
        <ExportButtons count={dataSet.length} mode={mode} />
      </div>

      <CompareSelector
        mode={mode}
        onChangeMode={handleChangeMode}
        selectedIds={selectedIds}
        onToggle={handleToggle}
      />

      {tagFilter && (
        <Card hoverable>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm">
              <span className="qc-chip qc-chip--brand">标签筛选</span>
              <span>
                显示含「<span className="font-semibold text-brand-700">{tagFilter}</span>」的对象
                ，共 {dataSet.length} 个
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setTagFilter(null)}
            >
              清除标签筛选
            </Button>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <RadarChart data={dataSet.length ? dataSet : pool.slice(0, 4)} />
        <HabitTagWall data={dataSet.length ? dataSet : pool} onTagFilter={setTagFilter} />
      </div>

      <ClinicCompareTable data={dataSet.length ? dataSet : pool} type={mode} />

      <Card hoverable>
        <SectionHeader
          title="使用说明"
          subtitle="质控会议参考指南"
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-slate-600">
          <div className="p-4 rounded-lg bg-brand-50/50 border border-brand-100">
            <div className="text-sm font-semibold text-brand-800 mb-1.5">第一步 · 选出异常标签</div>
            <div className="text-xs leading-relaxed">
              在「习惯标签墙」中，高频红色标签对应的流程即为本月需重点整改的SOP环节。
            </div>
          </div>
          <div className="p-4 rounded-lg bg-warn-50/50 border border-warn-100">
            <div className="text-sm font-semibold text-warn-800 mb-1.5">第二步 · 定位到人/门店</div>
            <div className="text-xs leading-relaxed">
              点击标签可自动筛选对比表，确认对应医生或门店，记入培训名单，不做个人能力评价。
            </div>
          </div>
          <div className="p-4 rounded-lg bg-success-50/50 border border-success-100">
            <div className="text-sm font-semibold text-success-800 mb-1.5">第三步 · 导出建议报告</div>
            <div className="text-xs leading-relaxed">
              右上角导出 PDF（质控会议用）或 Excel（人事/教学用），建议附带抽查病例详情。
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
