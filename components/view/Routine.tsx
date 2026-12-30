"use client";

import React from "react";
import { Check, Clock } from "lucide-react";
import { taskCompletedStyles } from "@/data";
import { useApp } from "@/contexts/AppContext";
import { Task } from "@/types";

interface DailyStatEntry {
  date: string;
  completedTasks: number;
  totalTasks: number;
  completionRate: number;
}

function formatTime(time: string): string {
  const [hours, minutes] = time.split(":");
  const hour = parseInt(hours, 10);
  const ampm = hour >= 12 ? "PM" : "AM";
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${displayHour}:${minutes} ${ampm}`;
}

function persistDailyStats(tasks: Task[]) {
  const today = new Date().toISOString().split("T")[0];
  const completedTasks = tasks.filter((task) => task.completed).length;
  const totalTasks = tasks.length;
  const completionRate =
    totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  const existingStats: DailyStatEntry[] = JSON.parse(
    localStorage.getItem("dailyTaskStats") || "[]",
  );
  const todayStats: DailyStatEntry = {
    date: today,
    completedTasks,
    totalTasks,
    completionRate,
  };

  const todayIndex = existingStats.findIndex((stat) => stat.date === today);
  if (todayIndex >= 0) {
    existingStats[todayIndex] = todayStats;
  } else {
    existingStats.push(todayStats);
  }

  localStorage.setItem(
    "dailyTaskStats",
    JSON.stringify(existingStats.slice(-30)),
  );
}

export function Routine() {
  const { state, dispatch } = useApp();

  const todaysTasks = state.tasks
    .filter((task) => task.recurring)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const handleTaskToggle = (task: Task) => {
    const updatedTask = { ...task, completed: !task.completed };
    const nextTodaysTasks = todaysTasks.map((t) =>
      t.id === task.id ? updatedTask : t,
    );

    dispatch({ type: "UPDATE_TASK", payload: updatedTask });
    persistDailyStats(nextTodaysTasks);

    if (!task.completed) {
      dispatch({
        type: "UPDATE_STATS",
        payload: {
          totalTasksCompleted: state.userStats.totalTasksCompleted + 1,
        },
      });
    }
  };

  const completedCount = todaysTasks.filter((task) => task.completed).length;

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="p-4 lg:p-6 transition-colors">
      <div className="flex items-center justify-between gap-3 pb-3.5 mb-4 border-b border-gray-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-[#50D5A2]">
            <Clock className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-gray-900 dark:text-white leading-tight">
              Today&apos;s Routine
            </h2>
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
              {today}
            </p>
          </div>
        </div>

        <span className="rounded-lg bg-gray-100 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-gray-600 dark:text-slate-300 tabular-nums shrink-0">
          {completedCount}/{todaysTasks.length}
        </span>
      </div>

      {todaysTasks.length === 0 ? (
        <div className="text-center py-10 text-gray-500 dark:text-slate-400">
          <Clock className="h-10 w-10 mx-auto mb-3 text-gray-300 dark:text-slate-600" />
          <p className="text-sm">No tasks scheduled for today</p>
        </div>
      ) : (
        <div className="space-y-3">
          {todaysTasks.map((task, index) => (
            <button
              key={task.id}
              type="button"
              onClick={() => handleTaskToggle(task)}
              className={`w-full text-left rounded-xl p-3.5 lg:p-4 transition-all duration-200 ${
                task.completed
                  ? "bg-gray-50 dark:bg-slate-800/50 border-l-4 border-gray-300 dark:border-slate-700 opacity-70"
                  : `${
                      taskCompletedStyles[index % taskCompletedStyles.length]
                    } dark:bg-slate-800 dark:border-indigo-500 hover:shadow-sm`
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 lg:gap-4 flex-1 min-w-0">
                  <span className="text-xl lg:text-2xl flex-shrink-0">
                    {task.icon}
                  </span>
                  <div className="flex-1 min-w-0">
                    <span className="block text-xs font-medium text-gray-500 dark:text-slate-400">
                      {formatTime(task.startTime)}
                    </span>
                    <h3
                      className={`text-sm lg:text-base font-semibold truncate ${
                        task.completed
                          ? "text-gray-500 dark:text-slate-400 line-through"
                          : "text-gray-900 dark:text-white"
                      }`}
                    >
                      {task.title}
                    </h3>
                  </div>
                </div>

                <span
                  className={`flex-shrink-0 w-5 h-5 lg:w-6 lg:h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                    task.completed
                      ? "bg-emerald-500 border-emerald-500 text-white"
                      : "border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                  }`}
                >
                  {task.completed && (
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  )}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
