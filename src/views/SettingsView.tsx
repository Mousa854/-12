import { useEffect, useState } from 'react';
import { Check, CheckCircle2, Moon, RefreshCw, RotateCcw, Sun, Trash2 } from 'lucide-react';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { BudgetSettings } from '../types';
import { formatMoney, formatNumber, parseNumericInput } from '../utils/format';

interface SettingsViewProps {
  settings: BudgetSettings;
  transactionCount: number;
  onUpdateSettings: (partial: Partial<BudgetSettings>) => void;
  onOpenNewBudgetModal: () => void;
  onResetDemoData: () => void;
  onClearAllTransactions: () => void;
}

export function SettingsView({
  settings,
  transactionCount,
  onUpdateSettings,
  onOpenNewBudgetModal,
  onResetDemoData,
  onClearAllTransactions,
}: SettingsViewProps) {
  const [monthlyInput, setMonthlyInput] = useState(() =>
    formatNumber(settings.monthlyBudgetSYP, false)
  );
  const [leakCapInput, setLeakCapInput] = useState(() =>
    formatNumber(settings.dailyLeakCapSYP, false)
  );
  const [trackCompanyUSD, setTrackCompanyUSD] = useState(settings.trackCompanyUSD);
  const [fridayReminder, setFridayReminder] = useState(settings.fridayReminder);
  const [useEasternDigits, setUseEasternDigits] = useState(settings.useEasternDigits);
  const [darkMode, setDarkMode] = useState(settings.darkMode);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    setMonthlyInput(formatNumber(settings.monthlyBudgetSYP, false));
    setLeakCapInput(formatNumber(settings.dailyLeakCapSYP, false));
    setTrackCompanyUSD(settings.trackCompanyUSD);
    setFridayReminder(settings.fridayReminder);
    setUseEasternDigits(settings.useEasternDigits);
    setDarkMode(settings.darkMode);
  }, [settings]);

  const parsedMonthly = parseNumericInput(monthlyInput);
  const parsedLeakCap = parseNumericInput(leakCapInput);
  const weeklySharePreview = Math.round(parsedMonthly / 4);

  const handleSave = () => {
    onUpdateSettings({
      monthlyBudgetSYP: parsedMonthly > 0 ? parsedMonthly : settings.monthlyBudgetSYP,
      dailyLeakCapSYP: parsedLeakCap,
      trackCompanyUSD,
      fridayReminder,
      useEasternDigits,
      darkMode,
    });
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 1600);
  };

  return (
    <div className="flex flex-col gap-5 lg:gap-6 max-w-3xl">
      {/* Header */}
      <header className="flex flex-col gap-1">
        <h1 className="text-[24px] sm:text-[28px] font-bold text-app-text leading-tight">
          الإعدادات والميزانية
        </h1>
        <p className="text-[14px] font-semibold text-app-muted">
          ضبط الميزانية الشهرية وتقسيم الأرباع وسقف التسرب اليومي
        </p>
      </header>

      {/* Budget & Leak Cap Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
        {/* Monthly Budget & Auto Quarter Split */}
        <section
          aria-label="إعداد الميزانية الشهرية"
          className="bg-app-surface border border-app-border rounded-[20px] p-5 flex flex-col justify-between gap-4"
        >
          <label className="flex flex-col gap-2">
            <span className="text-[17px] font-bold text-app-text">
              الميزانية الشهرية (SYP)
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={monthlyInput}
              onChange={(e) => {
                const n = parseNumericInput(e.target.value);
                setMonthlyInput(n > 0 ? formatNumber(n, false) : '');
              }}
              className="w-full bg-app-canvas border border-app-border focus:border-navy-primary dark:focus:border-dark-primary rounded-2xl px-4 py-3 text-[24px] font-extrabold text-app-text focus:outline-none focus:ring-0 tabular-nums"
            />
          </label>

          <div className="bg-navy-container dark:bg-dark-primary-container rounded-2xl px-4 py-3 flex items-center justify-between gap-2">
            <span className="text-[14px] font-bold text-navy-on-container dark:text-dark-on-primary-container">
              حصة كل أسبوع (÷ 4):
            </span>
            <span className="text-[18px] font-extrabold text-navy-on-container dark:text-dark-on-primary-container tabular-nums">
              {formatMoney(weeklySharePreview, 'SYP', useEasternDigits)}
            </span>
          </div>
        </section>

        {/* Daily Leak Cap */}
        <section
          aria-label="سقف التسرب اليومي"
          className="bg-app-surface border border-app-border rounded-[20px] p-5 flex flex-col justify-between gap-4"
        >
          <label className="flex flex-col gap-2">
            <span className="text-[17px] font-bold text-app-text">
              سقف التسرب اليومي (SYP)
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={leakCapInput}
              onChange={(e) => {
                const n = parseNumericInput(e.target.value);
                setLeakCapInput(n > 0 ? formatNumber(n, false) : '');
              }}
              className="w-full bg-cat-leak border border-cat-leak-border dark:bg-[#3B1618] dark:border-[#6B262B] focus:border-navy-primary rounded-2xl px-4 py-3 text-[24px] font-extrabold text-on-cat-leak dark:text-[#FECACA] focus:outline-none focus:ring-0 tabular-nums"
            />
          </label>
          <p className="text-[13px] font-semibold text-app-muted leading-relaxed">
            يُستخدم لمراقبة المصاريف الثانوية يومياً وتنبيهك عند الاقتراب من الحد.
          </p>
        </section>
      </div>

      {/* Preferences */}
      <section
        aria-label="تفضيلات التطبيق"
        className="bg-app-surface border border-app-border rounded-[20px] p-5 flex flex-col divide-y divide-app-border"
      >
        <label className="py-3.5 first:pt-0 flex items-center justify-between gap-4 cursor-pointer">
          <div className="flex flex-col">
            <span className="text-[16px] font-bold text-app-text">
              تتبع مصاريف الشركة (USD)
            </span>
            <span className="text-[13px] font-semibold text-app-muted">
              فصل مصاريف العمل بالدولار عن الميزانية
            </span>
          </div>
          <input
            type="checkbox"
            checked={trackCompanyUSD}
            onChange={(e) => setTrackCompanyUSD(e.target.checked)}
            className="w-5 h-5 rounded border-app-border accent-navy-primary cursor-pointer"
          />
        </label>

        <label className="py-3.5 flex items-center justify-between gap-4 cursor-pointer">
          <div className="flex flex-col">
            <span className="text-[16px] font-bold text-app-text">تذكير تقييم الجمعة</span>
            <span className="text-[13px] font-semibold text-app-muted">
              تنبيه أسبوعي لمراجعة الأرباع
            </span>
          </div>
          <input
            type="checkbox"
            checked={fridayReminder}
            onChange={(e) => setFridayReminder(e.target.checked)}
            className="w-5 h-5 rounded border-app-border accent-navy-primary cursor-pointer"
          />
        </label>

        <label className="py-3.5 flex items-center justify-between gap-4 cursor-pointer">
          <div className="flex flex-col">
            <span className="text-[16px] font-bold text-app-text">
              الأرقام العربية الشرقية (٠١٢٣)
            </span>
            <span className="text-[13px] font-semibold text-app-muted">
              عرض المبالغ بصيغة ٥٨١,٢٥٠ ل.س بدلاً من SYP
            </span>
          </div>
          <input
            type="checkbox"
            checked={useEasternDigits}
            onChange={(e) => {
              const checked = e.target.checked;
              setUseEasternDigits(checked);
              onUpdateSettings({ useEasternDigits: checked });
            }}
            className="w-5 h-5 rounded border-app-border accent-navy-primary cursor-pointer"
          />
        </label>

        <div className="py-3.5 last:pb-0 flex items-center justify-between gap-4">
          <div className="flex flex-col">
            <span className="text-[16px] font-bold text-app-text">المظهر الداكن</span>
            <span className="text-[13px] font-semibold text-app-muted">
              التبديل بين الوضع الفاتح والوضع الداكن
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              const next = !darkMode;
              setDarkMode(next);
              onUpdateSettings({ darkMode: next });
            }}
            aria-label="تبديل المظهر الداكن"
            className="min-h-[42px] px-4 rounded-xl bg-app-surface-subtle border border-app-border text-app-text text-[13px] font-bold inline-flex items-center gap-2 hover:bg-app-surface-high transition-colors"
          >
            {darkMode ? (
              <>
                <Sun className="w-4 h-4" aria-hidden="true" />
                <span>فاتح</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4" aria-hidden="true" />
                <span>داكن</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Primary Save Button */}
      <button
        type="button"
        onClick={handleSave}
        className="w-full min-h-[54px] px-5 py-3 rounded-[14px] bg-navy-primary hover:bg-navy-primary-hover dark:bg-dark-primary text-white dark:text-dark-on-primary text-[18px] font-bold inline-flex items-center justify-center gap-2 transition-transform duration-100 active:scale-[0.98]"
      >
        {savedFeedback ? (
          <>
            <Check className="w-5 h-5" strokeWidth={2.5} aria-hidden="true" />
            <span>تم الحفظ بنجاح</span>
          </>
        ) : (
          <>
            <CheckCircle2 className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
            <span>حفظ الإعدادات</span>
          </>
        )}
      </button>

      {/* Budget Cycle Renewal Section */}
      <section
        aria-label="تجديد بداية الميزانية"
        className="bg-app-surface border border-app-border rounded-[20px] p-5 flex flex-col gap-3"
      >
        <div className="flex flex-col gap-1">
          <h2 className="text-[16px] font-bold text-app-text">تجديد بداية الميزانية</h2>
          <p className="text-[13px] font-semibold text-app-muted leading-relaxed">
            ابدأ 4 أرباع أسبوعية جديدة من الأسبوع 1 مع حفظ الميزانية الحالية وجميع عملياتها في الأرشيف والسجل.
          </p>
        </div>
        <div>
          <button
            type="button"
            onClick={onOpenNewBudgetModal}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-navy-container text-navy-on-container dark:bg-dark-primary-container dark:text-dark-on-primary-container border border-app-border text-[14px] font-bold inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>بدء 4 أرباع جديدة</span>
          </button>
        </div>
      </section>

      {/* Android & Mobile Installation Section */}
      <section
        aria-label="تثبيت التطبيق على أندرويد"
        className="bg-app-surface border border-app-border rounded-[20px] p-5 flex flex-col gap-3"
      >
        <div className="flex flex-col gap-1">
          <h2 className="text-[16px] font-bold text-app-text">تثبيت التطبيق على الهاتف (أندرويد)</h2>
          <p className="text-[13px] font-semibold text-app-muted leading-relaxed">
            يمكنك تثبيته مباشرة على شاشة الهاتف ليعمل بدون إنترنت، أو فتح مجلد{' '}
            <span className="font-mono text-[12px]" dir="ltr">
              android/
            </span>{' '}
            في Android Studio وتنزيله بالكابل.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <PWAInstallButton />
        </div>
      </section>

      {/* Quiet Data Management Section */}
      <section
        aria-label="إدارة البيانات"
        className="bg-app-surface border border-app-border rounded-[20px] p-5 flex flex-col gap-3"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[16px] font-bold text-app-text">إدارة البيانات المحلية</h2>
          <span className="text-[13px] font-semibold text-app-muted tabular-nums">
            {formatNumber(transactionCount, useEasternDigits)} عمليات محفوظة
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onResetDemoData}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-app-surface-subtle border border-app-border text-app-text text-[13px] font-bold inline-flex items-center gap-2 hover:bg-app-surface-high transition-colors"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>استعادة البيانات الافتراضية</span>
          </button>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-cat-leak border border-cat-leak-border text-on-cat-leak dark:bg-[#3B1618] dark:border-[#6B262B] dark:text-[#FECACA] text-[13px] font-bold inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>مسح جميع العمليات</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClearAllTransactions();
                  setConfirmClear(false);
                }}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#B91C1C] text-white text-[13px] font-bold"
              >
                تأكيد المسح
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-app-surface-subtle border border-app-border text-app-text text-[13px] font-bold"
              >
                إلغاء
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
