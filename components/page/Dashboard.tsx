"use client";

import React from "react";
import { Calendar } from "lucide-react";
import { Quotes } from "@/components/view/Quotes";
import { Routine } from "@/components/view/Routine";
import { useApp } from "@/contexts/AppContext";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 18) return "Good Afternoon";
  return "Good Evening";
}

export function Dashboard() {
  const { state } = useApp();

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  const todaysTasks = state.tasks.filter(
    (task) => task.recurring || task.id === state.selectedDate,
  );
  const completedTasks = todaysTasks.filter((task) => task.completed);
  const roundedRate =
    todaysTasks.length > 0
      ? Math.round((completedTasks.length / todaysTasks.length) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-gray-50/70 dark:bg-slate-950 pt-6 pb-24 px-4 lg:px-2 transition-colors">
      <div className="max-w-3xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-end justify-between gap-3 px-0.5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-[#50D5A2] mb-1">
              <Calendar className="h-3.5 w-3.5" />
              <span>{today}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white leading-none">
              {getGreeting()}
            </h1>
          </div>
        </div>

        {/* Daily Progress Card */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950 p-5 text-white shadow-md space-y-4">
          <div className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-emerald-500/20 blur-3xl" />

          <div className="relative flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-slate-300">
              Daily Progress
            </span>
            <span className="rounded-full bg-[#50D5A2]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#50D5A2] tabular-nums">
              {roundedRate === 100 ? "All done!" : `${roundedRate}%`}
            </span>
          </div>

          <div className="relative flex gap-1.5 pt-1">
            {todaysTasks.map((task, idx) => (
              <div
                key={task.id}
                className={`h-2 flex-1 rounded-full transition-all duration-300 ${
                  idx < completedTasks.length
                    ? "bg-[#50D5A2]"
                    : "bg-white/15"
                }`}
              />
            ))}
          </div>

          <div className="relative pt-3 border-t border-white/10 text-center">
            <Quotes className="text-slate-200" />
          </div>
        </div>

        <section className="rounded-2xl bg-white dark:bg-slate-900 shadow-sm border border-gray-200/80 dark:border-slate-800">
          <Routine />
        </section>
      </div>
    </div>
  );
}
