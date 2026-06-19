import { useState } from "react";
import { Card, SectionHeader } from "@/components/ui/Card";
import {
  DIMENSION_KEYS,
  DIMENSION_LABELS,
  type CompareDimension,
  type CompareScore,
} from "@/data/types";
import { radarPalette } from "@/utils/color";
import { cn } from "@/lib/utils";

interface Props {
  data: CompareScore[];
}

const SIZE = 360;
const CX = SIZE / 2;
const CY = SIZE / 2;
const R_MAX = 135;

const pointToXY = (i: number, v: number) => {
  const angle = (Math.PI * 2 * i) / DIMENSION_KEYS.length - Math.PI / 2;
  const r = (v / 100) * R_MAX;
  return { x: CX + Math.cos(angle) * r, y: CY + Math.sin(angle) * r };
};

const labelPoint = (i: number, pad = 24) => {
  const angle = (Math.PI * 2 * i) / DIMENSION_KEYS.length - Math.PI / 2;
  return {
    x: CX + Math.cos(angle) * (R_MAX + pad),
    y: CY + Math.sin(angle) * (R_MAX + pad),
  };
};

export const RadarChart = ({ data }: Props) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const polygonPoints = (idx: number) => {
    const item = data[idx];
    return DIMENSION_KEYS.map((dim, i) => {
      const { x, y } = pointToXY(i, item.scores[dim]);
      return `${x},${y}`;
    }).join(" ");
  };

  const radarLevels = [0.2, 0.4, 0.6, 0.8, 1];

  return (
    <Card hoverable>
      <SectionHeader
        title="五维能力雷达图"
        subtitle="多对象横向对比，点击图例可高亮某条折线"
        extra={
          <div className="text-[11px] text-slate-500">
            维度满分 <span className="font-semibold text-slate-700">100</span>
          </div>
        }
      />

      <div className="flex flex-col lg:flex-row items-center gap-4">
        <div className="w-full lg:w-auto flex-shrink-0 overflow-auto">
          <svg
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            className="w-full max-w-[400px] mx-auto"
            style={{ minWidth: 320, minHeight: 320 }}
          >
            {radarLevels.map((lv, li) => {
              const pts = DIMENSION_KEYS.map((_, i) => {
                const { x, y } = pointToXY(i, lv * 100);
                return `${x},${y}`;
              }).join(" ");
              return (
                <polygon
                  key={li}
                  points={pts}
                  fill={li % 2 === 0 ? "#F8FAFC" : "#F1F5F9"}
                  stroke="#E2E8F0"
                  strokeWidth={1}
                />
              );
            })}
            {DIMENSION_KEYS.map((_, i) => {
              const { x, y } = pointToXY(i, 100);
              return (
                <line
                  key={i}
                  x1={CX}
                  y1={CY}
                  x2={x}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeWidth={1}
                />
              );
            })}
            {DIMENSION_KEYS.map((dim, i) => {
              const { x, y } = labelPoint(i);
              const anchor =
                Math.abs(x - CX) < 4 ? "middle" : x < CX ? "end" : "start";
              return (
                <text
                  key={dim}
                  x={x}
                  y={y}
                  textAnchor={anchor}
                  dominantBaseline="middle"
                  className="fill-slate-600"
                  style={{ fontSize: 11, fontWeight: 500 }}
                >
                  {DIMENSION_LABELS[dim]}
                </text>
              );
            })}

            {data.map((item, idx) => {
              const color = radarPalette[idx % radarPalette.length];
              const faded = hoverIdx !== null && hoverIdx !== idx;
              return (
                <g
                  key={item.id}
                  opacity={faded ? 0.15 : 1}
                  className="transition-opacity duration-200"
                  onMouseEnter={() => setHoverIdx(idx)}
                  onMouseLeave={() => setHoverIdx(null)}
                >
                  <polygon
                    points={polygonPoints(idx)}
                    fill={color}
                    fillOpacity={0.12}
                    stroke={color}
                    strokeWidth={2}
                  />
                  {DIMENSION_KEYS.map((dim, i) => {
                    const { x, y } = pointToXY(i, item.scores[dim]);
                    return (
                      <circle
                        key={`${item.id}-${i}`}
                        cx={x}
                        cy={y}
                        r={hoverIdx === idx ? 4.5 : 3.5}
                        fill="white"
                        stroke={color}
                        strokeWidth={2}
                      >
                        <title>
                          {item.name} · {DIMENSION_LABELS[dim]} {item.scores[dim]}
                        </title>
                      </circle>
                    );
                  })}
                </g>
              );
            })}
          </svg>
        </div>

        <div className="flex-1 w-full min-w-[260px]">
          <div className="qc-label mb-2">图例 · 悬停高亮</div>
          <ul className="space-y-1.5">
            {data.map((item, idx) => {
              const color = radarPalette[idx % radarPalette.length];
              const active = hoverIdx === idx;
              const avg =
                DIMENSION_KEYS.reduce((s, d) => s + item.scores[d], 0) / DIMENSION_KEYS.length;
              return (
                <li
                  key={item.id}
                  onMouseEnter={() => setHoverIdx(idx)}
                  onMouseLeave={() => setHoverIdx(null)}
                  className={cn(
                    "flex items-center justify-between gap-2 px-3 py-2 rounded-lg border transition-all cursor-pointer",
                    active
                      ? "bg-brand-50/60 border-brand-200"
                      : "bg-white border-slate-100 hover:bg-slate-50"
                  )}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <span className="text-sm font-medium text-slate-700 truncate">
                      {item.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <div className="w-24 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${avg}%`,
                          backgroundColor: color,
                        }}
                      />
                    </div>
                    <span className="text-xs font-semibold tabular-nums text-slate-700 w-10 text-right">
                      {avg.toFixed(0)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </Card>
  );
};
