"use client";

import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import type { KpiCardData } from "@/lib/mock-data";

interface KpiGridProps {
  items: KpiCardData[];
}

export function KpiGrid({ items }: KpiGridProps) {
  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((card) => {
        const isFeatured = Boolean(card.featured);
        const TrendIcon =
          card.trend === "up" ? ArrowUpRight : card.trend === "down" ? ArrowDownRight : Minus;

        return (
          <article
            key={card.id}
            className={`flex flex-col justify-between rounded-[24px] p-6 transition-transform duration-200 hover:-translate-y-0.5 ${
              isFeatured
                ? "bg-[#5B21B6] text-white shadow-[0_14px_34px_rgba(91,33,182,0.28)]"
                : "bg-white text-[#111111] shadow-[0_8px_30px_rgba(0,0,0,0.04)]"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <span
                className={`text-xs font-medium ${
                  isFeatured ? "text-purple-100" : "text-[#6B7280]"
                }`}
              >
                {card.label}
              </span>
              <span
                className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  isFeatured
                    ? "bg-white/15 text-white"
                    : card.trend === "up"
                      ? "bg-[#F3EFFF] text-[#5B21B6]"
                      : card.trend === "down"
                        ? "bg-rose-50 text-rose-700"
                        : "bg-[#F4F4F0] text-[#6B7280]"
                }`}
              >
                <TrendIcon className="h-3 w-3" />
                {card.delta}
              </span>
            </div>

            <div className="mt-6">
              <p className="text-3xl font-semibold tracking-tight">{card.value}</p>
              <p
                className={`mt-1 text-xs ${
                  isFeatured ? "text-purple-200" : "text-[#6B7280]"
                }`}
              >
                {card.hint}
              </p>
            </div>
          </article>
        );
      })}
    </section>
  );
}
