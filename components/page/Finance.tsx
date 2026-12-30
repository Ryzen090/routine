import React, { useEffect, useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { buildTradingTransactions } from "@/lib/helper";
import { Payment } from "@/types";
import {
  Wallet,
  Sparkles,
  SlidersHorizontal,
  ArrowDownLeft,
  ArrowUpRight,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const HIDDEN_ITEMS_STORAGE_KEY = "financeHiddenItems";

function getTransactionKey(item: { title: string; type: string }) {
  return `${item.title}-${item.type}`;
}

export function Finance() {
  const { state } = useApp();
  const [hiddenKeys, setHiddenKeys] = useState<string[]>([]);
  const [hasLoadedPrefs, setHasLoadedPrefs] = useState(false);

  useEffect(() => {
    try {
      const savedHidden = localStorage.getItem(HIDDEN_ITEMS_STORAGE_KEY);
      if (savedHidden) {
        const parsed = JSON.parse(savedHidden);
        if (Array.isArray(parsed)) {
          setHiddenKeys(
            parsed.filter((k): k is string => typeof k === "string"),
          );
        }
      }
    } catch (error) {
      console.error("Failed to load finance preferences:", error);
    } finally {
      setHasLoadedPrefs(true);
    }
  }, []);

  useEffect(() => {
    if (!hasLoadedPrefs) return;
    try {
      localStorage.setItem(
        HIDDEN_ITEMS_STORAGE_KEY,
        JSON.stringify(hiddenKeys),
      );
    } catch (error) {
      console.error("Failed to save finance preferences:", error);
    }
  }, [hiddenKeys, hasLoadedPrefs]);

  const tradingTransactions = buildTradingTransactions(state.weeklyTrades);

  const transactions = state.payments.reduce<Payment[]>((acc, curr) => {
    const existing = acc.find(
      (t) => t.title === curr.title && t.type === curr.type,
    );

    if (existing) {
      existing.amount += curr.amount;
    } else {
      acc.push({ ...curr });
    }

    return acc;
  }, []);

  const sortedTransactions = [...transactions].sort((a, b) => {
    if (a.type === b.type) {
      return b.amount - a.amount;
    }
    return a.type === "income" ? -1 : 1;
  });

  const expenseTransactions = sortedTransactions.filter(
    (item) => item.type === "expense",
  );

  const visibleTransactions = sortedTransactions.filter(
    (item) =>
      item.type === "income" || !hiddenKeys.includes(getTransactionKey(item)),
  );

  const visibleExpensesCount = expenseTransactions.filter(
    (item) => !hiddenKeys.includes(getTransactionKey(item)),
  ).length;

  const toggleItemVisibility = (key: string) => {
    setHiddenKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const allShown = visibleExpensesCount === expenseTransactions.length;

  const toggleAllVisibility = () => {
    if (allShown) {
      setHiddenKeys(expenseTransactions.map(getTransactionKey));
    } else {
      setHiddenKeys([]);
    }
  };

  const totalIncome = visibleTransactions
    .filter((p) => p.type === "income")
    .reduce((sum, p) => sum + p.amount, 0);

  const totalExpenses = visibleTransactions
    .filter((p) => p.type === "expense")
    .reduce((sum, p) => sum + p.amount, 0);

  const balance = totalIncome - totalExpenses;

  const tradingAmount = tradingTransactions.reduce((sum, t) => {
    return t.type === "income" ? sum + t.amount : sum - t.amount;
  }, 0);

  const expenseRatio =
    totalIncome > 0 ? Math.min((totalExpenses / totalIncome) * 100, 100) : 0;
  const remainingRatio =
    totalIncome > 0 ? Math.max(100 - expenseRatio, 0) : 0;

  return (
    <div className="min-h-screen bg-gray-50/70 dark:bg-slate-950 pt-6 pb-24 px-4 transition-colors">
      <div className="max-w-md mx-auto space-y-6">
        <div className="flex items-end justify-between gap-3 px-0.5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-[#50D5A2] mb-1">
              <Wallet className="h-3.5 w-3.5" />
              <span>Personal Finance</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white leading-none">
              Finance Overview
            </h2>
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-1.5">
              Track your daily income and expenses
            </p>
          </div>

          <span className="rounded-lg bg-gray-100 dark:bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-gray-600 dark:text-slate-300 shrink-0">
            {new Date().toLocaleDateString("en-US", {
              month: "short",
              year: "numeric",
            })}
          </span>
        </div>

        <Card className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950 text-white shadow-md">
          <div
            className={`pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full blur-3xl ${
              balance >= 0 ? "bg-emerald-500/20" : "bg-rose-500/20"
            }`}
          />
          <div className="pointer-events-none absolute -bottom-10 -left-10 h-28 w-28 rounded-full bg-indigo-500/20 blur-3xl" />

          <CardContent className="relative p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-300">
                Total Balance
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  balance >= 0
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-rose-500/20 text-rose-300"
                }`}
              >
                <Sparkles className="h-3 w-3" />
                {balance >= 0 ? "Positive" : "Negative"}
              </span>
            </div>

            <div>
              <div className="text-3xl font-bold tracking-tight tabular-nums text-white">
                {balance < 0 ? "-" : ""}${Math.abs(balance).toFixed(2)}
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {balance >= 0 ? "Keep growing!" : "Watch your spending"}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/10">
              <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2">
                <div className="text-[11px] text-slate-400">Income</div>
                <div className="text-xs font-semibold text-emerald-300 mt-0.5 tabular-nums">
                  +${totalIncome.toFixed(2)}
                </div>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2">
                <div className="text-[11px] text-slate-400">Expenses</div>
                <div className="text-xs font-semibold text-rose-300 mt-0.5 tabular-nums">
                  -${totalExpenses.toFixed(2)}
                </div>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2">
                <div className="text-[11px] text-slate-400">Net Cash Flow</div>
                <div
                  className={`text-xs font-semibold mt-0.5 tabular-nums ${
                    balance >= 0 ? "text-emerald-300" : "text-rose-300"
                  }`}
                >
                  {balance >= 0 ? "+" : "-"}${Math.abs(balance).toFixed(2)}
                </div>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2">
                <div className="text-[11px] text-slate-400">Trading Result</div>
                <div
                  className={`text-xs font-semibold mt-0.5 tabular-nums ${
                    tradingAmount >= 0 ? "text-emerald-300" : "text-rose-300"
                  }`}
                >
                  {tradingAmount >= 0 ? "+" : "-"}$
                  {Math.abs(tradingAmount).toFixed(2)}
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/10 gap-0.5">
                {totalExpenses > 0 && (
                  <div
                    className="h-full bg-[#b6b6b6] transition-all duration-500"
                    style={{ width: `${expenseRatio}%` }}
                  />
                )}
                {remainingRatio > 0 && (
                  <div
                    className="h-full bg-[#50D5A2] transition-all duration-500"
                    style={{ width: `${remainingRatio}%` }}
                  />
                )}
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-300 tabular-nums">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#b6b6b6]" />
                  Expenses ({expenseRatio.toFixed(0)}%)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#50D5A2]" />
                  Remaining ({remainingRatio.toFixed(0)}%)
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-slate-900 border-gray-200/80 dark:border-slate-800 shadow-sm rounded-2xl overflow-hidden">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle className="text-sm font-semibold text-gray-900 dark:text-white">
                  All Transactions
                </CardTitle>
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                  {visibleTransactions.length}{" "}
                  {visibleTransactions.length === 1 ? "item" : "items"} shown
                </p>
              </div>

              <Dialog>
                <DialogTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1.5 px-3 text-xs rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50/80 dark:bg-slate-800 text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    <span>
                      {allShown
                        ? "Filter"
                        : `${visibleExpensesCount}/${expenseTransactions.length}`}
                    </span>
                  </Button>
                </DialogTrigger>

                <DialogContent showCloseButton={false} className="rounded-2xl">
                  <DialogHeader>
                    <DialogTitle>Monthly Payment</DialogTitle>
                    <DialogDescription>
                      Check the items you want to display.
                    </DialogDescription>
                  </DialogHeader>

                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-slate-400 border-b border-gray-100 dark:border-slate-800 pb-2">
                    <span>
                      {visibleExpensesCount} of {expenseTransactions.length}{" "}
                      shown
                    </span>
                    <button
                      type="button"
                      onClick={toggleAllVisibility}
                      className="font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      {allShown ? "Hide all" : "Show all"}
                    </button>
                  </div>

                  <div className="max-h-[45vh] overflow-y-auto space-y-2 pr-1">
                    {expenseTransactions.map((item) => {
                      const key = getTransactionKey(item);
                      const isChecked = !hiddenKeys.includes(key);

                      return (
                        <div
                          key={key}
                          className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 dark:border-slate-800 px-3 py-2.5 hover:bg-gray-50 dark:hover:bg-slate-800/60 transition-colors"
                        >
                          <label className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer">
                            <Checkbox
                              checked={isChecked}
                              onCheckedChange={() => toggleItemVisibility(key)}
                            />
                            <span className="text-xs font-medium uppercase text-gray-800 dark:text-slate-200 truncate">
                              {item.title}
                            </span>
                          </label>
                          <span className="text-xs font-semibold text-rose-600 dark:text-rose-400 shrink-0 tabular-nums">
                            -${item.amount.toFixed(2)}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <DialogFooter>
                    <DialogClose asChild>
                      <Button type="button" size="sm" className="rounded-xl">
                        Done
                      </Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>

          <CardContent className="space-y-2.5">
            {visibleTransactions.length === 0 ? (
              <div className="rounded-xl bg-gray-50 dark:bg-slate-800/50 text-center text-xs text-gray-500 dark:text-slate-400 py-6">
                No items selected. Use Filter to choose items to show.
              </div>
            ) : (
              <div className="space-y-2">
                {visibleTransactions.map((item) => {
                  const isIncome = item.type === "income";
                  const share =
                    !isIncome && totalIncome > 0
                      ? Math.round((item.amount / totalIncome) * 100)
                      : null;

                  return (
                    <div
                      key={getTransactionKey(item)}
                      className="flex items-center justify-between gap-3 rounded-xl bg-gray-50/70 dark:bg-slate-800/50 hover:bg-gray-100/80 dark:hover:bg-slate-800 px-3 py-2.5 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg ${
                            isIncome
                              ? "bg-emerald-100/80 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400"
                              : "bg-rose-100/80 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400"
                          }`}
                        >
                          {isIncome ? (
                            <ArrowDownLeft className="h-4 w-4" />
                          ) : (
                            <ArrowUpRight className="h-4 w-4" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold uppercase text-gray-900 dark:text-slate-100 truncate">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-gray-500 dark:text-slate-400">
                            {isIncome
                              ? "Income"
                              : share !== null
                                ? `${share}% of income`
                                : "Expense"}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`text-xs font-bold tabular-nums shrink-0 ${
                          isIncome
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {isIncome ? "+" : "-"}${item.amount.toFixed(2)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="pt-2 border-t border-gray-100 dark:border-slate-800">
              <div className="flex items-center justify-between rounded-xl bg-gray-50 dark:bg-slate-800/60 px-3 py-2.5">
                <span className="text-xs font-medium text-gray-600 dark:text-slate-400">
                  Savings Rate
                </span>
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded-full tabular-nums ${
                    balance > 0
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      : "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {totalIncome > 0
                    ? `${((balance / totalIncome) * 100).toFixed(1)}%`
                    : "0%"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
