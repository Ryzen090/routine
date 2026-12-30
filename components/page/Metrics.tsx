"use client";

import React from "react";
import { Goal, Target, TrendingUp } from "lucide-react";
import { PlanCards } from "@/components/view/PlanCards";
import { TradingMetrics } from "@/components/view/TradingMetrics";

type MetricsTab = "daily" | "trade";

const TABS: {
  id: MetricsTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "daily", label: "Daily", icon: Target },
  { id: "trade", label: "Trade", icon: TrendingUp },
];

export function Metrics() {
  const [activeTab, setActiveTab] = React.useState<MetricsTab>("daily");

  return (
    <div className="min-h-screen bg-gray-50/70 dark:bg-slate-950 pt-6 pb-24 px-4 lg:px-2 transition-colors">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 px-0.5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-[#50D5A2] mb-1">
              <Goal className="h-3.5 w-3.5" />
              <span>2027 Plan Goal</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white leading-none">
              Discipline
            </h2>
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-1.5">
              Becoming the best version of myself
            </p>
          </div>

          <div className="inline-flex self-start sm:self-auto items-center bg-gray-100/90 dark:bg-slate-800/80 rounded-xl p-1 gap-1">
            {TABS.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 flex items-center gap-1.5 ${
                    isActive
                      ? "bg-white dark:bg-slate-900 text-gray-900 dark:text-white shadow-sm"
                      : "text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200"
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 ${
                      isActive ? "text-emerald-600 dark:text-[#50D5A2]" : ""
                    }`}
                  />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {activeTab === "daily" ? <PlanCards /> : <TradingMetrics />}
      </div>
    </div>
  );
}

export default Metrics;
