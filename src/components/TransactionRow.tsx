import { Trash2 } from 'lucide-react';
import { CATEGORY_META, Transaction } from '../types';
import { formatMoney, formatShortTimestamp } from '../utils/format';
import { CategoryIcon } from './CategoryIcon';

interface TransactionRowProps {
  transaction: Transaction;
  useEasternDigits: boolean;
  onDelete?: (id: string) => void;
  showWeek?: boolean;
}

export function TransactionRow({
  transaction,
  useEasternDigits,
  onDelete,
  showWeek = false,
}: TransactionRowProps) {
  const meta = CATEGORY_META[transaction.category];
  const timestamp = formatShortTimestamp(transaction.createdAt, useEasternDigits);
  const subtitleParts = [
    transaction.note || meta.shortLabel,
    timestamp,
    showWeek ? `الأسبوع ${transaction.week}` : null,
  ].filter(Boolean);

  return (
    <li className="group flex items-center justify-between gap-2 sm:gap-3 bg-app-surface border border-app-border rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 transition-colors duration-150 hover:border-navy-primary/30 dark:hover:border-dark-primary/40">
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
        <span
          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg inline-flex items-center justify-center shrink-0 ${meta.iconBgClass}`}
          aria-hidden="true"
        >
          <CategoryIcon category={transaction.category} className="w-4 h-4 sm:w-5 sm:h-5" />
        </span>
        <div className="flex flex-col min-w-0 flex-1">
          <span className="text-[14px] sm:text-[15px] font-bold text-app-text truncate">
            {meta.label}
          </span>
          <span className="text-[12px] sm:text-[13px] font-semibold text-app-muted truncate tabular-nums">
            {subtitleParts.join(' · ')}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        <span className="text-[14px] sm:text-[17px] font-extrabold text-app-text tabular-nums whitespace-nowrap">
          {formatMoney(transaction.amount, transaction.currency, useEasternDigits)}
        </span>
        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(transaction.id)}
            aria-label={`حذف عملية ${meta.label}`}
            className="min-w-[38px] min-h-[38px] sm:min-w-[40px] sm:min-h-[40px] rounded-lg inline-flex items-center justify-center text-app-muted hover:text-on-cat-leak hover:bg-cat-leak dark:hover:bg-[#3B1618] dark:hover:text-[#FECACA] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-primary"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </li>
  );
}
