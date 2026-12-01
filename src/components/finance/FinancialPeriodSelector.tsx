"use client";

import React from "react";
import { Calendar, ChevronDown } from "lucide-react";
import { FinancialPeriodOption, getCurrentYearMonth } from "@/services/financialPeriod";

interface FinancialPeriodSelectorProps {
  selectedPeriod: string;
  onChange: (period: string) => void;
  options: FinancialPeriodOption[];
}

export function FinancialPeriodSelector({
  selectedPeriod,
  onChange,
  options,
}: FinancialPeriodSelectorProps) {
  const currentYm = getCurrentYearMonth();
  const isCurrentMonth = selectedPeriod === currentYm;
  const isAllTime = selectedPeriod === "all";

  return (
    <div className="bg-surface rounded-2xl px-4 py-3 border border-ink-subtle shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center space-x-2.5">
        <div className="p-2 rounded-xl bg-accent-subtle/80 text-accent-dark flex-shrink-0">
          <Calendar size={16} />
        </div>
        <div>
          <div className="text-xs font-bold text-primary">Reporting Period</div>
          <div className="text-[11px] text-ink-secondary">
            {isAllTime
              ? "Showing cumulative figures across all recorded months"
              : "Filtering KPI totals and ledger records for the selected month"}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {!isCurrentMonth && (
          <button
            type="button"
            onClick={() => onChange(currentYm)}
            className="px-2.5 py-1.5 rounded-lg border border-ink-subtle bg-background text-[11px] font-semibold text-ink-secondary hover:text-primary transition"
          >
            Current Month
          </button>
        )}
        {!isAllTime && (
          <button
            type="button"
            onClick={() => onChange("all")}
            className="px-2.5 py-1.5 rounded-lg border border-ink-subtle bg-background text-[11px] font-semibold text-ink-secondary hover:text-primary transition"
          >
            All Time
          </button>
        )}

        <div className="relative min-w-[210px]">
          <select
            aria-label="Select reporting month"
            value={selectedPeriod}
            onChange={(e) => onChange(e.target.value)}
            className="w-full appearance-none pl-3.5 pr-9 py-2 rounded-xl border border-ink-subtle bg-background text-xs font-bold text-primary focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
                {opt.value !== "all" && opt.hasData ? " •" : ""}
              </option>
            ))}
          </select>
          <ChevronDown
            size={14}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-secondary pointer-events-none"
          />
        </div>
      </div>
    </div>
  );
}
