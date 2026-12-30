"use client";

import { useState } from "react";
import type { SeriesPoint } from "@/lib/mock-data";

interface ChartsGridProps {
  areaSeries: SeriesPoint[];
  barSeries: SeriesPoint[];
  periodLabel: string;
}

export function ChartsGrid({ areaSeries, barSeries, periodLabel }: ChartsGridProps) {
  const [hoveredArea, setHoveredArea] = useState<number | null>(null);
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  const width = 620;
  const height = 220;
  const padX = 28;
  const padY = 20;

  const maxArea = Math.max(...areaSeries.map((d) => d.value), 1);
  const minArea = Math.min(...areaSeries.map((d) => d.value), 0) * 0.85;
  const areaSpan = Math.max(maxArea - minArea, 1);

  const points = areaSeries.map((d, i) => {
    const x =
      padX + (i / Math.max(areaSeries.length - 1, 1)) * (width - padX * 2);
    const y =
      height - padY - ((d.value - minArea) / areaSpan) * (height - padY * 2);
    return { ...d, x, y };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const first = points[0];
  const last = points[points.length - 1];
  const areaPath =
    first && last
      ? `${linePath} L ${last.x.toFixed(1)} ${(height - padY).toFixed(1)} L ${first.x.toFixed(1)} ${(height - padY).toFixed(1)} Z`
      : "";

  const maxBar = Math.max(...barSeries.map((d) => d.value), 1);

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {/* Left (~2/3): Smooth Area/Line Chart */}
      <article className="flex flex-col rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] lg:col-span-2">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#111111]">
              Evolução da Receita
            </h2>
            <p className="text-xs text-[#6B7280]">
              Série consolidada (mock) · {periodLabel}
            </p>
          </div>
          {hoveredArea !== null && points[hoveredArea] && (
            <div className="rounded-full bg-[#111111] px-3 py-1 text-xs font-medium text-white">
              {points[hoveredArea].label}: {points[hoveredArea].formatted}
            </div>
          )}
        </div>

        <div className="relative mt-auto w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-[220px] w-full"
            role="img"
            aria-label="Revenue trajectory area chart"
          >
            <defs>
              <linearGradient id="purpleArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#5B21B6" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#5B21B6" stopOpacity="0" />
              </linearGradient>
            </defs>

            {[0.25, 0.5, 0.75].map((ratio) => {
              const y = padY + ratio * (height - padY * 2);
              return (
                <line
                  key={ratio}
                  x1={padX}
                  x2={width - padX}
                  y1={y}
                  y2={y}
                  stroke="#ECECE7"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
              );
            })}

            {areaPath && <path d={areaPath} fill="url(#purpleArea)" />}
            {linePath && (
              <path
                d={linePath}
                fill="none"
                stroke="#5B21B6"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {points.map((p, idx) => {
              const active = hoveredArea === idx;
              return (
                <g
                  key={p.label}
                  onMouseEnter={() => setHoveredArea(idx)}
                  onMouseLeave={() => setHoveredArea(null)}
                  className="cursor-pointer"
                >
                  <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={active ? 6 : 4}
                    fill={active ? "#4C1D95" : "#FFFFFF"}
                    stroke="#5B21B6"
                    strokeWidth="2.5"
                  />
                  <text
                    x={p.x}
                    y={height - 2}
                    textAnchor="middle"
                    fill="#6B7280"
                    fontSize="11"
                  >
                    {p.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </article>

      {/* Right (~1/3): Rounded Vertical Bar Chart highlighting latest bar in purple */}
      <article className="flex flex-col rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
        <div className="mb-4 flex items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#111111]">
              Margem EBITDA
            </h2>
            <p className="text-xs text-[#6B7280]">Último período em destaque</p>
          </div>
          {hoveredBar !== null && barSeries[hoveredBar] && (
            <span className="rounded-full bg-[#5B21B6] px-2.5 py-0.5 text-[11px] font-semibold text-white">
              {barSeries[hoveredBar].formatted}
            </span>
          )}
        </div>

        <div className="mt-auto flex h-[220px] items-end justify-between gap-3 pt-6">
          {barSeries.map((bar, idx) => {
            const isLatest = idx === barSeries.length - 1;
            const isHovered = hoveredBar === idx;
            const heightPct = Math.max((bar.value / maxBar) * 100, 12);

            return (
              <div
                key={bar.label}
                onMouseEnter={() => setHoveredBar(idx)}
                onMouseLeave={() => setHoveredBar(null)}
                className="flex h-full flex-1 cursor-pointer flex-col items-center justify-end gap-2"
              >
                <div className="relative flex w-full flex-1 items-end justify-center">
                  {isHovered && (
                    <span className="absolute -top-6 rounded-md bg-[#111111] px-1.5 py-0.5 text-[10px] font-medium text-white">
                      {bar.formatted}
                    </span>
                  )}
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full max-w-[38px] rounded-[12px] transition-all duration-200 ${
                      isLatest
                        ? "bg-[#5B21B6] shadow-[0_8px_20px_rgba(91,33,182,0.28)]"
                        : isHovered
                          ? "bg-[#5B21B6]/35"
                          : "bg-[#ECECE7]"
                    }`}
                  />
                </div>
                <span
                  className={`text-[11px] font-medium ${
                    isLatest ? "text-[#5B21B6]" : "text-[#6B7280]"
                  }`}
                >
                  {bar.label}
                </span>
              </div>
            );
          })}
        </div>
      </article>
    </section>
  );
}
