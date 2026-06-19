import { useMemo } from "react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import { Building2, User2, ChevronDown, Check } from "lucide-react";
import { clinics, doctors } from "@/data/mock";

type Mode = "doctor" | "clinic";

interface Props {
  mode: Mode;
  onChangeMode: (m: Mode) => void;
  selectedIds: string[];
  onToggle: (id: string) => void;
}

export const CompareSelector = ({ mode, onChangeMode, selectedIds, onToggle }: Props) => {
  const options = useMemo(() => {
    if (mode === "clinic") {
      return clinics.map((c) => ({
        id: c.id,
        label: c.city + "店",
        sub: c.name.replace("雅康口腔·", ""),
      }));
    }
    return doctors.map((d) => {
      const c = clinics.find((x) => x.id === d.clinicId);
      return {
        id: d.id,
        label: d.name,
        sub: `${c?.city ?? ""}店 · ${d.title}`,
      };
    });
  }, [mode]);

  const maxSelected = mode === "doctor" ? 8 : 6;
  const remaining = maxSelected - selectedIds.length;

  return (
    <Card hoverable>
      <div className="flex flex-wrap items-start gap-4">
        <div className="flex flex-col gap-2 min-w-[260px] pr-4 border-r border-slate-200">
          <div className="qc-label mb-1">对比对象</div>
          <div className="inline-flex p-1 rounded-xl bg-slate-100 w-fit">
            {([
              { k: "doctor", label: "按医生对比", icon: User2 },
              { k: "clinic", label: "按门店对比", icon: Building2 },
            ] as const).map(({ k, label, icon: Icon }) => {
              const active = mode === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => onChangeMode(k)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                    active
                      ? "bg-white text-brand-700 shadow-sm"
                      : "text-slate-600 hover:text-slate-800"
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              );
            })}
          </div>
          <div className="text-[11px] text-slate-500">
            最多选择 {maxSelected} 个{mode === "doctor" ? "医生" : "门店"}进行对比
            {selectedIds.length > 0 && (
              <span className="ml-1 text-brand-700 font-medium">（剩余 {remaining}）</span>
            )}
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="qc-label mb-2">
            选择{mode === "doctor" ? "医生" : "门店"}
            <span className="ml-2 text-slate-400 font-normal">
              已选 {selectedIds.length} / {maxSelected}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {options.map((o) => {
              const active = selectedIds.includes(o.id);
              const disabled = !active && remaining <= 0;
              return (
                <button
                  key={o.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => onToggle(o.id)}
                  className={cn(
                    "relative text-left px-3 py-2.5 rounded-lg border transition-all group overflow-hidden",
                    active
                      ? "border-brand-400 bg-brand-50/60 text-brand-800 hover:bg-brand-50"
                      : "border-slate-200 bg-white hover:border-brand-300 hover:bg-brand-50/30",
                    disabled && "opacity-50 cursor-not-allowed hover:border-slate-200 hover:bg-white"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">{o.label}</div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">{o.sub}</div>
                    </div>
                    <div
                      className={cn(
                        "w-5 h-5 rounded-md flex-shrink-0 flex items-center justify-center transition",
                        active
                          ? "bg-brand-700 text-white"
                          : "border border-slate-300 bg-white opacity-0 group-hover:opacity-100"
                      )}
                    >
                      {active && <Check className="w-3.5 h-3.5" />}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </Card>
  );
};
