import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BudgetCycle,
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
const STORAGE_KEY_CYCLES = 'smart_plan_cycles_v1';

export const DEFAULT_CYCLE_ID = 'cycle-1';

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
      cycleId: DEFAULT_CYCLE_ID,
      createdAt: makeDate(0, 10, 30),
    },
    {
      id: 'seed-2',
      amount: 1_500,
      currency: 'SYP',
      category: 'leak',
      note: 'قهوة سريعة',
      week: 1,
      cycleId: DEFAULT_CYCLE_ID,
      createdAt: makeDate(0, 9, 15),
    },
    {
      id: 'seed-3',
      amount: 18_750,
      currency: 'SYP',
      category: 'growth',
      note: 'اشتراك كتاب',
      week: 1,
      cycleId: DEFAULT_CYCLE_ID,
      createdAt: makeDate(1, 16, 0),
    },
    {
      id: 'seed-4',
      amount: 45,
      currency: 'USD',
      category: 'company',
      note: 'استضافة وخوادم',
      week: 1,
      cycleId: DEFAULT_CYCLE_ID,
      createdAt: makeDate(3, 14, 20),
    },
  ];
}

function writeStorage(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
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
    return (parsed as Transaction[]).map((tx) => ({
      ...tx,
      cycleId: tx.cycleId ?? DEFAULT_CYCLE_ID,
    }));
  } catch {
    return createSeedTransactions();
  }
}

function createInitialCycle(initialSettings: BudgetSettings, txs: Transaction[]): BudgetCycle {
  const earliest = txs.reduce((min, tx) => {
    const t = new Date(tx.createdAt).getTime();
    return Number.isFinite(t) && t < min ? t : min;
  }, Date.now());

  return {
    id: DEFAULT_CYCLE_ID,
    name: 'الميزانية 1',
    monthlyBudgetSYP: initialSettings.monthlyBudgetSYP,
    dailyLeakCapSYP: initialSettings.dailyLeakCapSYP,
    startedAt: new Date(earliest).toISOString(),
  };
}

function loadCycles(initialSettings: BudgetSettings, txs: Transaction[]): BudgetCycle[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CYCLES);
    if (!raw) return [createInitialCycle(initialSettings, txs)];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [createInitialCycle(initialSettings, txs)];
    }
    return parsed as BudgetCycle[];
  } catch {
    return [createInitialCycle(initialSettings, txs)];
  }
}

export function computeWeekSummaries(
  cycleTransactions: Transaction[],
  monthlyBudgetSYP: number,
  dailyLeakCapSYP: number,
  activeWeek: WeekNumber
): WeekSummary[] {
  const weeklyShareSYP = Math.round(monthlyBudgetSYP / 4);
  const weeks: WeekNumber[] = [1, 2, 3, 4];

  return weeks.map((week) => {
    const weekTxs = cycleTransactions.filter((tx) => tx.week === week);
    const breakdownSYP: Record<CategoryKey, number> = {
      necessary: 0,
      leak: 0,
      company: 0,
      growth: 0,
      entertainment: 0,
      charity: 0,
      emergency: 0,
    };
    const breakdownUSD: Record<CategoryKey, number> = {
      necessary: 0,
      leak: 0,
      company: 0,
      growth: 0,
      entertainment: 0,
      charity: 0,
      emergency: 0,
    };

    let spentSYP = 0;
    let companyUSD = 0;

    for (const tx of weekTxs) {
      if (tx.currency === 'SYP') {
        breakdownSYP[tx.category] += tx.amount;
        spentSYP += tx.amount;
      } else {
        breakdownUSD[tx.category] += tx.amount;
        companyUSD += tx.amount;
      }
    }

    const remainingSYP = Math.max(0, weeklyShareSYP - spentSYP);
    const status: WeekSummary['status'] =
      week === activeWeek
        ? 'active'
        : week < activeWeek
        ? 'completed'
        : 'upcoming';

    const weeklyLeakCap = dailyLeakCapSYP * 7;
    let evaluation: WeekSummary['evaluation'];
    if (spentSYP > weeklyShareSYP) {
      evaluation = {
        label: 'تحتاج انتباه',
        toneClass:
          'bg-cat-leak text-on-cat-leak border border-cat-leak-border dark:bg-[#3B1618] dark:text-[#FECACA] dark:border-[#6B262B]',
        reason: 'تم تجاوز الحصة الأسبوعية المخصصة.',
      };
    } else if (dailyLeakCapSYP > 0 && breakdownSYP.leak > weeklyLeakCap) {
      evaluation = {
        label: 'تحتاج انتباه',
        toneClass:
          'bg-cat-leak text-on-cat-leak border border-cat-leak-border dark:bg-[#3B1618] dark:text-[#FECACA] dark:border-[#6B262B]',
        reason: 'مصاريف التسرب تجاوزت السقف الأسبوعي.',
      };
    } else if (
      spentSYP > weeklyShareSYP * 0.85 ||
      (dailyLeakCapSYP > 0 && breakdownSYP.leak > weeklyLeakCap * 0.7)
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
}

export interface AddTransactionInput {
  amount: number;
  currency: Currency;
  category: CategoryKey;
  note: string;
  week?: WeekNumber;
}

export interface StartNewCycleInput {
  previousCycleName?: string;
  newCycleName?: string;
  newMonthlyBudgetSYP?: number;
}

export interface ArchivedCycleSummary {
  cycle: BudgetCycle;
  weekSummaries: WeekSummary[];
  totalSpentSYP: number;
  totalRemainingSYP: number;
  totalCompanyUSD: number;
  transactionCount: number;
}

export function useExpenseStore() {
  const initialRef = useRef<{
    settings: BudgetSettings;
    transactions: Transaction[];
    cycles: BudgetCycle[];
  } | null>(null);

  if (!initialRef.current) {
    const loadedSettings = loadSettings();
    const loadedTransactions = loadTransactions();
    const loadedCycles = loadCycles(loadedSettings, loadedTransactions);
    initialRef.current = {
      settings: loadedSettings,
      transactions: loadedTransactions,
      cycles: loadedCycles,
    };
  }

  const [settings, setSettings] = useState<BudgetSettings>(initialRef.current.settings);
  const [transactions, setTransactions] = useState<Transaction[]>(
    initialRef.current.transactions
  );
  const [cycles, setCycles] = useState<BudgetCycle[]>(initialRef.current.cycles);
  const [lastDeleted, setLastDeleted] = useState<Transaction | null>(null);

  const settingsRef = useRef<BudgetSettings>(settings);
  const transactionsRef = useRef<Transaction[]>(transactions);
  const cyclesRef = useRef<BudgetCycle[]>(cycles);

  settingsRef.current = settings;
  transactionsRef.current = transactions;
  cyclesRef.current = cycles;

  const commitSettings = useCallback((next: BudgetSettings) => {
    settingsRef.current = next;
    writeStorage(STORAGE_KEY_SETTINGS, next);
    setSettings(next);
  }, []);

  const commitTransactions = useCallback((next: Transaction[]) => {
    transactionsRef.current = next;
    writeStorage(STORAGE_KEY_TX, next);
    setTransactions(next);
  }, []);

  const commitCycles = useCallback((next: BudgetCycle[]) => {
    cyclesRef.current = next;
    writeStorage(STORAGE_KEY_CYCLES, next);
    setCycles(next);
  }, []);

  // Ensure initial seed keys exist once (without overwriting existing valid data)
  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY_SETTINGS) === null) {
        writeStorage(STORAGE_KEY_SETTINGS, settingsRef.current);
      }
      if (localStorage.getItem(STORAGE_KEY_TX) === null) {
        writeStorage(STORAGE_KEY_TX, transactionsRef.current);
      }
      if (localStorage.getItem(STORAGE_KEY_CYCLES) === null) {
        writeStorage(STORAGE_KEY_CYCLES, cyclesRef.current);
      }
    } catch {
      // Ignore storage errors
    }

    // Request persistent storage so mobile browsers / WebViews keep saved records
    if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
      navigator.storage.persist().catch(() => {
        // Ignore if browser rejects persistence request
      });
    }
  }, []);

  // Keep state synced when returning via Back button (bfcache), app resume, or other tabs
  useEffect(() => {
    const syncFromStorage = () => {
      try {
        const rawSettings = localStorage.getItem(STORAGE_KEY_SETTINGS);
        if (rawSettings !== null) {
          const nextSettings = loadSettings();
          if (JSON.stringify(nextSettings) !== JSON.stringify(settingsRef.current)) {
            settingsRef.current = nextSettings;
            setSettings(nextSettings);
          }
        }
        const rawTx = localStorage.getItem(STORAGE_KEY_TX);
        if (rawTx !== null) {
          const nextTx = loadTransactions();
          if (JSON.stringify(nextTx) !== JSON.stringify(transactionsRef.current)) {
            transactionsRef.current = nextTx;
            setTransactions(nextTx);
          }
        }
        const rawCycles = localStorage.getItem(STORAGE_KEY_CYCLES);
        if (rawCycles !== null) {
          const nextCycles = loadCycles(settingsRef.current, transactionsRef.current);
          if (JSON.stringify(nextCycles) !== JSON.stringify(cyclesRef.current)) {
            cyclesRef.current = nextCycles;
            setCycles(nextCycles);
          }
        }
      } catch {
        // Ignore read errors
      }
    };

    const flushToStorage = () => {
      writeStorage(STORAGE_KEY_SETTINGS, settingsRef.current);
      writeStorage(STORAGE_KEY_TX, transactionsRef.current);
      writeStorage(STORAGE_KEY_CYCLES, cyclesRef.current);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushToStorage();
      } else if (document.visibilityState === 'visible') {
        syncFromStorage();
      }
    };

    const handlePageShow = () => {
      syncFromStorage();
    };

    window.addEventListener('storage', syncFromStorage);
    window.addEventListener('pageshow', handlePageShow);
    window.addEventListener('pagehide', flushToStorage);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('storage', syncFromStorage);
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('pagehide', flushToStorage);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.darkMode]);

  const activeCycle = useMemo(() => {
    return cycles.find((c) => !c.endedAt) ?? cycles[cycles.length - 1];
  }, [cycles]);

  const activeCycleTransactions = useMemo(
    () =>
      transactions.filter(
        (tx) => (tx.cycleId ?? DEFAULT_CYCLE_ID) === activeCycle.id
      ),
    [transactions, activeCycle.id]
  );

  const weeklyShareSYP = useMemo(
    () => Math.round(settings.monthlyBudgetSYP / 4),
    [settings.monthlyBudgetSYP]
  );

  const addTransaction = useCallback(
    (input: AddTransactionInput): Transaction => {
      const currentSettings = settingsRef.current;
      const currentCycles = cyclesRef.current;
      const currentActiveCycle =
        currentCycles.find((c) => !c.endedAt) ?? currentCycles[currentCycles.length - 1];

      const entry: Transaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        amount: Math.round(input.amount),
        currency: input.currency,
        category: input.category,
        note: input.note.trim(),
        week: input.week ?? currentSettings.activeWeek,
        cycleId: currentActiveCycle.id,
        createdAt: new Date().toISOString(),
      };
      commitTransactions([entry, ...transactionsRef.current]);
      return entry;
    },
    [commitTransactions]
  );

  const deleteTransaction = useCallback(
    (id: string) => {
      const prev = transactionsRef.current;
      const found = prev.find((tx) => tx.id === id) ?? null;
      if (found) setLastDeleted(found);
      commitTransactions(prev.filter((tx) => tx.id !== id));
    },
    [commitTransactions]
  );

  const undoDelete = useCallback(() => {
    setLastDeleted((deleted) => {
      if (!deleted) return null;
      const prev = transactionsRef.current;
      if (!prev.some((tx) => tx.id === deleted.id)) {
        const next = [deleted, ...prev].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        commitTransactions(next);
      }
      return null;
    });
  }, [commitTransactions]);

  const dismissUndo = useCallback(() => setLastDeleted(null), []);

  const updateSettings = useCallback(
    (partial: Partial<BudgetSettings>) => {
      const nextSettings = { ...settingsRef.current, ...partial };
      commitSettings(nextSettings);

      if (
        typeof partial.monthlyBudgetSYP === 'number' ||
        typeof partial.dailyLeakCapSYP === 'number'
      ) {
        const currentCycles = cyclesRef.current;
        const currentActiveCycle =
          currentCycles.find((c) => !c.endedAt) ?? currentCycles[currentCycles.length - 1];
        const nextCycles = currentCycles.map((c) =>
          c.id === currentActiveCycle.id
            ? {
                ...c,
                monthlyBudgetSYP:
                  typeof partial.monthlyBudgetSYP === 'number'
                    ? partial.monthlyBudgetSYP
                    : c.monthlyBudgetSYP,
                dailyLeakCapSYP:
                  typeof partial.dailyLeakCapSYP === 'number'
                    ? partial.dailyLeakCapSYP
                    : c.dailyLeakCapSYP,
              }
            : c
        );
        commitCycles(nextCycles);
      }
    },
    [commitSettings, commitCycles]
  );

  const setActiveWeek = useCallback(
    (week: WeekNumber) => {
      commitSettings({ ...settingsRef.current, activeWeek: week });
    },
    [commitSettings]
  );

  const startNewBudgetCycle = useCallback(
    (input?: StartNewCycleInput) => {
      const currentSettings = settingsRef.current;
      const currentCycles = cyclesRef.current;
      const currentActiveCycle =
        currentCycles.find((c) => !c.endedAt) ?? currentCycles[currentCycles.length - 1];
      const nowIso = new Date().toISOString();
      const nextBudget =
        input?.newMonthlyBudgetSYP && input.newMonthlyBudgetSYP > 0
          ? input.newMonthlyBudgetSYP
          : currentSettings.monthlyBudgetSYP;

      const nextIndex = currentCycles.length + 1;
      const newCycle: BudgetCycle = {
        id: `cycle-${Date.now()}`,
        name: input?.newCycleName?.trim() || `الميزانية ${nextIndex}`,
        monthlyBudgetSYP: nextBudget,
        dailyLeakCapSYP: currentSettings.dailyLeakCapSYP,
        startedAt: nowIso,
      };

      const nextCycles = [
        ...currentCycles.map((c) =>
          c.id === currentActiveCycle.id
            ? {
                ...c,
                name: input?.previousCycleName?.trim() || c.name,
                monthlyBudgetSYP: currentSettings.monthlyBudgetSYP,
                dailyLeakCapSYP: currentSettings.dailyLeakCapSYP,
                endedAt: nowIso,
              }
            : c
        ),
        newCycle,
      ];

      commitCycles(nextCycles);
      commitSettings({
        ...currentSettings,
        monthlyBudgetSYP: nextBudget,
        activeWeek: 1,
      });
    },
    [commitCycles, commitSettings]
  );

  const resetDemoData = useCallback(() => {
    const seeds = createSeedTransactions();
    commitTransactions(seeds);
    commitSettings(DEFAULT_SETTINGS);
    commitCycles([createInitialCycle(DEFAULT_SETTINGS, seeds)]);
    setLastDeleted(null);
  }, [commitTransactions, commitSettings, commitCycles]);

  const clearAllTransactions = useCallback(() => {
    commitTransactions([]);
    setLastDeleted(null);
  }, [commitTransactions]);

  const weekSummaries: WeekSummary[] = useMemo(
    () =>
      computeWeekSummaries(
        activeCycleTransactions,
        settings.monthlyBudgetSYP,
        settings.dailyLeakCapSYP,
        settings.activeWeek
      ),
    [
      activeCycleTransactions,
      settings.monthlyBudgetSYP,
      settings.dailyLeakCapSYP,
      settings.activeWeek,
    ]
  );

  const archivedCycles: ArchivedCycleSummary[] = useMemo(() => {
    return cycles
      .filter((c) => Boolean(c.endedAt))
      .slice()
      .reverse()
      .map((cycle) => {
        const cycleTxs = transactions.filter(
          (tx) => (tx.cycleId ?? DEFAULT_CYCLE_ID) === cycle.id
        );
        const summaries = computeWeekSummaries(
          cycleTxs,
          cycle.monthlyBudgetSYP,
          cycle.dailyLeakCapSYP,
          4
        );
        const totalSpentSYP = summaries.reduce((s, w) => s + w.spentSYP, 0);
        const totalCompanyUSD = summaries.reduce((s, w) => s + w.companyUSD, 0);
        return {
          cycle,
          weekSummaries: summaries,
          totalSpentSYP,
          totalRemainingSYP: Math.max(0, cycle.monthlyBudgetSYP - totalSpentSYP),
          totalCompanyUSD,
          transactionCount: cycleTxs.length,
        };
      });
  }, [cycles, transactions]);

  const activeWeekSummary = useMemo(
    () => weekSummaries.find((w) => w.week === settings.activeWeek) ?? weekSummaries[0],
    [weekSummaries, settings.activeWeek]
  );

  const leakTodaySYP = useMemo(() => {
    const today = new Date();
    return activeCycleTransactions.reduce((sum, tx) => {
      if (
        tx.category === 'leak' &&
        tx.currency === 'SYP' &&
        isSameDay(new Date(tx.createdAt), today)
      ) {
        return sum + tx.amount;
      }
      return sum;
    }, 0);
  }, [activeCycleTransactions]);

  return {
    settings,
    transactions,
    activeCycle,
    cycles,
    activeCycleTransactions,
    archivedCycles,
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
    startNewBudgetCycle,
    resetDemoData,
    clearAllTransactions,
  };
}
