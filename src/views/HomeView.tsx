import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  NotebookPen,
  Wallet,
} from 'lucide-react';
import { CategoryIcon } from '../components/CategoryIcon';
import { TransactionRow } from '../components/TransactionRow';
import {
  AppRoute,
  BudgetSettings,
  CATEGORY_META,
  CATEGORY_ORDER,
  CategoryKey,
  Currency,
  Transaction,
  WeekSummary,
} from '../types';
import {
  buildFridayReport,
  buildHomeReport,
  copyTextSafely,
  formatMoney,
  formatNumber,
  parseDecimalInput,
  parseNumericInput,
  sanitizeDecimalInput,
} from '../utils/format';
import { AddTransactionInput } from '../store/useExpenseStore';

type AmountMultiplier = 1 | 1_000 | 1_000_000;

interface HomeViewProps {
  settings: BudgetSettings;
  activeWeekSummary: WeekSummary;
  leakTodaySYP: number;
  recentTransactions: Transaction[];
  onAddTransaction: (input: AddTransactionInput) => void;
  onDeleteTransaction: (id: string) => void;
  onNavigate: (route: AppRoute) => void;
}

export function HomeView({
  settings,
  activeWeekSummary,
  leakTodaySYP,
  recentTransactions,
  onAddTransaction,
  onDeleteTransaction,
  onNavigate,
}: HomeViewProps) {
  const [rawAmount, setRawAmount] = useState<string>('');
  const [multiplier, setMultiplier] = useState<AmountMultiplier>(1);
  const [currency, setCurrency] = useState<Currency>('SYP');
  const [note, setNote] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>('necessary');
  const [activeTab, setActiveTab] = useState<'log' | 'friday'>('log');
  const [amountError, setAmountError] = useState<string>('');
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [copySuccess, setCopySuccess] = useState<boolean>(false);

  const eastern = settings.useEasternDigits;
  const leakCap = settings.dailyLeakCapSYP;
  const leakPct = leakCap > 0 ? Math.min(100, Math.round((leakTodaySYP / leakCap) * 100)) : 0;

  const leakState =
    leakCap <= 0
      ? {
          label: 'بدون سقف',
          barClass: 'bg-navy-primary dark:bg-dark-primary',
          trackClass: 'bg-app-surface-subtle',
          textClass: 'text-app-muted',
        }
      : leakTodaySYP > leakCap
      ? {
          label: 'تجاوز السقف',
          barClass: 'bg-[#B91C1C] dark:bg-[#F87171]',
          trackClass: 'bg-cat-leak dark:bg-[#3B1618]',
          textClass: 'text-on-cat-leak dark:text-[#FECACA]',
        }
      : leakPct >= 75
      ? {
          label: 'اقتربت من السقف',
          barClass: 'bg-[#B45309] dark:bg-[#FBBF24]',
          trackClass: 'bg-cat-growth dark:bg-[#362609]',
          textClass: 'text-on-cat-growth dark:text-[#FDE68A]',
        }
      : {
          label: 'ضمن السقف',
          barClass: 'bg-on-cat-company dark:bg-[#4ADE80]',
          trackClass: 'bg-cat-company dark:bg-[#132E1F]',
          textClass: 'text-on-cat-company dark:text-[#BBF7D0]',
        };

  const baseAmount =
    multiplier === 1 ? parseNumericInput(rawAmount) : parseDecimalInput(rawAmount);
  const effectiveAmount = Math.round(baseAmount * multiplier);

  const handleAmountChange = (value: string) => {
    setAmountError('');
    if (multiplier === 1) {
      const num = parseNumericInput(value);
      setRawAmount(num > 0 ? formatNumber(num, eastern) : '');
    } else {
      setRawAmount(sanitizeDecimalInput(value, eastern));
    }
  };

  const handleToggleMultiplier = (target: 1_000 | 1_000_000) => {
    setAmountError('');
    setMultiplier((prev) => {
      const next: AmountMultiplier = prev === target ? 1 : target;
      if (next === 1) {
        const num = Math.round(parseDecimalInput(rawAmount));
        setRawAmount(num > 0 ? formatNumber(num, eastern) : '');
      }
      return next;
    });
  };

  const handleCurrencyToggle = () => {
    setCurrency((prev) => (prev === 'SYP' ? 'USD' : 'SYP'));
  };

  const handleSave = () => {
    if (effectiveAmount <= 0) {
      setAmountError('يرجى إدخال مبلغ أكبر من صفر.');
      return;
    }
    onAddTransaction({
      amount: effectiveAmount,
      currency,
      category: selectedCategory,
      note,
    });
    setRawAmount('');
    setMultiplier(1);
    setNote('');
    setAmountError('');
    setSaveSuccess(true);
    window.setTimeout(() => setSaveSuccess(false), 1400);
  };

  const handleCopyReport = async () => {
    const report =
      activeTab === 'friday'
        ? buildFridayReport(activeWeekSummary, leakCap, eastern)
        : buildHomeReport({
            week: activeWeekSummary.week,
            remainingSYP: activeWeekSummary.remainingSYP,
            companyUSD: activeWeekSummary.companyUSD,
            leakTodaySYP,
            leakCapSYP: leakCap,
            useEasternDigits: eastern,
          });
    await copyTextSafely(report);
    setCopySuccess(true);
    window.setTimeout(() => setCopySuccess(false), 1600);
  };

  const displayCurrencyUnit = eastern && currency === 'SYP' ? 'ل.س' : currency;

  return (
    <div className="flex flex-col gap-5 lg:gap-6">
      {/* Top Row: Luxurious Navy Budget Card + Daily Leak Cap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch">
        <article className="lg:col-span-7 bg-navy-primary text-white dark:bg-[#16233E] rounded-[20px] p-4 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-navy-container text-navy-on-container dark:bg-white/15 dark:text-white text-[12px] sm:text-[13px] font-bold tabular-nums">
              الأسبوع {formatNumber(activeWeekSummary.week, eastern)} من {formatNumber(4, eastern)}
            </span>
            <Wallet className="w-6 h-6 text-cat-necessary shrink-0" strokeWidth={2} aria-hidden="true" />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] sm:text-[14px] font-semibold text-cat-necessary/90">
              المتبقي للأسبوع:
            </span>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h1 className="text-[clamp(1.625rem,6vw,2.375rem)] font-extrabold leading-tight tracking-tight tabular-nums">
                {formatMoney(activeWeekSummary.remainingSYP, 'SYP', eastern)}
              </h1>
              {settings.trackCompanyUSD && (
                <span className="text-[13px] sm:text-[14px] font-semibold text-cat-necessary tabular-nums">
                  مصاريف الشركة: {formatMoney(activeWeekSummary.companyUSD, 'USD', eastern)}
                </span>
              )}
            </div>
          </div>
        </article>

        {/* Daily Leak Cap Progress Card */}
        <section
          aria-label="سقف التسرب اليومي"
          className="lg:col-span-5 bg-app-surface border border-app-border rounded-[20px] p-5 flex flex-col justify-between gap-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-[15px] font-bold text-app-text">
                سقف التسرب اليومي
              </span>
              <span className="text-[13px] font-semibold text-app-muted tabular-nums">
                الحد اليومي: {formatMoney(leakCap, 'SYP', eastern)}
              </span>
            </div>
            <span className={`text-[13px] font-bold whitespace-nowrap ${leakState.textClass}`}>
              {leakState.label}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-2 tabular-nums">
              <span className="text-[22px] font-extrabold text-app-text">
                {formatNumber(leakTodaySYP, eastern)}
              </span>
              <span className="text-[14px] font-bold text-app-muted">
                / {formatMoney(leakCap, 'SYP', eastern)}
              </span>
            </div>
            <div
              className={`w-full h-3 rounded-full overflow-hidden ${leakState.trackClass}`}
              role="progressbar"
              aria-valuenow={leakPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="نسبة استخدام سقف التسرب اليومي"
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${leakState.barClass}`}
                style={{ width: `${leakPct}%` }}
              />
            </div>
          </div>
        </section>
      </div>

      {/* Main Workspace Split on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Right Column (RTL primary): Amount Entry + Category Tiles + Save CTA */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          {/* Amount + Currency Toggle + Note Card */}
          <section
            aria-label="إدخال المبلغ والملاحظة"
            className="bg-app-surface border-2 border-app-border focus-within:border-navy-primary dark:focus-within:border-dark-primary rounded-[20px] p-4 sm:p-5 flex flex-col gap-3 transition-colors duration-150"
          >
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="amount-input"
                className="text-[13px] font-bold text-app-muted"
              >
                كم صرفت؟ ({displayCurrencyUnit})
              </label>

              <button
                type="button"
                onClick={handleCurrencyToggle}
                aria-label="تبديل العملة بين SYP و USD"
                className="shrink-0 min-h-[36px] px-3.5 py-1.5 rounded-[12px] bg-navy-container text-navy-on-container dark:bg-dark-primary-container dark:text-dark-on-primary-container border border-app-border text-[12px] font-bold tabular-nums transition-transform duration-100 active:scale-95 whitespace-nowrap"
              >
                {currency === 'SYP' ? 'SYP / USD' : 'USD / SYP'}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
              <input
                id="amount-input"
                type="text"
                inputMode={multiplier === 1 ? 'numeric' : 'decimal'}
                value={rawAmount}
                onChange={(e) => handleAmountChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSave();
                }}
                placeholder={eastern ? '٠' : '0'}
                className="flex-1 min-w-[130px] bg-transparent border-0 p-0 text-[clamp(1.625rem,6vw,2.25rem)] font-extrabold text-app-text placeholder:text-app-muted/40 focus:outline-none focus:ring-0 tabular-nums leading-tight"
              />

              {/* Optional Multiplier Buttons: ألف / مليون */}
              <div
                className="flex items-center gap-1.5 shrink-0"
                role="group"
                aria-label="مضاعف المبلغ الاختياري"
              >
                <button
                  type="button"
                  onClick={() => handleToggleMultiplier(1_000)}
                  aria-pressed={multiplier === 1_000}
                  className={`min-h-[40px] sm:min-h-[44px] px-3 sm:px-3.5 py-2 rounded-xl text-[13px] sm:text-[14px] font-bold border transition-colors duration-150 whitespace-nowrap shrink-0 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-primary dark:focus-visible:ring-dark-primary ${
                    multiplier === 1_000
                      ? 'bg-navy-primary text-white border-navy-primary dark:bg-dark-primary dark:text-dark-on-primary dark:border-dark-primary'
                      : 'bg-app-surface-subtle text-app-text border-app-border hover:border-navy-primary/40 dark:hover:border-dark-primary/40'
                  }`}
                >
                  ألف
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleMultiplier(1_000_000)}
                  aria-pressed={multiplier === 1_000_000}
                  className={`min-h-[40px] sm:min-h-[44px] px-3 sm:px-3.5 py-2 rounded-xl text-[13px] sm:text-[14px] font-bold border transition-colors duration-150 whitespace-nowrap shrink-0 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-primary dark:focus-visible:ring-dark-primary ${
                    multiplier === 1_000_000
                      ? 'bg-navy-primary text-white border-navy-primary dark:bg-dark-primary dark:text-dark-on-primary dark:border-dark-primary'
                      : 'bg-app-surface-subtle text-app-text border-app-border hover:border-navy-primary/40 dark:hover:border-dark-primary/40'
                  }`}
                >
                  مليون
                </button>
              </div>
            </div>

            {multiplier !== 1 && (
              <div className="flex items-center justify-between gap-2 text-[13px] font-bold text-navy-primary dark:text-dark-primary bg-navy-container/70 dark:bg-dark-primary-container/70 rounded-xl px-3 py-2 tabular-nums">
                <span>
                  {effectiveAmount > 0
                    ? `المبلغ الفعلي: ${formatMoney(effectiveAmount, currency, eastern)}`
                    : `اكتب الرقم وسيُضرب بـ ${multiplier === 1_000 ? 'ألف' : 'مليون'}`}
                </span>
                <button
                  type="button"
                  onClick={() => setMultiplier(1)}
                  className="text-[12px] font-bold underline underline-offset-2 opacity-80 hover:opacity-100 whitespace-nowrap"
                >
                  إلغاء
                </button>
              </div>
            )}

            {amountError && (
              <p role="alert" className="text-[13px] font-bold text-on-cat-leak dark:text-[#FECACA]">
                {amountError}
              </p>
            )}

            <div className="border-t border-app-border pt-3 flex items-center gap-2.5">
              <NotebookPen className="w-5 h-5 text-app-muted shrink-0" aria-hidden="true" />
              <label htmlFor="note-input" className="sr-only">
                ملاحظة للمبالغ الكبيرة
              </label>
              <input
                id="note-input"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSave();
                }}
                placeholder="ملاحظة للمبالغ الكبيرة (اختياري)..."
                className="w-full bg-transparent border-0 p-0 text-[14px] font-semibold text-app-text placeholder:text-app-muted focus:outline-none focus:ring-0"
              />
            </div>
          </section>

          {/* Four Large Colored Category Square Buttons */}
          <section aria-label="أصناف المصروفات" className="grid grid-cols-2 gap-3 items-stretch">
            {CATEGORY_ORDER.map((catKey, index) => {
              const meta = CATEGORY_META[catKey];
              const isSelected = selectedCategory === catKey;
              const isLastOdd =
                CATEGORY_ORDER.length % 2 === 1 && index === CATEGORY_ORDER.length - 1;
              return (
                <button
                  key={catKey}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(catKey);
                    if (catKey === 'company' && settings.trackCompanyUSD && rawAmount === '') {
                      // Keep user's current currency choice unless they toggle
                    }
                  }}
                  aria-pressed={isSelected}
                  className={`${isLastOdd ? 'col-span-2 min-h-[80px] sm:min-h-[88px] flex-row gap-3' : 'min-h-[100px] sm:min-h-[112px] flex-col gap-1.5 sm:gap-2'} h-full p-3 sm:p-4 rounded-2xl border-2 flex items-center justify-center transition-transform duration-100 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-primary dark:focus-visible:ring-dark-primary ${
                    meta.bgClass
                  } ${meta.textClass} ${
                    isSelected
                      ? 'border-navy-primary ring-2 ring-navy-primary/25 dark:border-dark-primary dark:ring-dark-primary/30'
                      : meta.borderClass
                  }`}
                >
                  <CategoryIcon category={catKey} className="w-6 h-6 sm:w-7 sm:h-7 shrink-0" strokeWidth={2.2} />
                  <span className="text-[15px] sm:text-[17px] font-bold text-center leading-tight">
                    {meta.label}
                  </span>
                  {catKey === 'leak' && (
                    <span className="text-[12px] sm:text-[13px] font-semibold opacity-90 tabular-nums">
                      سقف {formatNumber(leakCap, eastern)}
                    </span>
                  )}
                </button>
              );
            })}
          </section>

          {/* Primary Navy Save CTA */}
          <button
            type="button"
            onClick={handleSave}
            className="w-full min-h-[54px] px-5 py-3 rounded-[14px] bg-navy-primary hover:bg-navy-primary-hover dark:bg-dark-primary dark:hover:opacity-95 text-white dark:text-dark-on-primary text-[18px] font-bold inline-flex items-center justify-center gap-2 transition-transform duration-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-primary focus-visible:ring-offset-2"
          >
            {saveSuccess ? (
              <>
                <Check className="w-5 h-5" strokeWidth={2.5} aria-hidden="true" />
                <span>تم التسجيل بنجاح</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
                <span>تسجيل الآن — {CATEGORY_META[selectedCategory].shortLabel}</span>
              </>
            )}
          </button>
        </div>

        {/* Left Column (RTL secondary): Tabs Panel (سجل العمليات & تقييم الجمعة) */}
        <section aria-label="السجل والتقييم" className="lg:col-span-6 flex flex-col gap-4">
          <div
            role="tablist"
            aria-label="عرض السجل أو التقييم"
            className="grid grid-cols-2 gap-1.5 bg-app-surface-subtle p-1.5 rounded-2xl border border-app-border"
          >
            <button
              role="tab"
              id="tab-log"
              type="button"
              aria-selected={activeTab === 'log'}
              aria-controls="panel-log"
              onClick={() => setActiveTab('log')}
              className={`min-h-[44px] py-2 px-3 rounded-xl text-[15px] font-bold transition-colors duration-150 whitespace-nowrap ${
                activeTab === 'log'
                  ? 'bg-navy-primary text-white dark:bg-dark-primary dark:text-dark-on-primary'
                  : 'bg-transparent text-app-muted hover:text-app-text'
              }`}
            >
              سجل العمليات
            </button>
            <button
              role="tab"
              id="tab-friday"
              type="button"
              aria-selected={activeTab === 'friday'}
              aria-controls="panel-friday"
              onClick={() => setActiveTab('friday')}
              className={`min-h-[44px] py-2 px-3 rounded-xl text-[15px] font-bold transition-colors duration-150 whitespace-nowrap ${
                activeTab === 'friday'
                  ? 'bg-navy-primary text-white dark:bg-dark-primary dark:text-dark-on-primary'
                  : 'bg-transparent text-app-muted hover:text-app-text'
              }`}
            >
              تقييم الجمعة
            </button>
          </div>

          {activeTab === 'log' ? (
            <div id="panel-log" role="tabpanel" aria-labelledby="tab-log" className="flex flex-col gap-3">
              {recentTransactions.length === 0 ? (
                <div className="bg-app-surface border border-app-border rounded-2xl p-8 text-center flex flex-col items-center gap-2">
                  <p className="text-[16px] font-bold text-app-text">لا توجد عمليات مسجلة بعد</p>
                  <p className="text-[14px] font-semibold text-app-muted">
                    أدخل المبلغ واختر التصنيف لتسجيل أول مصروف اليوم.
                  </p>
                </div>
              ) : (
                <ul className="flex flex-col gap-2.5">
                  {recentTransactions.map((tx) => (
                    <TransactionRow
                      key={tx.id}
                      transaction={tx}
                      useEasternDigits={eastern}
                      onDelete={onDeleteTransaction}
                    />
                  ))}
                </ul>
              )}

              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="self-start inline-flex items-center gap-1.5 text-[14px] font-bold text-navy-primary dark:text-dark-primary hover:underline px-1 py-1"
              >
                <span>عرض السجل الكامل</span>
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div
              id="panel-friday"
              role="tabpanel"
              aria-labelledby="tab-friday"
              className="bg-app-surface border border-app-border rounded-2xl p-5 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[18px] font-bold text-app-text">
                  ملخص الأسبوع {formatNumber(activeWeekSummary.week, eastern)}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-[13px] font-bold whitespace-nowrap ${activeWeekSummary.evaluation.toneClass}`}
                >
                  {activeWeekSummary.evaluation.label}
                </span>
              </div>

              <p className="text-[14px] font-semibold text-app-muted">
                {activeWeekSummary.evaluation.reason}
              </p>

              <div className="grid grid-cols-2 gap-2.5">
                {CATEGORY_ORDER.map((catKey, index) => {
                  const meta = CATEGORY_META[catKey];
                  const isCompanyUSD = catKey === 'company' && activeWeekSummary.breakdownUSD.company > 0;
                  const displayVal = isCompanyUSD
                    ? formatMoney(activeWeekSummary.breakdownUSD.company, 'USD', eastern)
                    : formatMoney(activeWeekSummary.breakdownSYP[catKey], 'SYP', eastern);
                  const isLastOdd =
                    CATEGORY_ORDER.length % 2 === 1 && index === CATEGORY_ORDER.length - 1;
                  return (
                    <div
                      key={catKey}
                      className={`${isLastOdd ? 'col-span-2 flex-row items-center justify-between' : 'flex-col gap-1'} rounded-xl border p-3.5 flex ${meta.bgClass} ${meta.borderClass} ${meta.textClass}`}
                    >
                      <span className="text-[13px] font-bold">{meta.label}</span>
                      <span className="text-[17px] font-extrabold tabular-nums">{displayVal}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Copy Report Button */}
          <button
            type="button"
            onClick={handleCopyReport}
            className="w-full min-h-[52px] px-5 py-3 rounded-[14px] bg-app-surface hover:bg-app-surface-subtle text-navy-primary dark:text-dark-primary border-2 border-navy-primary/20 dark:border-dark-primary/30 text-[16px] font-bold inline-flex items-center justify-center gap-2 transition-transform duration-100 active:scale-[0.98]"
          >
            {copySuccess ? (
              <>
                <Check className="w-5 h-5" strokeWidth={2.4} aria-hidden="true" />
                <span>تم نسخ التقرير</span>
              </>
            ) : (
              <>
                <Copy className="w-5 h-5" strokeWidth={2.1} aria-hidden="true" />
                <span>{activeTab === 'friday' ? 'نسخ تقرير الجمعة' : 'نسخ التقرير'}</span>
              </>
            )}
          </button>
        </section>
      </div>
    </div>
  );
}
