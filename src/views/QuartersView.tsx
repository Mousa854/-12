import { useState } from 'react';
import { CalendarRange, Check, Copy } from 'lucide-react';
import {
  BudgetSettings,
  CATEGORY_META,
  CATEGORY_ORDER,
  WeekNumber,
  WeekSummary,
} from '../types';
import {
  buildFridayReport,
  copyTextSafely,
  formatMoney,
  formatNumber,
} from '../utils/format';

interface QuartersViewProps {
  settings: BudgetSettings;
  weeklyShareSYP: number;
  weekSummaries: WeekSummary[];
  onSetActiveWeek: (week: WeekNumber) => void;
}

export function QuartersView({
  settings,
  weeklyShareSYP,
  weekSummaries,
  onSetActiveWeek,
}: QuartersViewProps) {
  const [selectedWeek, setSelectedWeek] = useState<WeekNumber>(settings.activeWeek);
  const [copySuccess, setCopySuccess] = useState(false);

  const eastern = settings.useEasternDigits;
  const inspected =
    weekSummaries.find((w) => w.week === selectedWeek) ?? weekSummaries[0];

  const handleCopyFriday = async () => {
    const report = buildFridayReport(inspected, settings.dailyLeakCapSYP, eastern);
    await copyTextSafely(report);
    setCopySuccess(true);
    window.setTimeout(() => setCopySuccess(false), 1600);
  };

  const totalSpentSYP = weekSummaries.reduce((acc, w) => acc + w.spentSYP, 0);
  const totalCompanyUSD = weekSummaries.reduce((acc, w) => acc + w.companyUSD, 0);
  const monthProgressPct =
    settings.monthlyBudgetSYP > 0
      ? Math.min(100, Math.round((totalSpentSYP / settings.monthlyBudgetSYP) * 100))
      : 0;

  return (
    <div className="flex flex-col gap-5 lg:gap-6">
      {/* Top Navy Summary Card */}
      <article className="w-full bg-navy-primary text-white dark:bg-[#16233E] rounded-[20px] p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-navy-container text-navy-on-container dark:bg-white/15 dark:text-white text-[13px] font-bold">
            تقسيم الشهر إلى 4 أرباع
          </span>
          <CalendarRange className="w-6 h-6 text-cat-necessary shrink-0" strokeWidth={2} aria-hidden="true" />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-[14px] font-semibold text-cat-necessary/90">
              الميزانية الشهرية الإجمالية:
            </span>
            <h1 className="text-[32px] sm:text-[38px] font-extrabold leading-tight tabular-nums">
              {formatMoney(settings.monthlyBudgetSYP, 'SYP', eastern)}
            </h1>
            <span className="text-[14px] font-semibold text-cat-necessary tabular-nums">
              حصة كل أسبوع: {formatMoney(weeklyShareSYP, 'SYP', eastern)}
            </span>
          </div>

          <div className="flex flex-col gap-1 sm:text-left tabular-nums">
            <span className="text-[13px] font-semibold text-white/75">
              المصروف هذا الشهر ({formatNumber(monthProgressPct, eastern)}%)
            </span>
            <span className="text-[20px] font-extrabold">
              {formatMoney(totalSpentSYP, 'SYP', eastern)}
            </span>
            {settings.trackCompanyUSD && totalCompanyUSD > 0 && (
              <span className="text-[13px] font-semibold text-cat-necessary">
                الشركة: {formatMoney(totalCompanyUSD, 'USD', eastern)}
              </span>
            )}
          </div>
        </div>
      </article>

      {/* Main Responsive Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* 4 Weekly Quarters Grid */}
        <section aria-label="الأرباع الأسبوعية الأربعة" className="lg:col-span-6 flex flex-col gap-3">
          <h2 className="text-[18px] font-bold text-app-text">الأرباع الأسبوعية</h2>
          <div className="grid grid-cols-2 gap-3 items-stretch">
            {weekSummaries.map((w) => {
              const isSelected = w.week === selectedWeek;
              const isActive = w.week === settings.activeWeek;
              const usedPct =
                w.allocatedSYP > 0 ? Math.min(100, Math.round((w.spentSYP / w.allocatedSYP) * 100)) : 0;

              const statusBadge =
                w.status === 'active'
                  ? {
                      label: 'نشط',
                      cls: 'bg-cat-company text-on-cat-company dark:bg-[#132E1F] dark:text-[#BBF7D0]',
                    }
                  : w.status === 'completed'
                  ? {
                      label: 'منتهٍ',
                      cls: 'bg-cat-necessary text-on-cat-necessary dark:bg-[#13293D] dark:text-[#BAE0F5]',
                    }
                  : {
                      label: 'قادم',
                      cls: 'bg-app-surface-subtle text-app-muted',
                    };

              return (
                <button
                  key={w.week}
                  type="button"
                  onClick={() => setSelectedWeek(w.week)}
                  aria-pressed={isSelected}
                  className={`text-right bg-app-surface rounded-2xl p-4 flex flex-col justify-between gap-3 transition-transform duration-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-primary dark:focus-visible:ring-dark-primary ${
                    isSelected
                      ? 'border-2 border-navy-primary dark:border-dark-primary'
                      : isActive
                      ? 'border-2 border-navy-primary/50 dark:border-dark-primary/50'
                      : 'border border-app-border hover:border-navy-primary/30'
                  }`}
                >
                  <div className="w-full flex items-center justify-between gap-2">
                    <span className="text-[17px] font-bold text-app-text">
                      الأسبوع {formatNumber(w.week, eastern)}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[12px] font-bold whitespace-nowrap ${statusBadge.cls}`}
                    >
                      {statusBadge.label}
                    </span>
                  </div>

                  <div className="w-full flex flex-col gap-1">
                    <span className="text-[13px] font-bold text-app-muted">
                      {w.status === 'upcoming' && w.spentSYP === 0 ? 'المخصص' : 'المتبقي'}
                    </span>
                    <span className="text-[22px] font-extrabold text-navy-primary dark:text-dark-primary tabular-nums leading-tight">
                      {formatNumber(w.remainingSYP, eastern)}
                    </span>
                    <span className="text-[12px] font-semibold text-app-muted tabular-nums">
                      المصروف: {formatMoney(w.spentSYP, 'SYP', eastern)}
                    </span>
                  </div>

                  <div className="w-full h-1.5 bg-app-surface-subtle rounded-full overflow-hidden">
                    <div
                      className="h-full bg-navy-primary dark:bg-dark-primary rounded-full transition-all duration-300"
                      style={{ width: `${usedPct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Category Breakdown + Friday Evaluation */}
        <section
          aria-label="توزيع الأصناف وتقييم الجمعة"
          className="lg:col-span-6 bg-app-surface border border-app-border rounded-[20px] p-5 flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[18px] font-bold text-app-text">
              تقييم الجمعة — الأسبوع {formatNumber(inspected.week, eastern)}
            </h2>
            <span
              className={`px-3 py-1 rounded-full text-[13px] font-bold whitespace-nowrap ${inspected.evaluation.toneClass}`}
            >
              {inspected.evaluation.label}
            </span>
          </div>

          <p className="text-[14px] font-semibold text-app-muted">
            {inspected.evaluation.reason}
          </p>

          {inspected.week !== settings.activeWeek && (
            <button
              type="button"
              onClick={() => onSetActiveWeek(inspected.week)}
              className="self-start px-4 py-2 rounded-xl bg-navy-container text-navy-on-container dark:bg-dark-primary-container dark:text-dark-on-primary-container text-[13px] font-bold hover:opacity-90 transition-opacity"
            >
              اعتماد الأسبوع {formatNumber(inspected.week, eastern)} كأسبوع نشط
            </button>
          )}

          <div className="grid grid-cols-2 gap-3">
            {CATEGORY_ORDER.map((catKey) => {
              const meta = CATEGORY_META[catKey];
              const isCompany = catKey === 'company';
              const sypVal = inspected.breakdownSYP[catKey];
              const usdVal = inspected.breakdownUSD[catKey];
              const pct =
                inspected.spentSYP > 0 && !isCompany
                  ? Math.round((sypVal / inspected.spentSYP) * 100)
                  : inspected.spentSYP > 0 && sypVal > 0
                  ? Math.round((sypVal / inspected.spentSYP) * 100)
                  : 0;

              return (
                <div
                  key={catKey}
                  className={`border rounded-xl p-3.5 flex flex-col justify-between gap-2 ${meta.bgClass} ${meta.borderClass} ${meta.textClass}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-bold">{meta.label}</span>
                    {!isCompany && inspected.spentSYP > 0 && (
                      <span className="text-[12px] font-bold opacity-80 tabular-nums">
                        {formatNumber(pct, eastern)}%
                      </span>
                    )}
                  </div>
                  <span className="text-[17px] font-extrabold tabular-nums">
                    {isCompany
                      ? formatMoney(usdVal, 'USD', eastern)
                      : formatMoney(sypVal, 'SYP', eastern)}
                  </span>
                  {isCompany && sypVal > 0 && (
                    <span className="text-[12px] font-semibold opacity-85 tabular-nums">
                      + {formatMoney(sypVal, 'SYP', eastern)}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleCopyFriday}
            className="w-full min-h-[52px] px-5 py-3 rounded-[14px] bg-navy-primary hover:bg-navy-primary-hover dark:bg-dark-primary text-white dark:text-dark-on-primary text-[16px] font-bold inline-flex items-center justify-center gap-2 transition-transform duration-100 active:scale-[0.98]"
          >
            {copySuccess ? (
              <>
                <Check className="w-5 h-5" strokeWidth={2.4} aria-hidden="true" />
                <span>تم نسخ التقرير</span>
              </>
            ) : (
              <>
                <Copy className="w-5 h-5" strokeWidth={2.1} aria-hidden="true" />
                <span>نسخ تقرير الجمعة</span>
              </>
            )}
          </button>
        </section>
      </div>
    </div>
  );
}
