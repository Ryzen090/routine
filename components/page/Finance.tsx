import React, { useEffect, useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { buildTradingTransactions } from "@/lib/helper";
import { Wallet, Sparkles, PieChart, SlidersHorizontal } from "lucide-react";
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
      const saved = localStorage.getItem(HIDDEN_ITEMS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setHiddenKeys(
            parsed.filter((k): k is string => typeof k === "string"),
          );
        }
      }
    } catch (error) {
      console.error("Failed to load finance visibility preferences:", error);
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
      console.error("Failed to save finance visibility preferences:", error);
    }
  }, [hiddenKeys, hasLoadedPrefs]);

  const tradingTransactions = buildTradingTransactions(state.weeklyTrades);
  const Transaction = [...state.payments];
  const allTransactions = [...state.payments, ...tradingTransactions];

  const transactions = Transaction.reduce(
    (acc, curr) => {
      const existing = acc.find(
        (t) => t.title === curr.title && t.type === curr.type,
      );

      if (existing) {
        existing.amount += curr.amount;
      } else {
        acc.push({ ...curr });
      }

      return acc;
    },
    [] as typeof allTransactions,
  );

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

  return (
    <div className="space-y-6 bg-white dark:bg-slate-950 min-h-screen pt-5 pb-20 px-4 transition-colors">
      <div className="max-w-md mx-auto space-y-6">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-gray-900 to-gray-800 dark:from-slate-800 dark:to-slate-900 rounded-2xl mb-2 shadow-lg border border-gray-700/20 dark:border-slate-700">
            <Wallet className="w-7 h-7 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Finance Overview
            </h2>
            <p className="text-gray-600 dark:text-slate-400 mt-1">
              Track your daily income and expenses
            </p>
          </div>
        </div>

        <Card className="bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800 shadow-sm">
          <CardContent className="p-5 relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl" />
            <div className="absolute bottom-0 left-0 w-20 h-20 bg-blue-500/10 rounded-full blur-2xl" />
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <span className="text-gray-800 dark:text-slate-200 text-xs font-medium">
                  Total Balance
                </span>
                <Sparkles className="w-4 h-4 text-emerald-400" />
              </div>
              <div
                className={`text-3xl font-bold mb-2 ${balance >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-500 dark:text-red-400"}`}
              >
                ${balance.toFixed(2)}
              </div>

              <div className="flex items-center gap-2">
                <div
                  className={`text-xs px-2 py-1 rounded-full ${balance >= 0 ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400" : "bg-red-500/20 text-red-500 dark:text-red-400"}`}
                >
                  {balance >= 0 ? "↑ Positive" : "↓ Negative"}
                </div>
                <div className="text-xs text-gray-500 dark:text-slate-400">
                  {balance >= 0 ? "Keep growing!" : "Watch your spending"}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800 shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-sm text-gray-900 dark:text-white">
                  Cash Flow Analysis
                </CardTitle>
                <div className="text-xs text-gray-600 dark:text-slate-400">
                  Income vs Expenses
                </div>
              </div>
              <PieChart className="h-4 w-4 text-gray-400 dark:text-slate-500" />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-gray-600 dark:text-slate-400">
                  Income
                </span>
                <span className="font-medium text-emerald-600 dark:text-emerald-400">
                  ${totalIncome.toFixed(2)}
                </span>
              </div>
              <div className="relative h-2 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="absolute left-0 top-0 h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${totalIncome > 0 ? "100%" : "0%"}` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-gray-600 dark:text-slate-400">
                  Expenses
                </span>
                <span className="font-medium text-red-600 dark:text-red-400">
                  ${totalExpenses.toFixed(2)}
                </span>
              </div>
              <div className="relative h-2 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="absolute left-0 top-0 h-full bg-gradient-to-r from-red-400 to-red-500 rounded-full transition-all duration-500"
                  style={{ width: `${totalExpenses > 0 ? "100%" : "0%"}` }}
                />
              </div>
            </div>

            <div className="border-t border-gray-100 dark:border-slate-800 pt-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-slate-400">
                  Net Cash Flow
                </span>
                <div
                  className={`text-sm font-bold ${balance >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}
                >
                  ${balance.toFixed(2)}
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-slate-400">
                  Trading Result
                </span>
                <div
                  className={`text-sm font-bold ${tradingAmount >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}
                >
                  ${tradingAmount.toFixed(2)}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800 shadow-sm">
          <CardHeader className="pb-0">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div>
                  <CardTitle className="text-sm text-gray-900 dark:text-white">
                    All Transactions
                  </CardTitle>
                  <div className="text-xs text-gray-600 dark:text-slate-400">
                    Today&apos;s activity
                  </div>
                </div>
              </div>

              <Dialog>
                <DialogTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1.5 px-2.5 text-xs border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    <span>
                      {allShown
                        ? "Filter"
                        : `${visibleExpensesCount}/${expenseTransactions.length}`}
                    </span>
                  </Button>
                </DialogTrigger>

                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Monthly Payment</DialogTitle>
                    <DialogDescription>
                      Check the items you want to display in Finance.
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

                  <div className="max-h-[55vh] overflow-y-auto space-y-2 pr-1">
                    {expenseTransactions.map((item) => {
                      const key = getTransactionKey(item);
                      const isChecked = !hiddenKeys.includes(key);

                      return (
                        <label
                          key={key}
                          className="flex items-center justify-between gap-3 rounded-lg border border-gray-100 dark:border-slate-800 px-3 py-2.5 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800/60 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Checkbox
                              checked={isChecked}
                              onCheckedChange={() => toggleItemVisibility(key)}
                            />
                            <span className="text-xs font-medium uppercase text-gray-800 dark:text-slate-200 truncate">
                              {item.title}
                            </span>
                          </div>
                          <span
                            className={`text-xs font-semibold shrink-0 ${
                              item.type === "income"
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-red-600 dark:text-red-400"
                            }`}
                          >
                            {item.type === "income" ? "+" : "-"}$
                            {item.amount.toFixed(2)}
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  <DialogFooter>
                    <DialogClose asChild>
                      <Button type="button" size="sm">
                        Done
                      </Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>

          <CardContent className="space-y-3 mt-4">
            {visibleTransactions.length === 0 ? (
              <div className="text-center text-xs text-gray-500 dark:text-slate-400 py-4">
                No items selected. Use Filter to choose items to show.
              </div>
            ) : (
              visibleTransactions.map((item) => (
                <div
                  key={getTransactionKey(item)}
                  className="flex justify-between text-xs border-b border-gray-50 dark:border-slate-800/60 pb-2 last:border-0"
                >
                  <span className="text-gray-700 dark:text-slate-300 font-medium uppercase">
                    {item.title}
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      item.type === "income"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    {item.type === "income" ? "+" : "-"}$
                    {item.amount.toFixed(2)}
                  </span>
                </div>
              ))
            )}

            <div className="flex justify-between text-xs pt-2">
              <span className="text-gray-600 dark:text-slate-400">
                Savings Rate
              </span>
              <span
                className={`font-medium ${
                  balance > 0
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-red-600 dark:text-red-400"
                }`}
              >
                {totalIncome > 0
                  ? ((balance / totalIncome) * 100).toFixed(1) + "%"
                  : "0%"}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
