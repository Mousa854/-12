import { useEffect } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { CATEGORY_META, Transaction } from '../types';
import { formatMoney } from '../utils/format';

interface UndoToastProps {
  transaction: Transaction | null;
  useEasternDigits: boolean;
  onUndo: () => void;
  onDismiss: () => void;
}

export function UndoToast({
  transaction,
  useEasternDigits,
  onUndo,
  onDismiss,
}: UndoToastProps) {
  useEffect(() => {
    if (!transaction) return;
    const timer = window.setTimeout(() => {
      onDismiss();
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [transaction, onDismiss]);

  if (!transaction) return null;

  const meta = CATEGORY_META[transaction.category];

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-24 lg:bottom-6 inset-x-4 lg:inset-x-auto lg:left-6 z-40 max-w-md mx-auto lg:mx-0 bg-navy-primary text-white dark:bg-slate-800 border border-white/10 rounded-xl px-4 py-3 shadow-lg flex items-center justify-between gap-3"
    >
      <div className="min-w-0 text-[13px] font-semibold">
        <span>تم حذف: </span>
        <span className="font-bold">{meta.shortLabel}</span>
        <span className="opacity-80 tabular-nums">
          {' '}
          ({formatMoney(transaction.amount, transaction.currency, useEasternDigits)})
        </span>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onUndo}
          className="min-h-[36px] px-3 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[13px] font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>تراجع</span>
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="إغلاق الإشعار"
          className="min-w-[36px] min-h-[36px] rounded-lg inline-flex items-center justify-center text-white/75 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
