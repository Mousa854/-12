import { useMemo, useState } from 'react';
import { Check, Copy, Search, X } from 'lucide-react';
import { TransactionRow } from '../components/TransactionRow';
import {
  BudgetCycle,
  BudgetSettings,
  CATEGORY_META,
  CATEGORY_ORDER,
  CategoryKey,
  Transaction,
  WeekNumber,
} from '../types';
import {
  buildHistoryReport,
  copyTextSafely,
  formatNumber,
  getRelativeDayGroup,
  normalizeDigits,
} from '../utils/format';
import { DEFAULT_CYCLE_ID } from '../store/useExpenseStore';

interface HistoryViewProps {
  settings: BudgetSettings;
  transactions: Transaction[];
  cycles: BudgetCycle[];
  activeCycleId: string;
  onDeleteTransaction: (id: string) => void;
}

export function HistoryView({
  settings,
  transactions,
  cycles,
  activeCycleId,
  onDeleteTransaction,
}: HistoryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryKey | 'all'>('all');
  const [weekFilter, setWeekFilter] = useState<WeekNumber | 'all'>('all');
  const [cycleFilter, setCycleFilter] = useState<string>(activeCycleId);
  const [copySuccess, setCopySuccess] = useState(false);

  const eastern = settings.useEasternDigits;

  const filteredTransactions = useMemo(() => {
    const q = normalizeDigits(searchQuery.trim()).toLowerCase();
    return transactions.filter((tx) => {
      const txCycleId = tx.cycleId ?? DEFAULT_CYCLE_ID;
      if (cycleFilter !== 'all' && txCycleId !== cycleFilter) return false;
      if (activeCategory !== 'all' && tx.category !== activeCategory) return false;
      if (weekFilter !== 'all' && tx.week !== weekFilter) return false;
      if (!q) return true;
      const meta = CATEGORY_META[tx.category];
      const haystack = normalizeDigits(
        `${meta.label} ${tx.note} ${tx.amount} ${tx.currency}`
      ).toLowerCase();
      return haystack.includes(q);
    });
  }, [transactions, cycleFilter, activeCategory, weekFilter, searchQuery]);

  const groupedTransactions = useMemo(() => {
    const groups: { label: string; items: Transaction[] }[] = [];
    const indexMap = new Map<string, number>();

    for (const tx of filteredTransactions) {
      const label = getRelativeDayGroup(tx.createdAt);
      const existingIndex = indexMap.get(label);
      if (existingIndex === undefined) {
        indexMap.set(label, groups.length);
        groups.push({ label, items: [tx] });
      } else {
        groups[existingIndex].items.push(tx);
      }
    }
    return groups;
  }, [filteredTransactions]);

  const handleCopyAll = async () => {
    const report = buildHistoryReport(
      filteredTransactions,
      settings.activeWeek,
      eastern
    );
    await copyTextSafely(report);
    setCopySuccess(true);
    window.setTimeout(() => setCopySuccess(false), 1600);
  };

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col">
          <h1 className="text-[clamp(1.375rem,4.5vw,1.75rem)] font-bold text-app-text leading-tight">
            سجل العمليات
          </h1>
          <span className="text-[14px] font-semibold text-app-muted tabular-nums">
            الأسبوع {formatNumber(settings.activeWeek, eastern)} من {formatNumber(4, eastern)} ·{' '}
            {formatNumber(filteredTransactions.length, eastern)} عمليات
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopyAll}
          className="min-h-[44px] px-4 py-2 rounded-[14px] bg-navy-primary hover:bg-navy-primary-hover dark:bg-dark-primary text-white dark:text-dark-on-primary text-[13px] font-bold inline-flex items-center gap-1.5 transition-transform duration-100 active:scale-95 whitespace-nowrap"
        >
          {copySuccess ? (
            <>
              <Check className="w-4 h-4" strokeWidth={2.4} aria-hidden="true" />
              <span>تم النسخ</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              <span>نسخ الكل</span>
            </>
          )}
        </button>
      </header>

      {/* Search + Cycle & Week Filters Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-2.5 sm:gap-3">
        <label className="sm:col-span-2 md:col-span-6 w-full flex items-center gap-2.5 bg-app-surface border border-app-border focus-within:border-navy-primary dark:focus-within:border-dark-primary rounded-2xl px-3.5 sm:px-4 py-2.5 sm:py-3 transition-colors duration-150">
          <Search className="w-5 h-5 text-app-muted shrink-0" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث بالملاحظة أو المبلغ..."
            className="w-full bg-transparent border-0 p-0 text-[14px] font-semibold text-app-text placeholder:text-app-muted focus:outline-none focus:ring-0"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="مسح البحث"
              className="text-app-muted hover:text-app-text"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </label>

        <div className="md:col-span-3">
          <label htmlFor="cycle-filter" className="sr-only">
            تصفية حسب دورة الميزانية
          </label>
          <select
            id="cycle-filter"
            value={cycleFilter}
            onChange={(e) => setCycleFilter(e.target.value)}
            className="w-full min-h-[48px] bg-app-surface border border-app-border focus:border-navy-primary dark:focus:border-dark-primary rounded-2xl px-4 py-2.5 text-[14px] font-bold text-app-text focus:outline-none focus:ring-0"
          >
            <option value="all">كل الميزانيات</option>
            {cycles
              .slice()
              .reverse()
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.id === activeCycleId ? '(الحالية)' : '(محفوظة)'}
                </option>
              ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="week-filter" className="sr-only">
            تصفية حسب الأسبوع
          </label>
          <select
            id="week-filter"
            value={weekFilter}
            onChange={(e) =>
              setWeekFilter(
                e.target.value === 'all' ? 'all' : (Number(e.target.value) as WeekNumber)
              )
            }
            className="w-full min-h-[48px] bg-app-surface border border-app-border focus:border-navy-primary dark:focus:border-dark-primary rounded-2xl px-4 py-2.5 text-[14px] font-bold text-app-text focus:outline-none focus:ring-0"
          >
            <option value="all">جميع الأسابيع</option>
            <option value="1">الأسبوع 1</option>
            <option value="2">الأسبوع 2</option>
            <option value="3">الأسبوع 3</option>
            <option value="4">الأسبوع 4</option>
          </select>
        </div>
      </div>

      {/* Category Filter Buttons */}
      <section aria-label="تصفية حسب الصنف" className="flex flex-wrap gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={() => setActiveCategory('all')}
          aria-pressed={activeCategory === 'all'}
          className={`min-h-[38px] sm:min-h-[40px] px-3 sm:px-4 py-1.5 rounded-full text-[12px] sm:text-[13px] font-bold border transition-colors duration-150 whitespace-nowrap ${
            activeCategory === 'all'
              ? 'bg-navy-primary text-white border-navy-primary dark:bg-dark-primary dark:text-dark-on-primary dark:border-dark-primary'
              : 'bg-app-surface text-app-text border-app-border hover:bg-app-surface-subtle'
          }`}
        >
          الكل
        </button>

        {CATEGORY_ORDER.map((catKey) => {
          const meta = CATEGORY_META[catKey];
          const isActive = activeCategory === catKey;
          return (
            <button
              key={catKey}
              type="button"
              onClick={() => setActiveCategory(catKey)}
              aria-pressed={isActive}
              className={`min-h-[38px] sm:min-h-[40px] px-3 sm:px-4 py-1.5 rounded-full text-[12px] sm:text-[13px] font-bold border transition-all duration-150 whitespace-nowrap ${
                meta.bgClass
              } ${meta.textClass} ${
                isActive
                  ? 'border-navy-primary ring-2 ring-navy-primary/25 dark:border-dark-primary dark:ring-dark-primary/30'
                  : meta.borderClass
              }`}
            >
              {meta.label}
            </button>
          );
        })}
      </section>

      {/* Grouped Transactions List */}
      <section aria-label="قائمة العمليات" className="flex flex-col gap-5">
        {groupedTransactions.length === 0 ? (
          <div className="bg-app-surface border border-app-border rounded-2xl p-6 sm:p-10 text-center flex flex-col items-center gap-2">
            <p className="text-[17px] font-bold text-app-text">لا توجد عمليات مطابقة</p>
            <p className="text-[14px] font-semibold text-app-muted">
              جرّب تغيير كلمة البحث أو اختيار تصنيف آخر.
            </p>
          </div>
        ) : (
          groupedTransactions.map((group) => (
            <div key={group.label} className="flex flex-col gap-2.5">
              <h2 className="text-[13px] font-bold text-app-muted px-1">{group.label}</h2>
              <ul className="flex flex-col gap-2.5">
                {group.items.map((tx) => (
                  <TransactionRow
                    key={tx.id}
                    transaction={tx}
                    useEasternDigits={eastern}
                    onDelete={onDeleteTransaction}
                    showWeek={weekFilter === 'all'}
                  />
                ))}
              </ul>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
