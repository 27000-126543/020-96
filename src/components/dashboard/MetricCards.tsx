import { TrendingUp, TrendingDown, ClipboardList, CheckCircle2, AlertTriangle, ClipboardCheck } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import { formatPercent, formatRatio } from "@/utils/format";
import { useTrend } from "@/hooks/useMetricStats";

interface MetricCardsProps {
  total: number;
  completeRate: number;
  missingCount: number;
  auditRate: number;
  auditTotal: number;
}

interface MetricCardData {
  title: string;
  value: React.ReactNode;
  subValue: string;
  trend: number;
  trendLabel: string;
  tone: "brand" | "success" | "warn" | "danger";
  icon: React.ComponentType<{ className?: string }>;
  delay: number;
}

const iconBgMap: Record<string, string> = {
  brand: "bg-brand-50 text-brand-700",
  success: "bg-success-50 text-success-600",
  warn: "bg-warn-50 text-warn-600",
  danger: "bg-danger-50 text-danger-600",
};

export const MetricCards = ({
  total,
  completeRate,
  missingCount,
  auditRate,
  auditTotal,
}: MetricCardsProps) => {
  const trend = useTrend();

  const items: MetricCardData[] = [
    {
      title: "全口修复病例",
      value: total.toString(),
      subValue: `较上期 ${trend.totalTrend > 0 ? "+" : ""}${(trend.totalTrend * 100).toFixed(1)}%`,
      trend: trend.totalTrend,
      trendLabel: "环比",
      tone: "brand",
      icon: ClipboardList,
      delay: 0,
    },
    {
      title: "评估完整率",
      value: formatPercent(completeRate, 1),
      subValue: `目标 85% · ${formatRatio(Math.floor(completeRate * total), total, 0)}`,
      trend: trend.completeRateTrend,
      trendLabel: "环比",
      tone: "success",
      icon: CheckCircle2,
      delay: 80,
    },
    {
      title: "材料缺项病例",
      value: missingCount.toString(),
      subValue: `占比 ${formatRatio(missingCount, total, 1)}`,
      trend: trend.missingTrend,
      trendLabel: "环比",
      tone: missingCount / Math.max(1, total) > 0.3 ? "danger" : "warn",
      icon: AlertTriangle,
      delay: 160,
    },
    {
      title: "已抽查病例",
      value: auditTotal.toString(),
      subValue: `抽查率 ${formatPercent(auditRate, 1)}`,
      trend: trend.auditTrend,
      trendLabel: "环比",
      tone: "brand",
      icon: ClipboardCheck,
      delay: 240,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
      {items.map((m, i) => {
        const Icon = m.icon;
        const positiveGood = m.tone !== "warn" && m.tone !== "danger";
        const trendGood = m.trend >= 0 ? positiveGood : !positiveGood;
        return (
          <Card
            key={m.title}
            padding="none"
            hoverable
            className={cn("animate-fade-up")}
          >
            <div className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className={cn(
                      "w-9 h-9 rounded-lg flex items-center justify-center",
                      iconBgMap[m.tone]
                    )}
                  >
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <div className="qc-label tracking-normal normal-case text-[12px]">{m.title}</div>
                </div>
                {m.trend !== 0 && (
                  <div
                    className={cn(
                      "flex items-center gap-0.5 text-xs font-medium",
                      trendGood ? "text-success-600" : "text-danger-500"
                    )}
                  >
                    {m.trend >= 0 ? (
                      <TrendingUp className="w-3.5 h-3.5" />
                    ) : (
                      <TrendingDown className="w-3.5 h-3.5" />
                    )}
                    {Math.abs(m.trend * 100).toFixed(1)}%
                  </div>
                )}
              </div>
              <div className="text-3xl font-semibold tracking-tight text-slate-800 mb-1 tabular-nums">
                {m.value}
              </div>
              <div className="text-xs text-slate-500">{m.subValue}</div>
            </div>
            <div
              className={cn("h-1 rounded-b-xl", {
                "bg-gradient-to-r from-brand-500 to-brand-700": m.tone === "brand",
                "bg-gradient-to-r from-success-400 to-success-600": m.tone === "success",
                "bg-gradient-to-r from-warn-400 to-warn-600": m.tone === "warn",
                "bg-gradient-to-r from-danger-400 to-danger-600": m.tone === "danger",
              })}
            />
          </Card>
        );
      })}
    </div>
  );
};
