import { ReactNode } from "react";
import { cn } from "@/lib/utils";

type BadgeTone =
  | "default"
  | "success"
  | "warn"
  | "danger"
  | "brand"
  | "slate"
  | "outline";

const toneMap: Record<BadgeTone, string> = {
  default: "bg-slate-100 text-slate-700",
  success: "bg-success-50 text-success-600",
  warn: "bg-warn-50 text-warn-600",
  danger: "bg-danger-50 text-danger-600",
  brand: "bg-brand-50 text-brand-700",
  slate: "bg-slate-700 text-white",
  outline: "border border-slate-200 text-slate-600 bg-white",
};

export interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  size?: "sm" | "md";
  className?: string;
}

export const Badge = ({ children, tone = "default", size = "md", className }: BadgeProps) => {
  const sizeClass = size === "sm" ? "text-[11px] px-1.5 py-0.5" : "text-xs px-2.5 py-0.5";
  return (
    <span className={cn("qc-chip", toneMap[tone], sizeClass, className)}>{children}</span>
  );
};

interface DotProps {
  tone?: Exclude<BadgeTone, "outline">;
  className?: string;
  pulse?: boolean;
}

export const Dot = ({ tone = "success", className, pulse }: DotProps) => {
  const toneMap2: Record<string, string> = {
    default: "bg-slate-400",
    success: "bg-success-500",
    warn: "bg-warn-500",
    danger: "bg-danger-500",
    brand: "bg-brand-600",
    slate: "bg-slate-600",
  };
  return (
    <span className="relative inline-flex">
      {pulse && (
        <span
          className={cn(
            "absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping",
            toneMap2[tone]
          )}
        />
      )}
      <span className={cn("relative rounded-full w-2 h-2", toneMap2[tone], className)} />
    </span>
  );
};
