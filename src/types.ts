export type CategoryKey =
  | 'necessary'
  | 'leak'
  | 'company'
  | 'growth'
  | 'entertainment'
  | 'charity'
  | 'emergency';

export type Currency = 'SYP' | 'USD';

export type WeekNumber = 1 | 2 | 3 | 4;

export type AppRoute = 'home' | 'quarters' | 'history' | 'settings';

export interface Transaction {
  id: string;
  amount: number;
  currency: Currency;
  category: CategoryKey;
  note: string;
  week: WeekNumber;
  cycleId?: string;
  /** ISO date string for accurate grouping and sorting */
  createdAt: string;
}

export interface BudgetCycle {
  id: string;
  name: string;
  monthlyBudgetSYP: number;
  dailyLeakCapSYP: number;
  startedAt: string;
  endedAt?: string;
}

export interface BudgetSettings {
  monthlyBudgetSYP: number;
  dailyLeakCapSYP: number;
  trackCompanyUSD: boolean;
  fridayReminder: boolean;
  useEasternDigits: boolean;
  darkMode: boolean;
  activeWeek: WeekNumber;
}

export interface CategoryMeta {
  key: CategoryKey;
  label: string;
  shortLabel: string;
  code: string;
  description: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  barClass: string;
  iconBgClass: string;
}

export const CATEGORY_META: Record<CategoryKey, CategoryMeta> = {
  necessary: {
    key: 'necessary',
    label: 'ضروري (ض)',
    shortLabel: 'ضروري',
    code: 'ض',
    description: 'احتياجات أساسية ومعيشية',
    bgClass: 'bg-cat-necessary dark:bg-[#13293D]',
    textClass: 'text-on-cat-necessary dark:text-[#BAE0F5]',
    borderClass: 'border-cat-necessary-border dark:border-[#244E73]',
    barClass: 'bg-[#0F3D5E] dark:bg-[#60A5FA]',
    iconBgClass: 'bg-cat-necessary text-on-cat-necessary dark:bg-[#16334D] dark:text-[#BAE0F5]',
  },
  leak: {
    key: 'leak',
    label: 'تسرب (ت)',
    shortLabel: 'تسرب',
    code: 'ت',
    description: 'مصاريف ثانوية ضمن السقف اليومي',
    bgClass: 'bg-cat-leak dark:bg-[#3B1618]',
    textClass: 'text-on-cat-leak dark:text-[#FECACA]',
    borderClass: 'border-cat-leak-border dark:border-[#6B262B]',
    barClass: 'bg-[#B91C1C] dark:bg-[#F87171]',
    iconBgClass: 'bg-cat-leak text-on-cat-leak dark:bg-[#471B1E] dark:text-[#FECACA]',
  },
  company: {
    key: 'company',
    label: 'شركتي (ش)',
    shortLabel: 'شركتي',
    code: 'ش',
    description: 'استثمارات ومصاريف العمل',
    bgClass: 'bg-cat-company dark:bg-[#132E1F]',
    textClass: 'text-on-cat-company dark:text-[#BBF7D0]',
    borderClass: 'border-cat-company-border dark:border-[#1E5636]',
    barClass: 'bg-[#14532D] dark:bg-[#4ADE80]',
    iconBgClass: 'bg-cat-company text-on-cat-company dark:bg-[#173B27] dark:text-[#BBF7D0]',
  },
  growth: {
    key: 'growth',
    label: 'تطوير عام (ع)',
    shortLabel: 'تطوير عام',
    code: 'ع',
    description: 'تعلم، كتب، مهارات',
    bgClass: 'bg-cat-growth dark:bg-[#362609]',
    textClass: 'text-on-cat-growth dark:text-[#FDE68A]',
    borderClass: 'border-cat-growth-border dark:border-[#694B14]',
    barClass: 'bg-[#925A00] dark:bg-[#FBBF24]',
    iconBgClass: 'bg-cat-growth text-on-cat-growth dark:bg-[#422F0C] dark:text-[#FDE68A]',
  },
  entertainment: {
    key: 'entertainment',
    label: 'تسالي (ل)',
    shortLabel: 'تسالي',
    code: 'ل',
    description: 'ترفيه، نزهات، وأوقات ممتعة',
    bgClass: 'bg-cat-entertainment dark:bg-[#2A1D42]',
    textClass: 'text-on-cat-entertainment dark:text-[#DDD6FE]',
    borderClass: 'border-cat-entertainment-border dark:border-[#533780]',
    barClass: 'bg-[#5B21B6] dark:bg-[#A78BFA]',
    iconBgClass: 'bg-cat-entertainment text-on-cat-entertainment dark:bg-[#342452] dark:text-[#DDD6FE]',
  },
  charity: {
    key: 'charity',
    label: 'صدقة (ص)',
    shortLabel: 'صدقة',
    code: 'ص',
    description: 'صدقات، زكاة، ومساعدة الغير',
    bgClass: 'bg-cat-charity dark:bg-[#122F2C]',
    textClass: 'text-on-cat-charity dark:text-[#99F6E4]',
    borderClass: 'border-cat-charity-border dark:border-[#1E5953]',
    barClass: 'bg-[#0F766E] dark:bg-[#2DD4BF]',
    iconBgClass: 'bg-cat-charity text-on-cat-charity dark:bg-[#163B37] dark:text-[#99F6E4]',
  },
  emergency: {
    key: 'emergency',
    label: 'طوارئ (ط)',
    shortLabel: 'طوارئ',
    code: 'ط',
    description: 'نفقات طارئة وغير متوقعة',
    bgClass: 'bg-cat-emergency dark:bg-[#3A1E10]',
    textClass: 'text-on-cat-emergency dark:text-[#FED7AA]',
    borderClass: 'border-cat-emergency-border dark:border-[#6E3619]',
    barClass: 'bg-[#C2410C] dark:bg-[#FB923C]',
    iconBgClass: 'bg-cat-emergency text-on-cat-emergency dark:bg-[#472514] dark:text-[#FED7AA]',
  },
};

export const CATEGORY_ORDER: CategoryKey[] = [
  'necessary',
  'leak',
  'company',
  'growth',
  'entertainment',
  'charity',
  'emergency',
];

export interface WeekSummary {
  week: WeekNumber;
  allocatedSYP: number;
  spentSYP: number;
  remainingSYP: number;
  companyUSD: number;
  companySYP: number;
  breakdownSYP: Record<CategoryKey, number>;
  breakdownUSD: Record<CategoryKey, number>;
  transactionCount: number;
  status: 'active' | 'completed' | 'upcoming';
  evaluation: {
    label: 'ممتاز' | 'جيد' | 'تحتاج انتباه';
    toneClass: string;
    reason: string;
  };
}
