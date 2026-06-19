import { useMemo, useState } from "react";
import { Filter, X, Calendar, ChevronDown, RotateCcw, Building2, User2, ClipboardList } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQcStore } from "@/store/useQcStore";
import { clinics, getDoctorsByClinic, doctors } from "@/data/mock";
import { CASE_TYPES, type CaseType } from "@/data/types";
import { addDays, todayISO } from "@/utils/format";

type PresetRange = { label: string; get: () => [string, string] };

const presetRanges: PresetRange[] = [
  { label: "近7天", get: () => [addDays(todayISO(), -6), todayISO()] },
  { label: "近30天", get: () => [addDays(todayISO(), -29), todayISO()] },
  { label: "本月", get: () => {
      const t = new Date();
      const first = new Date(t.getFullYear(), t.getMonth(), 1).toISOString().slice(0, 10);
      return [first, todayISO()];
    }
  },
  { label: "上月", get: () => {
      const t = new Date();
      const first = new Date(t.getFullYear(), t.getMonth() - 1, 1).toISOString().slice(0, 10);
      const last = new Date(t.getFullYear(), t.getMonth(), 0).toISOString().slice(0, 10);
      return [first, last];
    }
  },
];

interface MultiSelectProps {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  options: { id: string; label: string }[];
  values: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}

const MultiSelect = ({ label, icon: Icon, options, values, onChange, placeholder }: MultiSelectProps) => {
  const [open, setOpen] = useState(false);
  const toggle = (id: string) => {
    onChange(values.includes(id) ? values.filter((v) => v !== id) : [...values, id]);
  };
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "qc-btn-ghost justify-between w-[220px] border border-slate-200 bg-white h-9",
          open && "ring-2 ring-brand-500/20 border-brand-500"
        )}
      >
        <span className="flex items-center gap-1.5 min-w-0">
          <Icon className="w-4 h-4 text-slate-500 flex-shrink-0" />
          <span className="truncate text-slate-700">
            {values.length === 0
              ? placeholder ?? `选择${label}`
              : `${label}（${values.length}）`}
          </span>
        </span>
        <ChevronDown className={cn("w-4 h-4 text-slate-400 transition", open && "rotate-180")} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full mt-1.5 z-20 w-[260px] max-h-72 overflow-auto rounded-lg border border-slate-200 bg-white p-1.5 shadow-card-hover animate-fade-up">
            {values.length > 0 && (
              <button
                type="button"
                onClick={() => onChange([])}
                className="w-full text-left text-xs px-2.5 py-1.5 rounded-md text-brand-700 hover:bg-brand-50 flex items-center gap-1 mb-1"
              >
                <X className="w-3 h-3" /> 清空选择
              </button>
            )}
            {options.map((opt) => {
              const selected = values.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggle(opt.id)}
                  className={cn(
                    "w-full text-left px-2.5 py-2 rounded-md text-sm flex items-center justify-between gap-2",
                    selected ? "bg-brand-50 text-brand-700" : "hover:bg-slate-50 text-slate-700"
                  )}
                >
                  <span className="truncate">{opt.label}</span>
                  {selected && (
                    <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0l-3.5-3.5a1 1 0 111.4-1.4l2.8 2.8 6.8-6.8a1 1 0 011.4 0z" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export const FilterBar = () => {
  const store = useQcStore();
  const [dateOpen, setDateOpen] = useState(false);

  const doctorOptions = useMemo(() => {
    const base =
      store.filter.clinicIds.length > 0
        ? store.filter.clinicIds.flatMap((id) => getDoctorsByClinic(id))
        : doctors;
    return base.map((d) => {
      const c = clinics.find((x) => x.id === d.clinicId);
      return {
        id: d.id,
        label: `${d.name} · ${c?.city ?? ""}店 (${d.title})`,
      };
    });
  }, [store.filter.clinicIds]);

  const clinicOptions = clinics.map((c) => ({
    id: c.id,
    label: `${c.city} · ${c.name.replace("雅康口腔·", "")}`,
  }));
  const caseTypeOptions = CASE_TYPES.map((t) => ({ id: t, label: t }));

  const activeRangeLabel = (() => {
    if (!store.filter.dateRange) return null;
    const [s, e] = store.filter.dateRange;
    for (const p of presetRanges) {
      const [ps, pe] = p.get();
      if (s === ps && e === pe) return p.label;
    }
    return `${s} 至 ${e}`;
  })();

  const activeCount =
    store.filter.clinicIds.length +
    store.filter.doctorIds.length +
    store.filter.caseTypes.length +
    (store.filter.dateRange ? 1 : 0);

  return (
    <div className="qc-card p-4 mb-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5 pr-3 border-r border-slate-200">
          <Filter className="w-4 h-4 text-slate-500" />
          <span className="text-sm font-medium text-slate-700">筛选条件</span>
          {activeCount > 0 && (
            <span className="ml-1 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-brand-700 text-white text-[11px] font-semibold">
              {activeCount}
            </span>
          )}
        </div>

        <MultiSelect
          label="门店"
          icon={Building2}
          options={clinicOptions}
          values={store.filter.clinicIds}
          onChange={store.setClinicIds}
          placeholder="全部门店"
        />
        <MultiSelect
          label="医生"
          icon={User2}
          options={doctorOptions}
          values={store.filter.doctorIds}
          onChange={store.setDoctorIds}
          placeholder="全部医生"
        />
        <MultiSelect
          label="病例类型"
          icon={ClipboardList}
          options={caseTypeOptions}
          values={store.filter.caseTypes as unknown as string[]}
          onChange={(v) => store.setCaseTypes(v as CaseType[])}
          placeholder="全部类型"
        />

        <div className="relative">
          <button
            type="button"
            onClick={() => setDateOpen((o) => !o)}
            className={cn(
              "qc-btn-ghost justify-between w-[200px] border border-slate-200 bg-white h-9",
              dateOpen && "ring-2 ring-brand-500/20 border-brand-500"
            )}
          >
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-500" />
              <span className="text-slate-700">
                {activeRangeLabel ?? "不限时间"}
              </span>
            </span>
            <ChevronDown className={cn("w-4 h-4 text-slate-400 transition", dateOpen && "rotate-180")} />
          </button>
          {dateOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setDateOpen(false)} />
              <div className="absolute left-0 top-full mt-1.5 z-20 w-[220px] rounded-lg border border-slate-200 bg-white p-1.5 shadow-card-hover animate-fade-up">
                <button
                  type="button"
                  onClick={() => {
                    store.setDateRange(null);
                    setDateOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-md text-sm text-slate-600 hover:bg-slate-50"
                >
                  不限时间
                </button>
                {presetRanges.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      store.setDateRange(p.get());
                      setDateOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-md text-sm text-slate-700 hover:bg-brand-50 hover:text-brand-700"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="flex-1" />

        {activeCount > 0 && (
          <button
            type="button"
            onClick={store.resetFilter}
            className="qc-btn-ghost h-9 border border-slate-200 bg-white"
          >
            <RotateCcw className="w-4 h-4" />
            重置
          </button>
        )}
      </div>
    </div>
  );
};
