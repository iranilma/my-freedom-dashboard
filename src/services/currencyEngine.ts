import { CurrencyCode, ExchangeRate } from "@/types";

export interface FXProvider {
  name: string;
  getRate(from: CurrencyCode, to: CurrencyCode): Promise<{ rate: number; source: string; retrievalDate: string } | null>;
}

// Fallback rates with verified explicit rates if no provider configured
export const SYSTEM_MANUAL_RATES: Record<string, number> = {
  "USD-USD": 1.0,
  "GBP-USD": 1.285,   // £1 = $1.285 USD
  "THB-USD": 0.029,   // ฿1 = $0.029 USD (~34.5 THB per USD)
  "USD-GBP": 0.778,
  "USD-THB": 34.48,
};

class ManualFXProvider implements FXProvider {
  name = "manual_entry";
  async getRate(from: CurrencyCode, to: CurrencyCode) {
    const key = `${from}-${to}`;
    const rate = SYSTEM_MANUAL_RATES[key] || (from === to ? 1.0 : null);
    if (!rate) return null;
    return {
      rate,
      source: "manual_entry",
      retrievalDate: new Date().toISOString(),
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
      // In production with API key, fetches live rate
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

export class CurrencyEngine {
  private primaryProvider: FXProvider;
  private fallbackProvider: FXProvider;

  constructor(apiKey?: string) {
    this.primaryProvider = new AutoApiFXProvider(apiKey);
    this.fallbackProvider = new ManualFXProvider();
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
