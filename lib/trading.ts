import { Payment, WeeklyTradeData } from "@/types";

export const TRADING_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
] as const;

export type TradingDay = (typeof TRADING_DAYS)[number];

export interface TradeWeek {
  number: number;
  start: Date;
  end: Date;
}

export interface CycleMonth {
  month: number;
  year: number;
  startDate: Date;
  endDate: Date;
}

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export function getTodayDayName(date = new Date()): string {
  const dayMap: Record<number, TradingDay> = {
    1: "Monday",
    2: "Tuesday",
    3: "Wednesday",
    4: "Thursday",
    5: "Friday",
  };
  return dayMap[date.getDay()] || "Weekend";
}

export function getWeekNumber(date = new Date()): number {
  const now = new Date(date);
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const pastDaysOfYear = (now.getTime() - startOfYear.getTime()) / 86400000;
  return Math.ceil((pastDaysOfYear + startOfYear.getDay() + 1) / 7);
}

function getCycleStartMonday(anchor26th: Date): Date {
  const date = new Date(
    anchor26th.getFullYear(),
    anchor26th.getMonth(),
    anchor26th.getDate(),
  );
  const day = date.getDay();

  if (day >= 1 && day <= 3) {
    // Mon–Wed -> Monday of the same week (24, 25 join the new month)
    date.setDate(date.getDate() - (day - 1));
  } else {
    // Thu–Sun -> next Monday (week stays in the previous month; new month starts next Monday)
    const daysUntilNextMonday = day === 0 ? 1 : 8 - day;
    date.setDate(date.getDate() + daysUntilNextMonday);
  }

  return date;
}

export function getCycleMonthRange(month: number, year: number): CycleMonth {
  const startDate = getCycleStartMonday(new Date(year, month - 1, 26));
  const nextStartMonday = getCycleStartMonday(new Date(year, month, 26));
  const endDate = new Date(nextStartMonday);
  endDate.setDate(endDate.getDate() - 1);

  return {
    month,
    year,
    startDate,
    endDate,
  };
}

export function getCurrentCycleMonth(now = new Date()): CycleMonth {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  const nextCycleStart = getCycleStartMonday(
    new Date(currentYear, currentMonth, 26),
  );

  if (today >= nextCycleStart) {
    return getCycleMonthRange(currentMonth + 1, currentYear);
  }
  return getCycleMonthRange(currentMonth, currentYear);
}

export function getCycleDisplayName(month: number, year: number): string {
  const rawStart = new Date(year, month - 1, 26);
  const rawEnd = new Date(year, month, 25);
  const startMonth = MONTH_NAMES[rawStart.getMonth()];
  const endMonth = MONTH_NAMES[rawEnd.getMonth()];
  return `${startMonth} 26 – ${endMonth} 25`;
}

export function isDateInCycle(date: Date, cycle: CycleMonth): boolean {
  return date >= cycle.startDate && date <= cycle.endDate;
}

export function getWeeksInCycle(month: number, year: number): TradeWeek[] {
  const weeks: TradeWeek[] = [];
  const cycle = getCycleMonthRange(month, year);

  const currentWeekStart = new Date(cycle.startDate);

  while (currentWeekStart <= cycle.endDate) {
    const weekEnd = new Date(currentWeekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);

    weeks.push({
      number: getWeekNumber(currentWeekStart),
      start: new Date(currentWeekStart),
      end: weekEnd,
    });

    currentWeekStart.setDate(currentWeekStart.getDate() + 7);
  }

  return weeks;
}

export function calculateWeeklyTotal(
  weekData: Record<string, string> = {},
): number {
  return TRADING_DAYS.reduce((total, day) => {
    const value = parseFloat(weekData[day] || "");
    return isNaN(value) ? total : total + value;
  }, 0);
}

export function calculateMonthlyTotal(
  weeklyTrades: WeeklyTradeData,
  weeks: TradeWeek[],
  cycle: CycleMonth,
): number {
  let total = 0;

  weeks.forEach((week) => {
    const weekData = weeklyTrades[week.number.toString()] || {};
    TRADING_DAYS.forEach((day, dayIndex) => {
      const raw = weekData[day];
      if (!raw) return;

      const currentDate = new Date(week.start);
      currentDate.setDate(week.start.getDate() + dayIndex);

      if (isDateInCycle(currentDate, cycle)) {
        const value = parseFloat(raw);
        if (!isNaN(value)) total += value;
      }
    });
  });

  return total;
}

export function getStartingCapital(payments: Payment[]): number {
  return payments
    .filter(
      (p) =>
        p.id === "5" ||
        (p.title.toLowerCase() === "invest" && p.type === "expense"),
    )
    .reduce((sum, p) => sum + p.amount, 0);
}

export function formatSignedCurrency(amount: number): string {
  const abs = Math.abs(amount).toFixed(2);
  if (amount > 0) return `+$${abs}`;
  if (amount < 0) return `-$${abs}`;
  return `$${abs}`;
}

export function getPnlTextColor(amount: number): string {
  if (amount > 0) return "text-emerald-600 dark:text-emerald-400";
  if (amount < 0) return "text-red-600 dark:text-red-400";
  return "text-gray-600 dark:text-slate-400";
}
