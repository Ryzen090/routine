"use client";

import React, { useEffect, useMemo } from "react";
import {
  Clock,
  Laptop,
  Moon,
  Palette,
  Sun,
  Trophy,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useApp } from "@/contexts/AppContext";

interface DailyStats {
  date: string;
  completedTasks: number;
  totalTasks: number;
  completionRate: number;
}

const THEME_OPTIONS = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "system", label: "System", icon: Laptop },
] as const;

function formatLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isWeekday(date: string): boolean {
  const day = new Date(date).getDay();
  return day >= 1 && day <= 5;
}

function getStartOfWeek(): Date {
  const now = new Date();
  const day = now.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setDate(now.getDate() + diff);
  monday.setHours(0, 0, 0, 0);
  return monday;
}

function isToday(date: string): boolean {
  return new Date(date).toDateString() === new Date().toDateString();
}

function getDailyStats(): DailyStats[] {
  if (typeof window === "undefined") return [];
  const saved = localStorage.getItem("dailyTaskStats");
  return saved ? JSON.parse(saved) : [];
}

function saveDailyStats(stats: DailyStats[]) {
  localStorage.setItem("dailyTaskStats", JSON.stringify(stats));
}

export function Setting() {
  const { state } = useApp();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const startOfWeek = useMemo(() => getStartOfWeek(), []);
  const dailyStats = getDailyStats();

  const todaysTasks = state.tasks.filter((t) => t.recurring);
  const totalTasks = todaysTasks.length * 5;
  const completedToday = todaysTasks.filter((t) => t.completed);

  const dailyProgress =
    todaysTasks.length > 0
      ? (completedToday.length / todaysTasks.length) * 100
      : 0;

  useEffect(() => {
    const todayKey = new Date().toISOString().slice(0, 10);
    const stats = getDailyStats();

    const completed = completedToday.length;
    const total = todaysTasks.length;

    const todayStat: DailyStats = {
      date: todayKey,
      completedTasks: completed,
      totalTasks: total,
      completionRate: total ? (completed / total) * 100 : 0,
    };

    const index = stats.findIndex((d) => d.date === todayKey);
    if (index >= 0) {
      stats[index] = todayStat;
    } else {
      stats.push(todayStat);
    }

    saveDailyStats(stats);
  }, [completedToday.length, todaysTasks.length]);

  const weeklyStats = dailyStats.filter((day) => {
    const date = new Date(day.date);
    return date >= startOfWeek && isWeekday(day.date);
  });

  const getCompletedCount = (day: DailyStats) =>
    isToday(day.date) ? completedToday.length : day.completedTasks;

  const getTotalCount = (day: DailyStats) =>
    isToday(day.date) ? todaysTasks.length : day.totalTasks;

  const getRate = (day: DailyStats) =>
    isToday(day.date) ? dailyProgress : day.completionRate;

  const totalCompleted = weeklyStats.reduce(
    (sum, day) => sum + getCompletedCount(day),
    0,
  );

  const weeklyCompletion =
    weeklyStats.length > 0
      ? weeklyStats.reduce((sum, day) => sum + getRate(day), 0) /
        weeklyStats.length
      : 0;

  const bestDayRate =
    weeklyStats.length > 0
      ? Math.max(...weeklyStats.map((d) => getRate(d)))
      : null;

  const chartData = useMemo(() => {
    const todayStr = formatLocalDateKey(new Date());

    return Array.from({ length: 5 }, (_, i) => {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      const dateStr = formatLocalDateKey(date);

      const existingData = weeklyStats.find(
        (d) => formatLocalDateKey(new Date(d.date)) === dateStr,
      );

      return {
        date: dateStr,
        dayLabel: date.toLocaleDateString("en-US", { weekday: "short" }),
        rate: existingData ? getRate(existingData) : 0,
        completed: existingData ? getCompletedCount(existingData) : 0,
        total: existingData ? getTotalCount(existingData) : 0,
        isTodayDate: dateStr === todayStr,
        hasData: Boolean(existingData),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weeklyStats, startOfWeek]);

  const maxRate = Math.max(...chartData.map((d) => d.rate), 100);
  const completedRatio = Math.min(Math.round(weeklyCompletion), 100);

  return (
    <div className="min-h-screen bg-gray-50/70 dark:bg-slate-950 pt-6 pb-24 px-4 transition-colors">
      <div className="max-w-md mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-end justify-between gap-3 px-0.5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-[#50D5A2] mb-1">
              <Trophy className="h-3.5 w-3.5" />
              <span>Productivity &amp; Settings</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white leading-none">
              Performance
            </h2>
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-1.5">
              Manage preferences and track weekly consistency
            </p>
          </div>

          <span className="rounded-lg bg-gray-100 dark:bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-gray-600 dark:text-slate-300 shrink-0 tabular-nums">
            W{Math.ceil(new Date().getDate() / 7)}
          </span>
        </div>

        {/* Today's Completion Card */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-baseline justify-between">
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                Today
              </h3>
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5 tabular-nums">
                {completedToday.length} of {todaysTasks.length} tasks completed
              </p>
            </div>
            <span className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white tabular-nums">
              {Math.round(dailyProgress)}%
            </span>
          </div>

          <div className="h-2 w-full rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#50D5A2] transition-all duration-500"
              style={{ width: `${Math.round(dailyProgress)}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-100 dark:border-slate-800 text-center">
            <div>
              <div className="text-[11px] text-gray-500 dark:text-slate-400">
                Weekly Avg
              </div>
              <div className="text-sm font-semibold text-gray-900 dark:text-white mt-0.5 tabular-nums">
                {completedRatio}%
              </div>
            </div>

            <div>
              <div className="text-[11px] text-gray-500 dark:text-slate-400">
                Best Day
              </div>
              <div className="text-sm font-semibold text-gray-900 dark:text-white mt-0.5 tabular-nums">
                {bestDayRate !== null ? `${bestDayRate.toFixed(0)}%` : "–"}
              </div>
            </div>
          </div>
        </div>

        {/* Weekly Performance Chart */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                Weekly Performance
              </h3>
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                Monday – Friday completion rate
              </p>
            </div>
            <Clock className="h-4 w-4 text-gray-400 dark:text-slate-500" />
          </div>

          <div className="grid grid-cols-5 gap-2 pt-2">
            {chartData.map((day) => {
              const barHeight = Math.max((day.rate / maxRate) * 96, day.hasData ? 6 : 0);

              return (
                <div key={day.date} className="flex flex-col items-center">
                  <span className="text-[11px] font-medium text-gray-500 dark:text-slate-400 mb-2 tabular-nums">
                    {day.hasData ? `${Math.round(day.rate)}%` : "–"}
                  </span>

                  <div className="relative h-24 w-8 rounded-xl bg-gray-100 dark:bg-slate-800/80 overflow-hidden flex items-end">
                    {day.hasData && (
                      <div
                        className={`w-full rounded-xl transition-all duration-500 ${
                          day.isTodayDate
                            ? "bg-[#50D5A2]"
                            : "bg-slate-300 dark:bg-slate-600"
                        }`}
                        style={{ height: `${barHeight}px` }}
                      />
                    )}
                  </div>

                  <span
                    className={`mt-2 text-xs ${
                      day.isTodayDate
                        ? "text-emerald-600 dark:text-[#50D5A2] font-semibold"
                        : "text-gray-500 dark:text-slate-400"
                    }`}
                  >
                    {day.dayLabel}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-gray-100 dark:border-slate-800">
            <div className="rounded-xl bg-gray-50/80 dark:bg-slate-800/60 px-3 py-2.5">
              <div className="text-[11px] text-gray-500 dark:text-slate-400">
                Avg Time / Day
              </div>
              <div className="text-sm font-bold text-gray-900 dark:text-white mt-0.5 tabular-nums">
                {Math.round(todaysTasks.length * 0.5)}h
              </div>
            </div>
            <div className="rounded-xl bg-gray-50/80 dark:bg-slate-800/60 px-3 py-2.5">
              <div className="text-[11px] text-gray-500 dark:text-slate-400">
                Week Success
              </div>
              <div className="text-sm font-bold text-gray-900 dark:text-white mt-0.5 tabular-nums">
                {totalCompleted}/{totalTasks}
              </div>
            </div>
          </div>
        </div>

        {/* Appearance Theme */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3.5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                Appearance
              </h3>
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                Choose light, dark, or system theme
              </p>
            </div>
            <Palette className="h-4 w-4 text-gray-400 dark:text-slate-500" />
          </div>

          {mounted ? (
            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-gray-100/80 dark:bg-slate-800/80 p-1">
              {THEME_OPTIONS.map(({ id, label, icon: Icon }) => {
                const isActive = theme === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTheme(id)}
                    className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
                      isActive
                        ? "bg-white dark:bg-slate-900 text-gray-900 dark:text-white shadow-sm"
                        : "text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200"
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 ${
                        isActive ? "text-emerald-600 dark:text-[#50D5A2]" : ""
                      }`}
                    />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="h-10 bg-gray-100 dark:bg-slate-800 rounded-xl animate-pulse" />
          )}
        </div>
      </div>
    </div>
  );
}
