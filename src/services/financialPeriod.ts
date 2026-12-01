import { BusinessTransaction, PersonalTransaction, InternalTransfer } from "@/types";

export const FINANCE_PERIOD_STORAGE_KEY = "freedom_2031_finance_period";

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export interface FinancialPeriodOption {
  value: string; // "all" or "YYYY-MM"
  label: string;
  hasData: boolean;
}

export function getCurrentYearMonth(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function formatYearMonthLabel(yearMonth: string): string {
  if (yearMonth === "all") return "All Time (Cumulative)";
  const [yStr, mStr] = yearMonth.split("-");
  const year = Number(yStr);
  const month = Number(mStr);
  if (!year || !month || month < 1 || month > 12) return yearMonth;
  return `${MONTH_NAMES[month - 1]} ${year}`;
}

export function getStoredFinancePeriod(): string {
  if (typeof window === "undefined") return getCurrentYearMonth();
  try {
    const saved = sessionStorage.getItem(FINANCE_PERIOD_STORAGE_KEY);
    if (saved && (saved === "all" || /^\d{4}-\d{2}$/.test(saved))) {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return getCurrentYearMonth();
}

export function setStoredFinancePeriod(period: string): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(FINANCE_PERIOD_STORAGE_KEY, period);
  } catch {
    // Ignore storage access errors
  }
}

export function matchesFinancialPeriod(dateStr: string | undefined, selectedPeriod: string): boolean {
  if (selectedPeriod === "all") return true;
  if (!dateStr || dateStr.length < 7) return false;
  return dateStr.slice(0, 7) === selectedPeriod;
}

/**
 * Builds a chronological (newest-first) list of Month/Year options
 * plus "All Time" at the top, covering:
 * - All months that have existing transactions/transfers
 * - Previous months back to at least 2026-10 (or earliest record)
 * - Current month and up to 6 future months
 */
export function buildFinancialPeriodOptions(dates: string[]): FinancialPeriodOption[] {
  const activeMonths = new Set<string>();
  let minScore = 2026 * 12 + 10; // Oct 2026
  const now = new Date();
  const currentScore = now.getFullYear() * 12 + (now.getMonth() + 1);
  let maxScore = currentScore + 6; // Include 6 future months

  for (const d of dates) {
    if (!d || d.length < 7) continue;
    const ym = d.slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(ym)) continue;
    activeMonths.add(ym);
    const [y, m] = ym.split("-").map(Number);
    const score = y * 12 + m;
    if (score < minScore) minScore = score;
    if (score > maxScore) maxScore = score;
  }

  const options: FinancialPeriodOption[] = [
    {
      value: "all",
      label: "All Time (Cumulative)",
      hasData: activeMonths.size > 0,
    },
  ];

  for (let score = maxScore; score >= minScore; score--) {
    const year = Math.floor((score - 1) / 12);
    const month = ((score - 1) % 12) + 1;
    const ym = `${year}-${String(month).padStart(2, "0")}`;
    options.push({
      value: ym,
      label: formatYearMonthLabel(ym),
      hasData: activeMonths.has(ym),
    });
  }

  return options;
}

export interface BusinessPeriodMetrics {
  grossRevenue: number;
  operatingExpenses: number;
  netProfit: number;
  activeTransactionCount: number;
}

/**
 * Calculates Business Finance KPIs for a selected period ("all" or "YYYY-MM").
 * Each transaction is converted into USD using its own recorded convertedUsdAmount
 * (derived from its historical exchangeRateApplied). Voided transactions are excluded.
 */
export function calculateBusinessPeriodMetrics(
  transactions: BusinessTransaction[],
  selectedPeriod: string
): BusinessPeriodMetrics {
  const activeInPeriod = transactions.filter(
    (t) => !t.isVoided && matchesFinancialPeriod(t.transactionDate, selectedPeriod)
  );

  const grossRevenue = activeInPeriod
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.convertedUsdAmount || 0), 0);

  const operatingExpenses = activeInPeriod
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.convertedUsdAmount || 0), 0);

  const netProfit = grossRevenue - operatingExpenses;

  return {
    grossRevenue: Number(grossRevenue.toFixed(2)),
    operatingExpenses: Number(operatingExpenses.toFixed(2)),
    netProfit: Number(netProfit.toFixed(2)),
    activeTransactionCount: activeInPeriod.length,
  };
}

export interface PersonalPeriodMetrics {
  personalIncome: number;
  livingExpenses: number;
  savingsReserves: number;
  monthlyNet: number;
  totalTransferredToPersonal: number;
  targetProgressPercent: number;
  activeTransactionCount: number;
  activeTransferCount: number;
}

/**
 * Calculates Personal Finance KPIs for a selected period ("all" or "YYYY-MM").
 * - Transfers are already reflected once in personalTransactions (category: transfer_from_business).
 * - Savings deposits are tracked separately in savingsReserves and NOT counted as additional income.
 * - Voided transactions and cancelled/reversed transfers are excluded.
 */
export function calculatePersonalPeriodMetrics(
  transactions: PersonalTransaction[],
  transfers: InternalTransfer[],
  selectedPeriod: string
): PersonalPeriodMetrics {
  const activeTxs = transactions.filter(
    (t) => !t.isVoided && matchesFinancialPeriod(t.transactionDate, selectedPeriod)
  );

  const activeTransfers = transfers.filter(
    (trf) => !trf.isCancelled && matchesFinancialPeriod(trf.transferDate, selectedPeriod)
  );

  const personalIncome = activeTxs
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.convertedUsdAmount || 0), 0);

  const livingExpenses = activeTxs
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.convertedUsdAmount || 0), 0);

  const savingsReserves = activeTxs
    .filter((t) => t.type === "savings_deposit")
    .reduce((sum, t) => sum + Number(t.convertedUsdAmount || 0), 0);

  const monthlyNet = personalIncome - livingExpenses;

  const totalTransferredToPersonal = activeTransfers.reduce(
    (sum, trf) => sum + Number(trf.convertedUsdAmount || 0),
    0
  );

  return {
    personalIncome: Number(personalIncome.toFixed(2)),
    livingExpenses: Number(livingExpenses.toFixed(2)),
    savingsReserves: Number(savingsReserves.toFixed(2)),
    monthlyNet: Number(monthlyNet.toFixed(2)),
    totalTransferredToPersonal: Number(totalTransferredToPersonal.toFixed(2)),
    targetProgressPercent: Math.min(100, Math.max(0, Math.round((monthlyNet / 10000) * 100))),
    activeTransactionCount: activeTxs.length,
    activeTransferCount: activeTransfers.length,
  };
}
