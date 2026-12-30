"use client";

import React from "react";
import { Calendar, ChevronLeft, ChevronRight, TrendingDown, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useApp } from "@/contexts/AppContext";
import {
  TRADING_DAYS,
  calculateMonthlyTotal,
  calculateWeeklyTotal,
  formatSignedCurrency,
  getCurrentCycleMonth,
  getCycleDisplayName,
  getCycleMonthRange,
  getPnlTextColor,
  getStartingCapital,
  getTodayDayName,
  getWeekNumber,
  getWeeksInCycle,
  isDateInCycle,
} from "@/lib/trading";

const DAILY_TARGET = 2;

export function TradingMetrics() {
  const { state, dispatch } = useApp();

  const initialCycle = React.useMemo(() => getCurrentCycleMonth(), []);
  const [currentMonth, setCurrentMonth] = React.useState(initialCycle.month);
  const [currentYear, setCurrentYear] = React.useState(initialCycle.year);

  const todayDayName = getTodayDayName();
  const currentWeekNumber = getWeekNumber().toString();
  const currentWeekData = state.weeklyTrades[currentWeekNumber] || {};
  const todayRawValue = currentWeekData[todayDayName] || "";
  const todayAmount = parseFloat(todayRawValue);
  const hasTodayAmount = todayRawValue !== "" && !isNaN(todayAmount);

  const cycle = React.useMemo(
    () => getCycleMonthRange(currentMonth, currentYear),
    [currentMonth, currentYear],
  );
  const cycleDisplayName = getCycleDisplayName(currentMonth, currentYear);
  const weeksInCurrentMonth = React.useMemo(
    () => getWeeksInCycle(currentMonth, currentYear),
    [currentMonth, currentYear],
  );

  const weeklyTotal = calculateWeeklyTotal(currentWeekData);
  const startingBalance = getStartingCapital(state.payments);
  const monthlyTotal = calculateMonthlyTotal(
    state.weeklyTrades,
    weeksInCurrentMonth,
    cycle,
  );
  const totalBalance = startingBalance + monthlyTotal;
  const returnPercentage =
    startingBalance > 0 ? Math.abs((monthlyTotal / startingBalance) * 100) : 0;

  const updateWeeklyTrade = (weekNumber: string, day: string, value: string) => {
    dispatch({
      type: "UPDATE_WEEKLY_TRADE",
      payload: { weekNumber, day, value },
    });
  };

  const shiftCycle = (delta: number) => {
    const nextDate = new Date(currentYear, currentMonth + delta, 1);
    setCurrentMonth(nextDate.getMonth());
    setCurrentYear(nextDate.getFullYear());
  };

  const resetToCurrentMonth = () => {
    const current = getCurrentCycleMonth();
    setCurrentMonth(current.month);
    setCurrentYear(current.year);
  };

  return (
    <div className="space-y-5">
      {/* Monthly Trading Summary */}
      <Card className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950 text-white shadow-md">
        <div
          className={`pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full blur-3xl ${
            monthlyTotal >= 0 ? "bg-emerald-500/20" : "bg-rose-500/20"
          }`}
        />
        <div className="pointer-events-none absolute -bottom-10 -left-10 h-28 w-28 rounded-full bg-indigo-500/20 blur-3xl" />

        <CardContent className="relative p-5 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-xs font-medium text-slate-300">
                Monthly Trading
              </span>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {cycleDisplayName}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                monthlyTotal > 0
                  ? "bg-emerald-500/20 text-[#50D5A2]"
                  : monthlyTotal < 0
                    ? "bg-rose-500/20 text-rose-300"
                    : "bg-white/10 text-slate-300"
              }`}
            >
              {monthlyTotal >= 0 ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              {monthlyTotal > 0
                ? `+${returnPercentage.toFixed(1)}%`
                : monthlyTotal < 0
                  ? `-${returnPercentage.toFixed(1)}%`
                  : "Break even"}
            </span>
          </div>

          <div className="text-3xl font-bold tracking-tight tabular-nums text-white">
            ${totalBalance.toFixed(2)}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-white/10">
            <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2">
              <div className="text-[11px] text-slate-400">Starting Capital</div>
              <div className="text-xs font-semibold text-white mt-0.5 tabular-nums">
                ${startingBalance.toFixed(2)}
              </div>
            </div>

            <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2">
              <div className="text-[11px] text-slate-400">Monthly P/L</div>
              <div
                className={`text-xs font-semibold mt-0.5 tabular-nums ${
                  monthlyTotal >= 0 ? "text-[#50D5A2]" : "text-rose-300"
                }`}
              >
                {formatSignedCurrency(monthlyTotal)}
              </div>
            </div>

            <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2">
              <div className="text-[11px] text-slate-400">This Week P/L</div>
              <div
                className={`text-xs font-semibold mt-0.5 tabular-nums ${
                  weeklyTotal >= 0 ? "text-[#50D5A2]" : "text-rose-300"
                }`}
              >
                {formatSignedCurrency(weeklyTotal)}
              </div>
            </div>

            <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2">
              <div className="text-[11px] text-slate-400">Return</div>
              <div
                className={`text-xs font-semibold mt-0.5 tabular-nums ${
                  monthlyTotal >= 0 ? "text-[#50D5A2]" : "text-rose-300"
                }`}
              >
                {monthlyTotal < 0 ? "-" : monthlyTotal > 0 ? "+" : ""}
                {returnPercentage.toFixed(1)}%
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Today's Trading Input */}
      <Card className="bg-white dark:bg-slate-900 border-gray-200/80 dark:border-slate-800 shadow-sm rounded-2xl">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2 text-gray-900 dark:text-white">
            <Calendar className="h-4 w-4 text-emerald-600 dark:text-[#50D5A2]" />
            Today&apos;s Trading ({todayDayName})
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-3">
          <div>
            <label
              htmlFor="today-trade-input"
              className="block text-xs text-gray-500 dark:text-slate-400 mb-1.5"
            >
              Enter your trading result for {todayDayName}
            </label>
            <input
              id="today-trade-input"
              type="number"
              step="0.01"
              value={todayRawValue}
              placeholder="Enter amount (e.g., 2.50 or -1.00)"
              onChange={(e) =>
                updateWeeklyTrade(currentWeekNumber, todayDayName, e.target.value)
              }
              className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-gray-900 dark:text-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 placeholder:text-gray-400 dark:placeholder:text-slate-500 transition-colors"
            />
          </div>

          {hasTodayAmount && (
            <div className="rounded-xl bg-gray-50 dark:bg-slate-800/60 border border-gray-100 dark:border-slate-800 p-3 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-slate-400">
                  Amount Today
                </span>
                <span className={`font-bold tabular-nums ${getPnlTextColor(todayAmount)}`}>
                  {formatSignedCurrency(todayAmount)}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-slate-400">
                  Daily Target (${DAILY_TARGET})
                </span>
                {todayAmount >= DAILY_TARGET ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                    Target met (+${(todayAmount - DAILY_TARGET).toFixed(2)})
                  </span>
                ) : todayAmount > 0 ? (
                  <span className="text-amber-600 dark:text-amber-400 font-semibold">
                    ${(DAILY_TARGET - todayAmount).toFixed(2)} left (
                    {Math.round((todayAmount / DAILY_TARGET) * 100)}%)
                  </span>
                ) : (
                  <span className="text-red-600 dark:text-red-400 font-semibold">
                    ${Math.abs(todayAmount).toFixed(2)} loss
                  </span>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Monthly Trading Overview */}
      <Card className="bg-white dark:bg-slate-900 border-gray-200/80 dark:border-slate-800 shadow-sm rounded-2xl">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle className="text-sm font-semibold text-gray-900 dark:text-white">
                Monthly Trading Overview
              </CardTitle>
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                {cycleDisplayName}
              </p>
            </div>

            <div className="inline-flex items-center gap-0.5 rounded-xl bg-gray-100/90 dark:bg-slate-800/80 p-1">
              <button
                type="button"
                onClick={() => shiftCycle(-1)}
                aria-label="Previous cycle"
                className="p-1.5 rounded-lg text-gray-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-900 hover:shadow-sm transition-all"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={resetToCurrentMonth}
                className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 text-gray-800 dark:text-slate-100 shadow-sm hover:text-emerald-600 dark:hover:text-[#50D5A2] transition-colors"
              >
                Current
              </button>
              <button
                type="button"
                onClick={() => shiftCycle(1)}
                aria-label="Next cycle"
                className="p-1.5 rounded-lg text-gray-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-900 hover:shadow-sm transition-all"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-0 space-y-2.5">
          <div className="grid grid-cols-6 gap-2 text-center text-[11px] font-medium text-gray-400 dark:text-slate-500">
            {TRADING_DAYS.map((day) => (
              <span key={day}>{day.slice(0, 3)}</span>
            ))}
            <span>Total</span>
          </div>

          <div className="space-y-2">
            {weeksInCurrentMonth.map((week) => {
              const weekData = state.weeklyTrades[week.number.toString()] || {};
              const isCurrentWeek = week.number.toString() === currentWeekNumber;

              const dayAmounts = TRADING_DAYS.map((day, dayIndex) => {
                const currentDate = new Date(week.start);
                currentDate.setDate(week.start.getDate() + dayIndex);
                const parsed = weekData[day] ? parseFloat(weekData[day]) : null;
                const amount =
                  parsed !== null && !isNaN(parsed) ? parsed : null;
                const inCycle = isDateInCycle(currentDate, cycle);

                return { day, dayNumber: currentDate.getDate(), amount, inCycle };
              });

              const weekTotal = dayAmounts.reduce(
                (sum, { amount, inCycle }) =>
                  inCycle && amount !== null ? sum + amount : sum,
                0,
              );

              return (
                <div
                  key={week.number}
                  className="grid grid-cols-6 gap-2 tabular-nums"
                >
                  {dayAmounts.map(({ day, dayNumber, amount, inCycle }) => (
                    <div
                      key={day}
                      title={!inCycle ? `Not in ${cycleDisplayName}` : day}
                      className={`relative h-12 rounded-xl flex flex-col items-center justify-center transition-colors ${
                        !inCycle
                          ? "bg-gray-100/50 dark:bg-slate-800/20 text-gray-300 dark:text-slate-700"
                          : amount === null
                            ? "bg-gray-50 dark:bg-slate-800/60 text-gray-300 dark:text-slate-600"
                            : amount > 0
                              ? "bg-[#50D5A2]/20 text-emerald-700 dark:text-[#50D5A2]"
                              : amount < 0
                                ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                                : "bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-400"
                      }`}
                    >
                      <span className="absolute top-1 left-1.5 text-[9px] font-medium opacity-50">
                        {dayNumber}
                      </span>
                      <span className="text-xs font-semibold mt-1">
                        {!inCycle
                          ? "×"
                          : amount === null
                            ? "–"
                            : `${amount > 0 ? "+" : amount < 0 ? "-" : ""}${Math.abs(amount).toFixed(2)}`}
                      </span>
                    </div>
                  ))}

                  <div
                    className={`relative h-12 rounded-xl flex items-center justify-center text-xs font-bold border ${
                      isCurrentWeek
                        ? "bg-gray-50/80 dark:bg-slate-800/70"
                        : "border-gray-100 dark:border-slate-800 bg-gray-50/40 dark:bg-slate-900/50"
                    } ${getPnlTextColor(weekTotal)}`}
                  >
                    {formatSignedCurrency(weekTotal)}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
