import { CATEGORY_META, Currency, Transaction, WeekSummary } from '../types';

const EASTERN_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toEasternDigits(value: string): string {
  return value.replace(/\d/g, (d) => EASTERN_DIGITS[Number(d)]);
}

export function normalizeDigits(value: string): string {
  return value.replace(/[٠-٩]/g, (d) => String(EASTERN_DIGITS.indexOf(d)));
}

export function parseNumericInput(value: string): number {
  const clean = normalizeDigits(value).replace(/[^\d]/g, '');
  if (!clean) return 0;
  const parsed = parseInt(clean, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function sanitizeDecimalInput(value: string, useEasternDigits = false): string {
  const normalized = normalizeDigits(value).replace(/٫/g, '.').replace(/[^\d.]/g, '');
  if (!normalized) return '';
  const firstDot = normalized.indexOf('.');
  let intPart = firstDot === -1 ? normalized : normalized.slice(0, firstDot);
  const fracPart =
    firstDot === -1 ? null : normalized.slice(firstDot + 1).replace(/\./g, '').slice(0, 3);

  const intNum = intPart ? parseInt(intPart, 10) : 0;
  const formattedInt = intPart ? intNum.toLocaleString('en-US') : '0';
  const result = fracPart !== null ? `${formattedInt}.${fracPart}` : intPart ? formattedInt : '';
  return useEasternDigits ? toEasternDigits(result) : result;
}

export function parseDecimalInput(value: string): number {
  const normalized = normalizeDigits(value).replace(/٫/g, '.').replace(/[^\d.]/g, '');
  if (!normalized) return 0;
  const firstDot = normalized.indexOf('.');
  const clean =
    firstDot === -1
      ? normalized
      : `${normalized.slice(0, firstDot)}.${normalized.slice(firstDot + 1).replace(/\./g, '')}`;
  const parsed = parseFloat(clean);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function formatNumber(num: number, useEasternDigits = false): string {
  const formatted = Math.round(num).toLocaleString('en-US');
  return useEasternDigits ? toEasternDigits(formatted) : formatted;
}

export function formatMoney(
  num: number,
  currency: Currency,
  useEasternDigits = false
): string {
  const formattedNum = formatNumber(num, useEasternDigits);
  const unit = useEasternDigits && currency === 'SYP' ? 'ل.س' : currency;
  return `${formattedNum} ${unit}`;
}

export function formatTimeArabic(iso: string, useEasternDigits = false): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  let hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const period = hours >= 12 ? (useEasternDigits ? 'م' : 'PM') : useEasternDigits ? 'ص' : 'AM';
  hours = hours % 12 || 12;
  const timeStr = `${hours.toString().padStart(2, '0')}:${minutes} ${period}`;
  return useEasternDigits ? toEasternDigits(timeStr) : timeStr;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function getRelativeDayGroup(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'أخرى';

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((today.getTime() - target.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return 'اليوم';
  if (diffDays === 1) return 'أمس';
  if (diffDays <= 7) return 'الأسبوع الماضي';

  return date.toLocaleDateString('ar-SY', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export function formatShortTimestamp(iso: string, useEasternDigits = false): string {
  const group = getRelativeDayGroup(iso);
  if (group === 'اليوم') {
    return formatTimeArabic(iso, useEasternDigits);
  }
  return group;
}

export function formatShortDateArabic(iso: string, useEasternDigits = false): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const formatted = date.toLocaleDateString('ar-SY', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  return useEasternDigits ? toEasternDigits(formatted) : formatted;
}

export async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for restricted iframe contexts
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function buildHomeReport(params: {
  week: number;
  remainingSYP: number;
  companyUSD: number;
  leakTodaySYP: number;
  leakCapSYP: number;
  useEasternDigits: boolean;
}): string {
  const { week, remainingSYP, companyUSD, leakTodaySYP, leakCapSYP, useEasternDigits } = params;
  return [
    `الأسبوع ${formatNumber(week, useEasternDigits)} من ${formatNumber(4, useEasternDigits)}`,
    `المتبقي للأسبوع: ${formatMoney(remainingSYP, 'SYP', useEasternDigits)}`,
    `مصاريف الشركة: ${formatMoney(companyUSD, 'USD', useEasternDigits)}`,
    `سقف التسرب اليومي: ${formatNumber(leakTodaySYP, useEasternDigits)} / ${formatNumber(leakCapSYP, useEasternDigits)} ${useEasternDigits ? 'ل.س' : 'SYP'}`,
  ].join('\n');
}

export function buildFridayReport(
  summary: WeekSummary,
  leakCapSYP: number,
  useEasternDigits: boolean
): string {
  return [
    `تقييم الجمعة — الأسبوع ${formatNumber(summary.week, useEasternDigits)} من ${formatNumber(4, useEasternDigits)} (${summary.evaluation.label})`,
    `المتبقي للأسبوع: ${formatMoney(summary.remainingSYP, 'SYP', useEasternDigits)}`,
    `المصروف الكلي (SYP): ${formatMoney(summary.spentSYP, 'SYP', useEasternDigits)}`,
    `ضروري (ض): ${formatMoney(summary.breakdownSYP.necessary, 'SYP', useEasternDigits)}`,
    `تسرب (ت): ${formatMoney(summary.breakdownSYP.leak, 'SYP', useEasternDigits)} (السقف اليومي: ${formatMoney(leakCapSYP, 'SYP', useEasternDigits)})`,
    `شركتي (ش): ${formatMoney(summary.breakdownUSD.company, 'USD', useEasternDigits)}${
      summary.breakdownSYP.company > 0
        ? ` + ${formatMoney(summary.breakdownSYP.company, 'SYP', useEasternDigits)}`
        : ''
    }`,
    `تطوير عام (ع): ${formatMoney(summary.breakdownSYP.growth, 'SYP', useEasternDigits)}`,
    `تسالي (ل): ${formatMoney(summary.breakdownSYP.entertainment, 'SYP', useEasternDigits)}`,
    `صدقة (ص): ${formatMoney(summary.breakdownSYP.charity, 'SYP', useEasternDigits)}`,
    `طوارئ (ط): ${formatMoney(summary.breakdownSYP.emergency, 'SYP', useEasternDigits)}`,
  ].join('\n');
}

export function buildHistoryReport(
  transactions: Transaction[],
  week: number,
  useEasternDigits: boolean
): string {
  const header = `سجل العمليات — الأسبوع ${formatNumber(week, useEasternDigits)} من ${formatNumber(4, useEasternDigits)} (${formatNumber(transactions.length, useEasternDigits)} عمليات)`;
  if (transactions.length === 0) return `${header}\nلا توجد عمليات مطابقة.`;
  const lines = transactions.map((tx) => {
    const meta = CATEGORY_META[tx.category];
    const noteText = tx.note ? ` — ${tx.note}` : '';
    return `• ${meta.label}${noteText}: ${formatMoney(tx.amount, tx.currency, useEasternDigits)} (${formatShortTimestamp(tx.createdAt, useEasternDigits)})`;
  });
  return [header, ...lines].join('\n');
}
