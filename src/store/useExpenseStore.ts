import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BudgetSettings,
  CategoryKey,
  Currency,
  Transaction,
  WeekNumber,
  WeekSummary,
} from '../types';
import { isSameDay } from '../utils/format';

const STORAGE_KEY_TX = 'smart_plan_transactions_v1';
const STORAGE_KEY_SETTINGS = 'smart_plan_settings_v1';

export const DEFAULT_SETTINGS: BudgetSettings = {
  monthlyBudgetSYP: 2_500_000,
  dailyLeakCapSYP: 5_000,
  trackCompanyUSD: true,
  fridayReminder: true,
  useEasternDigits: false,
  darkMode: false,
  activeWeek: 1,
};

function createSeedTransactions(): Transaction[] {
  const now = new Date();
  const makeDate = (daysAgo: number, hour: number, minute: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    d.setHours(hour, minute, 0, 0);
    return d.toISOString();
  };

  return [
    {
      id: 'seed-1',
      amount: 25_000,
      currency: 'SYP',
      category: 'necessary',
      note: 'مشتريات منزلية',
      week: 1,
      createdAt: makeDate(0, 10, 30),
    },
    {
      id: 'seed-2',
      amount: 1_500,
      currency: 'SYP',
      category: 'leak',
      note: 'قهوة سريعة',
      week: 1,
      createdAt: makeDate(0, 9, 15),
    },
    {
      id: 'seed-3',
      amount: 18_750,
      currency: 'SYP',
      category: 'growth',
      note: 'اشتراك كتاب',
      week: 1,
      createdAt: makeDate(1, 16, 0),
    },
    {
      id: 'seed-4',
      amount: 45,
      currency: 'USD',
      category: 'company',
      note: 'استضافة وخوادم',
      week: 1,
      createdAt: makeDate(3, 14, 20),
    },
  ];
}

function loadSettings(): BudgetSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<BudgetSettings>;
    const week = Number(parsed.activeWeek);
    return {
      monthlyBudgetSYP:
        typeof parsed.monthlyBudgetSYP === 'number' && parsed.monthlyBudgetSYP > 0
          ? parsed.monthlyBudgetSYP
          : DEFAULT_SETTINGS.monthlyBudgetSYP,
      dailyLeakCapSYP:
        typeof parsed.dailyLeakCapSYP === 'number' && parsed.dailyLeakCapSYP >= 0
          ? parsed.dailyLeakCapSYP
          : DEFAULT_SETTINGS.dailyLeakCapSYP,
      trackCompanyUSD:
        typeof parsed.trackCompanyUSD === 'boolean'
          ? parsed.trackCompanyUSD
          : DEFAULT_SETTINGS.trackCompanyUSD,
      fridayReminder:
        typeof parsed.fridayReminder === 'boolean'
          ? parsed.fridayReminder
          : DEFAULT_SETTINGS.fridayReminder,
      useEasternDigits:
        typeof parsed.useEasternDigits === 'boolean'
          ? parsed.useEasternDigits
          : DEFAULT_SETTINGS.useEasternDigits,
      darkMode:
        typeof parsed.darkMode === 'boolean' ? parsed.darkMode : DEFAULT_SETTINGS.darkMode,
      activeWeek: (week >= 1 && week <= 4 ? week : 1) as WeekNumber,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function loadTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TX);
    if (!raw) return createSeedTransactions();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return createSeedTransactions();
    return parsed as Transaction[];
  } catch {
    return createSeedTransactions();
  }
}

export interface AddTransactionInput {
  amount: number;
  currency: Currency;
  category: CategoryKey;
  note: string;
  week?: WeekNumber;
}

export function useExpenseStore() {
  const [settings, setSettings] = useState<BudgetSettings>(() => loadSettings());
  const [transactions, setTransactions] = useState<Transaction[]>(() => loadTransactions());
  const [lastDeleted, setLastDeleted] = useState<Transaction | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TX, JSON.stringify(transactions));
    } catch {
      // Ignore storage quota errors
    }
  }, [transactions]);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.darkMode]);

  const weeklyShareSYP = useMemo(
    () => Math.round(settings.monthlyBudgetSYP / 4),
    [settings.monthlyBudgetSYP]
  );

  const addTransaction = useCallback(
    (input: AddTransactionInput): Transaction => {
      const entry: Transaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        amount: Math.round(input.amount),
        currency: input.currency,
        category: input.category,
        note: input.note.trim(),
        week: input.week ?? settings.activeWeek,
        createdAt: new Date().toISOString(),
      };
      setTransactions((prev) => [entry, ...prev]);
      return entry;
    },
    [settings.activeWeek]
  );

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => {
      const found = prev.find((tx) => tx.id === id) ?? null;
      if (found) setLastDeleted(found);
      return prev.filter((tx) => tx.id !== id);
    });
  }, []);

  const undoDelete = useCallback(() => {
    setLastDeleted((deleted) => {
      if (!deleted) return null;
      setTransactions((prev) => {
        if (prev.some((tx) => tx.id === deleted.id)) return prev;
        return [deleted, ...prev].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      });
      return null;
    });
  }, []);

  const dismissUndo = useCallback(() => setLastDeleted(null), []);

  const updateSettings = useCallback((partial: Partial<BudgetSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const setActiveWeek = useCallback((week: WeekNumber) => {
    setSettings((prev) => ({ ...prev, activeWeek: week }));
  }, []);

  const resetDemoData = useCallback(() => {
    setTransactions(createSeedTransactions());
    setSettings(DEFAULT_SETTINGS);
    setLastDeleted(null);
  }, []);

  const clearAllTransactions = useCallback(() => {
    setTransactions([]);
    setLastDeleted(null);
  }, []);

  const weekSummaries: WeekSummary[] = useMemo(() => {
    const weeks: WeekNumber[] = [1, 2, 3, 4];
    return weeks.map((week) => {
      const weekTxs = transactions.filter((tx) => tx.week === week);
      const breakdownSYP: Record<CategoryKey, number> = {
        necessary: 0,
        leak: 0,
        company: 0,
        growth: 0,
      };
      const breakdownUSD: Record<CategoryKey, number> = {
        necessary: 0,
        leak: 0,
        company: 0,
        growth: 0,
      };

      let spentSYP = 0;
      let companyUSD = 0;

      for (const tx of weekTxs) {
        if (tx.currency === 'SYP') {
          breakdownSYP[tx.category] += tx.amount;
          // Separate company expenses only when they are in USD, just like the design
          spentSYP += tx.amount;
        } else {
          breakdownUSD[tx.category] += tx.amount;
          companyUSD += tx.amount;
        }
      }

      const remainingSYP = Math.max(0, weeklyShareSYP - spentSYP);
      const status: WeekSummary['status'] =
        week === settings.activeWeek
          ? 'active'
          : week < settings.activeWeek
          ? 'completed'
          : 'upcoming';

      const weeklyLeakCap = settings.dailyLeakCapSYP * 7;
      let evaluation: WeekSummary['evaluation'];
      if (spentSYP > weeklyShareSYP) {
        evaluation = {
          label: 'تحتاج انتباه',
          toneClass:
            'bg-cat-leak text-on-cat-leak border border-cat-leak-border dark:bg-[#3B1618] dark:text-[#FECACA] dark:border-[#6B262B]',
          reason: 'تم تجاوز الحصة الأسبوعية المخصصة.',
        };
      } else if (settings.dailyLeakCapSYP > 0 && breakdownSYP.leak > weeklyLeakCap) {
        evaluation = {
          label: 'تحتاج انتباه',
          toneClass:
            'bg-cat-leak text-on-cat-leak border border-cat-leak-border dark:bg-[#3B1618] dark:text-[#FECACA] dark:border-[#6B262B]',
          reason: 'مصاريف التسرب تجاوزت السقف الأسبوعي.',
        };
      } else if (
        spentSYP > weeklyShareSYP * 0.85 ||
        (settings.dailyLeakCapSYP > 0 && breakdownSYP.leak > weeklyLeakCap * 0.7)
      ) {
        evaluation = {
          label: 'جيد',
          toneClass:
            'bg-cat-growth text-on-cat-growth border border-cat-growth-border dark:bg-[#362609] dark:text-[#FDE68A] dark:border-[#694B14]',
          reason: 'الإنفاق ضمن الحدود مع اقتراب طفيف من السقف.',
        };
      } else {
        evaluation = {
          label: 'ممتاز',
          toneClass:
            'bg-cat-company text-on-cat-company border border-cat-company-border dark:bg-[#132E1F] dark:text-[#BBF7D0] dark:border-[#1E5636]',
          reason: 'إنفاق متوازن ضمن الحصة الأسبوعية والسقف اليومي.',
        };
      }

      return {
        week,
        allocatedSYP: weeklyShareSYP,
        spentSYP,
        remainingSYP,
        companyUSD,
        companySYP: breakdownSYP.company,
        breakdownSYP,
        breakdownUSD,
        transactionCount: weekTxs.length,
        status,
        evaluation,
      };
    });
  }, [transactions, weeklyShareSYP, settings.activeWeek, settings.dailyLeakCapSYP]);

  const activeWeekSummary = useMemo(
    () => weekSummaries.find((w) => w.week === settings.activeWeek) ?? weekSummaries[0],
    [weekSummaries, settings.activeWeek]
  );

  const leakTodaySYP = useMemo(() => {
    const today = new Date();
    return transactions.reduce((sum, tx) => {
      if (
        tx.category === 'leak' &&
        tx.currency === 'SYP' &&
        isSameDay(new Date(tx.createdAt), today)
      ) {
        return sum + tx.amount;
      }
      return sum;
    }, 0);
  }, [transactions]);

  return {
    settings,
    transactions,
    weeklyShareSYP,
    weekSummaries,
    activeWeekSummary,
    leakTodaySYP,
    lastDeleted,
    addTransaction,
    deleteTransaction,
    undoDelete,
    dismissUndo,
    updateSettings,
    setActiveWeek,
    resetDemoData,
    clearAllTransactions,
  };
}
