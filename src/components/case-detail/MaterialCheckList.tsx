import { useState } from "react";
import { Card, SectionHeader } from "@/components/ui/Card";
import { Dot } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Camera,
  GitBranch,
  CircleDot,
  ArrowUpDown,
  FileEdit,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
} from "lucide-react";
import {
  MATERIAL_KEYS,
  MATERIAL_LABELS,
  type MaterialKey,
  type DentalCase,
} from "@/data/types";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/utils/format";

interface Props {
  data: DentalCase;
}

const META: Record<
  MaterialKey,
  { icon: React.ComponentType<{ className?: string }>; desc: string; required: string }
> = {
  facePhoto: {
    icon: Camera,
    desc: "正面、侧面、45° 面像，用于美学参考与颌位记录",
    required: "全口修复必须项（SOP-02）",
  },
  centricRelation: {
    icon: GitBranch,
    desc: "哥特式弓描记 / 面弓转移的正中关系位记录",
    required: "试戴前必须完成（SOP-07）",
  },
  occlusalContact: {
    icon: CircleDot,
    desc: "咬合纸记录 + 双侧平衡咬合检查",
    required: "初戴及每次复诊必须项（SOP-12）",
  },
  verticalDistance: {
    icon: ArrowUpDown,
    desc: "息止颌间隙、鼻底到颏底距离的测量与复核",
    required: "每次试戴 / 初戴必须复核（SOP-08）",
  },
  revisitAdjust: {
    icon: FileEdit,
    desc: "复诊时的咬合高点调磨记录 + 患者主观感受反馈",
    required: "进入复诊阶段后必须项（SOP-15）",
  },
};

export const MaterialCheckList = ({ data: c }: Props) => {
  const [expanded, setExpanded] = useState<Set<MaterialKey>>(
    new Set(MATERIAL_KEYS.filter((k) => !c.materialRecord[k]))
  );
  const m = c.materialRecord;

  const missingCount = MATERIAL_KEYS.filter((k) => !m[k]).length;
  const completeCount = MATERIAL_KEYS.length - missingCount;

  const toggle = (k: MaterialKey) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
  };

  return (
    <Card padding="none">
      <div className="p-5 pb-3">
        <SectionHeader
          title="评估材料核查清单"
          subtitle="逐项对照 SOP 确认材料上传情况，缺失项将高亮提示"
          className="mb-0"
          extra={
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1 text-success-600">
                <CheckCircle2 className="w-3.5 h-3.5" /> 已上传 {completeCount}
              </span>
              <span className="flex items-center gap-1 text-danger-600">
                <XCircle className="w-3.5 h-3.5" /> 缺失 {missingCount}
              </span>
            </div>
          }
        />
      </div>

      <div className="px-5 pb-5 space-y-2.5">
        {MATERIAL_KEYS.map((k, idx) => {
          const meta = META[k];
          const Icon = meta.icon;
          const ok = m[k];
          const dateKey = `${k}At` as keyof typeof m;
          const date = (m as any)[dateKey] as string | undefined;
          const isOpen = expanded.has(k);
          const tone = ok ? "success" : "danger";
          const previewText = ok
            ? `上传于 ${formatDateTime(date)}`
            : "缺失提醒 · 请联系主治医生尽快补充";

          return (
            <div
              key={k}
              className={cn(
                "rounded-xl border transition-all",
                ok ? "border-slate-200" : "border-danger-200 bg-danger-50/30"
              )}
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              <button
                type="button"
                onClick={() => toggle(k)}
                className="w-full px-4 py-3.5 flex items-center gap-3 text-left"
              >
                <div
                  className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0",
                    ok ? "bg-success-50 text-success-600" : "bg-danger-50 text-danger-600"
                  )}
                >
                  <Icon className="w-4.5 h-4.5" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm font-semibold text-slate-800">
                      {MATERIAL_LABELS[k]}
                    </span>
                    <Dot tone={tone} />
                    <span
                      className={cn(
                        "text-xs font-medium",
                        ok ? "text-success-600" : "text-danger-600"
                      )}
                    >
                      {ok ? "已上传" : "缺失"}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 truncate">{previewText}</div>
                </div>

                {ok && date && (
                  <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 text-[11px] text-slate-600 mr-1">
                    <ImageIcon className="w-3 h-3" />
                    查看缩略图
                  </div>
                )}

                <div
                  className={cn(
                    "w-7 h-7 rounded-md flex items-center justify-center text-slate-400 transition",
                    isOpen && "rotate-180 text-brand-600"
                  )}
                >
                  {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {isOpen && (
                <div className="px-4 pb-4 pt-0 ml-13 border-t border-dashed border-slate-200/60 ml-[52px] mr-4">
                  <div className="pt-3 grid sm:grid-cols-2 gap-3">
                    <div>
                      <div className="qc-label mb-1">规范说明</div>
                      <p className="text-xs leading-5 text-slate-600">{meta.desc}</p>
                    </div>
                    <div>
                      <div className="qc-label mb-1">质控要求</div>
                      <p className="text-xs leading-5 text-slate-600">
                        <HelpCircle className="w-3 h-3 inline mr-1 text-brand-500" />
                        {meta.required}
                      </p>
                      {!ok && (
                        <div className="mt-2 inline-flex items-center gap-1 px-2 py-1 rounded bg-danger-100 text-danger-700 text-[11px] font-medium">
                          <XCircle className="w-3 h-3" />
                          影响完整率 · 建议 48h 内补传
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
};
