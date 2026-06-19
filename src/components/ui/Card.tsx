import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps {
  children: ReactNode;
  className?: string;
  padding?: "sm" | "md" | "lg" | "none";
  hoverable?: boolean;
}

const paddingMap = {
  sm: "p-3",
  md: "p-5",
  lg: "p-6",
  none: "",
};

export const Card = ({ children, className, padding = "md", hoverable }: CardProps) => (
  <div
    className={cn(
      "qc-card",
      paddingMap[padding],
      hoverable && "qc-card-hover",
      className
    )}
  >
    {children}
  </div>
);

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  extra?: ReactNode;
  className?: string;
}

export const SectionHeader = ({ title, subtitle, extra, className }: SectionHeaderProps) => (
  <div className={cn("flex items-start justify-between gap-4 mb-4", className)}>
    <div>
      <h3 className="qc-section-title text-base">{title}</h3>
      {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
    </div>
    {extra && <div className="flex-shrink-0">{extra}</div>}
  </div>
);
