import { useQcStore } from "@/store/useQcStore";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

const toneMap = {
  success: "bg-success-50 text-success-700 border-success-200",
  error: "bg-danger-50 text-danger-700 border-danger-200",
  info: "bg-brand-50 text-brand-700 border-brand-200",
};

const iconMap = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

export const ToastContainer = () => {
  const toasts = useQcStore((s) => s.toasts);
  const removeToast = useQcStore((s) => s.removeToast);

  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => {
        const Icon = iconMap[t.type];
        return (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto min-w-[260px] max-w-sm flex items-start gap-3 px-4 py-3 rounded-lg border shadow-card animate-fade-up",
              toneMap[t.type]
            )}
          >
            <Icon className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <div className="flex-1 text-sm leading-5">{t.content}</div>
            <button
              className="flex-shrink-0 opacity-60 hover:opacity-100"
              onClick={() => removeToast(t.id)}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
