import {
  CalendarRange,
  PlusCircle,
  ReceiptText,
  SlidersHorizontal,
  Wallet,
} from 'lucide-react';
import { AppRoute, WeekNumber } from '../types';
import { formatMoney, formatNumber } from '../utils/format';

interface NavItem {
  id: AppRoute;
  label: string;
  icon: typeof PlusCircle;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'الرئيسية', icon: PlusCircle },
  { id: 'quarters', label: 'الأرباع', icon: CalendarRange },
  { id: 'history', label: 'السجل', icon: ReceiptText },
  { id: 'settings', label: 'الإعدادات', icon: SlidersHorizontal },
];

interface NavigationProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  activeWeek: WeekNumber;
  remainingSYP: number;
  useEasternDigits: boolean;
}

export function BottomNavigation({
  activeRoute,
  onNavigate,
}: Pick<NavigationProps, 'activeRoute' | 'onNavigate'>) {
  return (
    <nav
      aria-label="التنقل الرئيسي"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-app-surface/95 backdrop-blur-md border-t border-app-border px-2 px-safe pt-1.5 pb-safe"
    >
      <div className="max-w-xl mx-auto grid grid-cols-4 gap-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[48px] sm:min-h-[52px] flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-xl transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-primary dark:focus-visible:ring-dark-primary whitespace-nowrap ${
                isActive
                  ? 'bg-navy-container text-navy-on-container dark:bg-dark-primary-container dark:text-dark-on-primary-container'
                  : 'text-app-muted hover:bg-app-surface-subtle hover:text-app-text'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" strokeWidth={isActive ? 2.4 : 1.9} aria-hidden="true" />
              <span className="text-[11px] min-[360px]:text-[12px] font-bold leading-none">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function DesktopSidebar({
  activeRoute,
  onNavigate,
  activeWeek,
  remainingSYP,
  useEasternDigits,
}: NavigationProps) {
  return (
    <aside
      aria-label="القائمة الجانبية"
      className="hidden lg:flex lg:flex-col lg:w-64 xl:w-72 lg:shrink-0 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto bg-app-surface border-l border-app-border p-5 xl:p-6 justify-between gap-6"
    >
      <div className="flex flex-col gap-6 xl:gap-8">
        {/* Brand Title */}
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 rounded-xl bg-navy-primary dark:bg-dark-primary text-white dark:text-dark-on-primary flex items-center justify-center shrink-0">
            <Wallet className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
          </div>
          <span className="text-xl font-extrabold text-app-text whitespace-nowrap">
            خطتي الذكية
          </span>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col gap-1.5" aria-label="التنقل الرئيسي">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full min-h-[48px] flex items-center gap-3 px-4 py-3 rounded-xl text-[15px] font-bold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-primary dark:focus-visible:ring-dark-primary whitespace-nowrap ${
                  isActive
                    ? 'bg-navy-container text-navy-on-container dark:bg-dark-primary-container dark:text-dark-on-primary-container'
                    : 'text-app-muted hover:bg-app-surface-subtle hover:text-app-text'
                }`}
              >
                <Icon
                  className="w-5 h-5 shrink-0"
                  strokeWidth={isActive ? 2.4 : 1.9}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Quiet Current Week Summary Footer */}
      <div className="bg-navy-primary text-white dark:bg-[#13203A] rounded-2xl p-4 xl:p-5 flex flex-col gap-1.5 shrink-0">
        <span className="text-[12px] font-bold text-cat-necessary/90 tabular-nums">
          الأسبوع {formatNumber(activeWeek, useEasternDigits)} من {formatNumber(4, useEasternDigits)}
        </span>
        <span className="text-[13px] font-semibold text-white/80">المتبقي للأسبوع:</span>
        <span className="text-lg xl:text-xl font-extrabold tabular-nums tracking-tight">
          {formatMoney(remainingSYP, 'SYP', useEasternDigits)}
        </span>
      </div>
    </aside>
  );
}
