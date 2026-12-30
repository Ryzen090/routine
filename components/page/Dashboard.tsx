"use client";

import React from "react";
import { Calendar } from "lucide-react";
import { Quotes } from "@/components/view/Quotes";
import { Routine } from "@/components/view/Routine";
import { useApp } from "@/contexts/AppContext";
import { getProgressCircleColor } from "@/lib/helper";

const PROGRESS_MILESTONES = [0, 25, 50, 75, 100];
const CIRCLE_CIRCUMFERENCE = 251.2;

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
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
  const completionRate =
    todaysTasks.length > 0
      ? (completedTasks.length / todaysTasks.length) * 100
      : 0;
  const roundedRate = Math.round(completionRate);

  return (
    <div className="min-h-screen bg-gray-50/70 dark:bg-slate-950 pt-6 pb-24 px-4 lg:px-2 transition-colors">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-sm border border-gray-200/80 dark:border-slate-800">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-emerald-50 to-blue-50 dark:from-emerald-950/40 dark:to-blue-950/40 rounded-full -translate-y-16 translate-x-16 opacity-60 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-purple-50 to-pink-50 dark:from-purple-950/40 dark:to-pink-950/40 rounded-full translate-y-12 -translate-x-12 opacity-60 pointer-events-none" />

          <div className="relative z-10 space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight mb-1">
                  {getGreeting()}
                </h1>
                <div className="flex items-center gap-2 text-gray-500 dark:text-slate-400">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm font-medium">{today}</span>
                </div>
              </div>

              <div className="relative w-14 h-14 flex-shrink-0">
                <svg className="w-full h-full" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    className="stroke-gray-200 dark:stroke-slate-700"
                    strokeWidth="6"
                    fill="none"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke={getProgressCircleColor(completionRate)}
                    strokeWidth="6"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={CIRCLE_CIRCUMFERENCE}
                    strokeDashoffset={
                      CIRCLE_CIRCUMFERENCE * (1 - completionRate / 100)
                    }
                    transform="rotate(-90 50 50)"
                    className="transition-all duration-700"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-sm font-bold text-gray-800 dark:text-white tabular-nums">
                    {roundedRate}%
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="font-semibold text-gray-900 dark:text-white">
                  Daily Progress
                </span>
                <span className="text-gray-500 dark:text-slate-400 tabular-nums">
                  <strong className="text-gray-900 dark:text-white">
                    {completedTasks.length}/{todaysTasks.length}
                  </strong>{" "}
                  ({roundedRate}%)
                </span>
              </div>

              <div>
                <div className="h-2.5 bg-gray-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-700 ease-out"
                    style={{ width: `${completionRate}%` }}
                  />
                </div>

                <div className="flex justify-between mt-2">
                  {PROGRESS_MILESTONES.map((point) => (
                    <div key={point} className="flex flex-col items-center">
                      <div
                        className={`w-2 h-2 rounded-full mb-1 transition-colors ${
                          completionRate >= point
                            ? "bg-emerald-500"
                            : "bg-gray-300 dark:bg-slate-700"
                        }`}
                      />
                      <span className="text-[11px] text-gray-500 dark:text-slate-400 tabular-nums">
                        {point}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <Quotes />

        <section className="rounded-2xl bg-white dark:bg-slate-900 shadow-sm border border-gray-200/80 dark:border-slate-800">
          <Routine />
        </section>
      </div>
    </div>
  );
}
