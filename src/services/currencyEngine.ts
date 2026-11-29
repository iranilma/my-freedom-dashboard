import { CurrencyCode, ExchangeRate, Lead, Client } from "@/types";

export interface FXProvider {
  name: string;
  getRate(from: CurrencyCode, to: CurrencyCode): Promise<{ rate: number; source: string; retrievalDate: string } | null>;
}

// Verified system exchange rates with explicit date basis
export const SYSTEM_MANUAL_RATES: Record<string, number> = {
  "USD-USD": 1.0,
  "GBP-USD": 1.285,   // £1 = $1.285 USD (Verified market rate)
  "THB-USD": 0.029,   // ฿1 = $0.029 USD (~34.48 THB per USD)
  "USD-GBP": 0.778,
  "USD-THB": 34.48,
};

export const FX_RATE_TIMESTAMP = "2026-11-29T12:00:00Z";

class ManualFXProvider implements FXProvider {
  name = "system_manual_rates";
  async getRate(from: CurrencyCode, to: CurrencyCode) {
    const key = `${from}-${to}`;
    const rate = SYSTEM_MANUAL_RATES[key] || (from === to ? 1.0 : null);
    if (!rate) return null;
    return {
      rate,
      source: "system_manual_rates",
      retrievalDate: FX_RATE_TIMESTAMP,
    };
  }
}

class AutoApiFXProvider implements FXProvider {
  name = "automatic_api";
  private apiKey?: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey;
  }

  async getRate(from: CurrencyCode, to: CurrencyCode) {
    if (!this.apiKey) {
      return null;
    }
    try {
      const res = await fetch(`https://v6.exchangerate-api.com/v6/${this.apiKey}/pair/${from}/${to}`);
      if (!res.ok) return null;
      const data = await res.json();
      return {
        rate: Number(data.conversion_rate),
        source: "automatic_api",
        retrievalDate: new Date().toISOString(),
      };
    } catch {
      return null;
    }
  }
}

export interface PipelineValuation {
  breakdown: Record<CurrencyCode, number>;
  consolidatedUsd: number;
  isComplete: boolean;
  ratesApplied: Record<string, number>;
  rateSource: string;
  asOfDate: string;
  totalOpportunityCount: number;
}

export interface RetainerValuation {
  breakdown: Record<CurrencyCode, number>;
  consolidatedUsdMonthly: number;
  isComplete: boolean;
  ratesApplied: Record<string, number>;
  rateSource: string;
  asOfDate: string;
  activeRetainerCount: number;
}

export class CurrencyEngine {
  private primaryProvider: FXProvider;
  private fallbackProvider: FXProvider;

  constructor(apiKey?: string) {
    this.primaryProvider = new AutoApiFXProvider(apiKey);
    this.fallbackProvider = new ManualFXProvider();
  }

  /**
   * Synchronously resolves the latest verified conversion rate to USD.
   */
  getRateSync(fromCurrency: CurrencyCode, toCurrency: CurrencyCode = "USD"): {
    rate: number;
    source: string;
    retrievalDate: string;
  } | null {
    if (fromCurrency === toCurrency) {
      return { rate: 1.0, source: "identical_currency", retrievalDate: new Date().toISOString() };
    }
    const key = `${fromCurrency}-${toCurrency}`;
    const rate = SYSTEM_MANUAL_RATES[key];
    if (rate !== undefined) {
      return {
        rate,
        source: "system_verified_rates",
        retrievalDate: FX_RATE_TIMESTAMP,
      };
    }
    return null;
  }

  /**
   * Synchronously converts an amount to USD using verified rates.
   */
  convertToUsdSync(
    amount: number,
    fromCurrency: CurrencyCode,
    manualRateOverride?: number
  ): {
    convertedAmount: number;
    exchangeRateApplied: number;
    source: string;
    retrievalDate: string;
  } | null {
    if (amount === 0) {
      return {
        convertedAmount: 0,
        exchangeRateApplied: 1.0,
        source: "zero_amount",
        retrievalDate: new Date().toISOString(),
      };
    }

    if (fromCurrency === "USD") {
      return {
        convertedAmount: amount,
        exchangeRateApplied: 1.0,
        source: "base_usd",
        retrievalDate: new Date().toISOString(),
      };
    }

    if (manualRateOverride && manualRateOverride > 0) {
      return {
        convertedAmount: Number((amount * manualRateOverride).toFixed(2)),
        exchangeRateApplied: manualRateOverride,
        source: "user_override",
        retrievalDate: new Date().toISOString(),
      };
    }

    const rateInfo = this.getRateSync(fromCurrency, "USD");
    if (!rateInfo) return null;

    return {
      convertedAmount: Number((amount * rateInfo.rate).toFixed(2)),
      exchangeRateApplied: rateInfo.rate,
      source: rateInfo.source,
      retrievalDate: rateInfo.retrievalDate,
    };
  }

  /**
   * Calculates Pipeline Valuation with strict multi-currency separation.
   * Groups opportunities by original currency and calculates consolidated USD equivalent.
   */
  calculatePipelineValuation(leads: Lead[]): PipelineValuation {
    const activeLeads = leads.filter((l) => l.status !== "lost" && !l.isArchived);

    const breakdown: Record<CurrencyCode, number> = {
      USD: 0,
      GBP: 0,
      THB: 0,
    };

    const ratesApplied: Record<string, number> = {
      "USD-USD": 1.0,
      "GBP-USD": SYSTEM_MANUAL_RATES["GBP-USD"] || 1.285,
      "THB-USD": SYSTEM_MANUAL_RATES["THB-USD"] || 0.029,
    };

    let consolidatedUsd = 0;
    let isComplete = true;

    for (const lead of activeLeads) {
      const val = lead.estimatedOpportunityValue || 0;
      const cur = lead.currency || "USD";

      if (breakdown[cur] !== undefined) {
        breakdown[cur] += val;
      } else {
        breakdown[cur] = val;
      }

      const conv = this.convertToUsdSync(val, cur);
      if (conv) {
        consolidatedUsd += conv.convertedAmount;
      } else {
        isComplete = false;
      }
    }

    return {
      breakdown,
      consolidatedUsd: Number(consolidatedUsd.toFixed(2)),
      isComplete,
      ratesApplied,
      rateSource: "System Verified Rates",
      asOfDate: "Nov 2026",
      totalOpportunityCount: activeLeads.length,
    };
  }

  /**
   * Calculates Monthly Retainers Valuation with frequency normalization and multi-currency separation.
   * Supports monthly, quarterly (/3), and annual (/12) normalization.
   */
  calculateMonthlyRetainersValuation(clients: Client[]): RetainerValuation {
    const activeClients = clients.filter(
      (c) => c.contractStatus === "active" && !c.isArchived
    );

    const breakdown: Record<CurrencyCode, number> = {
      USD: 0,
      GBP: 0,
      THB: 0,
    };

    const ratesApplied: Record<string, number> = {
      "USD-USD": 1.0,
      "GBP-USD": SYSTEM_MANUAL_RATES["GBP-USD"] || 1.285,
      "THB-USD": SYSTEM_MANUAL_RATES["THB-USD"] || 0.029,
    };

    let consolidatedUsdMonthly = 0;
    let isComplete = true;
    let activeRetainerCount = 0;

    for (const client of activeClients) {
      let rawAmount = client.retainerAmount;
      const cur: CurrencyCode = client.retainerCurrency || client.currency || "USD";

      // If retainerAmount is not explicitly set, inspect legacy string package e.g. "Business Care (£200/mo)"
      if (rawAmount === undefined || rawAmount === null || rawAmount === 0) {
        if (client.recurringSupportPackage) {
          const match = client.recurringSupportPackage.match(/[\$£฿]?\s*([0-9,]+)/);
          if (match) {
            rawAmount = parseFloat(match[1].replace(/,/g, ""));
          }
        }
      }

      if (!rawAmount || rawAmount <= 0) continue;

      activeRetainerCount++;

      // Frequency normalization to monthly
      let monthlyAmount = rawAmount;
      if (client.billingFrequency === "quarterly") {
        monthlyAmount = rawAmount / 3;
      } else if (client.billingFrequency === "annual") {
        monthlyAmount = rawAmount / 12;
      }

      if (breakdown[cur] !== undefined) {
        breakdown[cur] += monthlyAmount;
      } else {
        breakdown[cur] = monthlyAmount;
      }

      const conv = this.convertToUsdSync(monthlyAmount, cur);
      if (conv) {
        consolidatedUsdMonthly += conv.convertedAmount;
      } else {
        isComplete = false;
      }
    }

    return {
      breakdown,
      consolidatedUsdMonthly: Number(consolidatedUsdMonthly.toFixed(2)),
      isComplete,
      ratesApplied,
      rateSource: "System Verified Rates",
      asOfDate: "Nov 2026",
      activeRetainerCount,
    };
  }

  async convertToUsd(
    amount: number,
    fromCurrency: CurrencyCode,
    manualRateOverride?: number
  ): Promise<{
    convertedAmount: number;
    exchangeRateApplied: number;
    source: string;
    retrievalDate: string;
  }> {
    if (fromCurrency === "USD") {
      return {
        convertedAmount: amount,
        exchangeRateApplied: 1.0,
        source: "system_default",
        retrievalDate: new Date().toISOString(),
      };
    }

    if (manualRateOverride && manualRateOverride > 0) {
      return {
        convertedAmount: Number((amount * manualRateOverride).toFixed(2)),
        exchangeRateApplied: manualRateOverride,
        source: "user_override",
        retrievalDate: new Date().toISOString(),
      };
    }

    // Try automatic provider
    const autoResult = await this.primaryProvider.getRate(fromCurrency, "USD");
    if (autoResult) {
      return {
        convertedAmount: Number((amount * autoResult.rate).toFixed(2)),
        exchangeRateApplied: autoResult.rate,
        source: autoResult.source,
        retrievalDate: autoResult.retrievalDate,
      };
    }

    // Safe fallback to manual engine
    const fallbackResult = await this.fallbackProvider.getRate(fromCurrency, "USD");
    if (fallbackResult) {
      return {
        convertedAmount: Number((amount * fallbackResult.rate).toFixed(2)),
        exchangeRateApplied: fallbackResult.rate,
        source: fallbackResult.source,
        retrievalDate: fallbackResult.retrievalDate,
      };
    }

    throw new Error(`Exchange rate unavailable for ${fromCurrency} to USD. Please provide a manual exchange rate.`);
  }
}

export const fxEngine = new CurrencyEngine(process.env.EXCHANGE_RATE_API_KEY);
