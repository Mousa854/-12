import { useEffect, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { BudgetCycle } from '../types';
import { formatMoney, formatNumber, parseNumericInput } from '../utils/format';
import { StartNewCycleInput } from '../store/useExpenseStore';

interface NewBudgetModalProps {
  open: boolean;
  onClose: () => void;
  activeCycle: BudgetCycle;
  nextCycleIndex: number;
  currentMonthlyBudgetSYP: number;
  currentSpentSYP: number;
  currentTransactionCount: number;
  useEasternDigits: boolean;
  onConfirm: (input: StartNewCycleInput) => void;
}

export function NewBudgetModal({
  open,
  onClose,
  activeCycle,
  nextCycleIndex,
  currentMonthlyBudgetSYP,
  currentSpentSYP,
  currentTransactionCount,
  useEasternDigits,
  onConfirm,
}: NewBudgetModalProps) {
  const [previousCycleName, setPreviousCycleName] = useState(activeCycle.name);
  const [newCycleName, setNewCycleName] = useState(`الميزانية ${nextCycleIndex}`);
  const [budgetInput, setBudgetInput] = useState(() =>
    formatNumber(currentMonthlyBudgetSYP, false)
  );

  useEffect(() => {
    if (open) {
      setPreviousCycleName(activeCycle.name);
      setNewCycleName(`الميزانية ${nextCycleIndex}`);
      setBudgetInput(formatNumber(currentMonthlyBudgetSYP, false));
    }
  }, [open, activeCycle.name, nextCycleIndex, currentMonthlyBudgetSYP]);

  if (!open) return null;

  const parsedBudget = parseNumericInput(budgetInput);
  const effectiveBudget = parsedBudget > 0 ? parsedBudget : currentMonthlyBudgetSYP;
  const weeklyShare = Math.round(effectiveBudget / 4);
  const remainingOld = Math.max(0, currentMonthlyBudgetSYP - currentSpentSYP);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm({
      previousCycleName,
      newCycleName,
      newMonthlyBudgetSYP: effectiveBudget,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-budget-modal-title"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-app-surface border border-app-border rounded-[24px] p-5 sm:p-6 flex flex-col gap-4 shadow-2xl max-h-[90dvh] overflow-y-auto"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-xl bg-navy-container text-navy-on-container dark:bg-dark-primary-container dark:text-dark-on-primary-container inline-flex items-center justify-center">
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
            </span>
            <h2 id="new-budget-modal-title" className="text-[18px] font-bold text-app-text">
              تجديد بداية الميزانية
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-w-[36px] min-h-[36px] rounded-lg inline-flex items-center justify-center text-app-muted hover:text-app-text hover:bg-app-surface-subtle"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Summary of previous cycle to be archived */}
        <div className="bg-app-surface-subtle border border-app-border rounded-2xl p-4 flex flex-col gap-1.5">
          <span className="text-[13px] font-bold text-app-text">
            سيتم حفظ الميزانية السابقة في السجل والأرشيف:
          </span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-semibold text-app-muted tabular-nums">
            <span>المصروف: {formatMoney(currentSpentSYP, 'SYP', useEasternDigits)}</span>
            <span aria-hidden="true">·</span>
            <span>المتبقي: {formatMoney(remainingOld, 'SYP', useEasternDigits)}</span>
            <span aria-hidden="true">·</span>
            <span>{formatNumber(currentTransactionCount, useEasternDigits)} عمليات</span>
          </div>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-bold text-app-muted">اسم الميزانية السابقة (للحفظ)</span>
          <input
            type="text"
            value={previousCycleName}
            onChange={(e) => setPreviousCycleName(e.target.value)}
            placeholder="مثال: ميزانية كانون الثاني"
            className="w-full bg-app-canvas border border-app-border focus:border-navy-primary dark:focus:border-dark-primary rounded-xl px-3.5 py-2.5 text-[14px] font-bold text-app-text focus:outline-none focus:ring-0"
          />
        </label>

        <div className="border-t border-app-border pt-3 flex flex-col gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] font-bold text-app-muted">اسم الميزانية الجديدة</span>
            <input
              type="text"
              value={newCycleName}
              onChange={(e) => setNewCycleName(e.target.value)}
              placeholder={`الميزانية ${nextCycleIndex}`}
              className="w-full bg-app-canvas border border-app-border focus:border-navy-primary dark:focus:border-dark-primary rounded-xl px-3.5 py-2.5 text-[14px] font-bold text-app-text focus:outline-none focus:ring-0"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] font-bold text-app-muted">
              قيمة الميزانية الشهرية الجديدة (SYP)
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={budgetInput}
              onChange={(e) => {
                const n = parseNumericInput(e.target.value);
                setBudgetInput(n > 0 ? formatNumber(n, false) : '');
              }}
              className="w-full bg-app-canvas border border-app-border focus:border-navy-primary dark:focus:border-dark-primary rounded-xl px-3.5 py-2.5 text-[20px] font-extrabold text-app-text focus:outline-none focus:ring-0 tabular-nums"
            />
          </label>

          <div className="bg-navy-container dark:bg-dark-primary-container rounded-xl px-3.5 py-2.5 flex items-center justify-between text-[13px] font-bold text-navy-on-container dark:text-dark-on-primary-container tabular-nums">
            <span>حصة كل أسبوع من الأرباع الـ 4:</span>
            <span>{formatMoney(weeklyShare, 'SYP', useEasternDigits)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="submit"
            className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-navy-primary hover:bg-navy-primary-hover dark:bg-dark-primary text-white dark:text-dark-on-primary text-[15px] font-bold transition-transform duration-100 active:scale-[0.98]"
          >
            حفظ السابقة وبدء 4 أرباع جديدة
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] px-4 py-2.5 rounded-xl bg-app-surface-subtle border border-app-border text-app-text text-[14px] font-bold"
          >
            إلغاء
          </button>
        </div>
      </form>
    </div>
  );
}
