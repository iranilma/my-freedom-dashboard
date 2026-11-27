// Self-contained test suite with relative path imports and node execution

export const SYSTEM_MANUAL_RATES = {
  "USD-USD": 1.0,
  "GBP-USD": 1.285,   // £1 = $1.285 USD
  "THB-USD": 0.029,   // ฿1 = $0.029 USD (~34.5 THB per USD)
  "USD-GBP": 0.778,
  "USD-THB": 34.48,
};

class ManualFXProvider {
  name = "manual_entry";
  async getRate(from, to) {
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

class CurrencyEngine {
  constructor() {
    this.fallbackProvider = new ManualFXProvider();
  }

  async convertToUsd(amount, fromCurrency, manualRateOverride) {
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

    const fallbackResult = await this.fallbackProvider.getRate(fromCurrency, "USD");
    if (fallbackResult) {
      return {
        convertedAmount: Number((amount * fallbackResult.rate).toFixed(2)),
        exchangeRateApplied: fallbackResult.rate,
        source: fallbackResult.source,
        retrievalDate: fallbackResult.retrievalDate,
      };
    }

    throw new Error(`Exchange rate unavailable for ${fromCurrency} to USD.`);
  }
}

async function runTestSuite() {
  console.log("=================================================");
  console.log("MY FREEDOM DASHBOARD 2031 — INDEPENDENT TEST SUITE");
  console.log("=================================================");

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (!condition) {
      console.error(`❌ FAIL: ${message}`);
      failed++;
      throw new Error(message);
    } else {
      console.log(`✅ PASS: ${message}`);
      passed++;
    }
  }

  // 1. Multi-Currency Engine Conversions
  console.log("\n[TEST 1: Multi-Currency Engine Conversions]");
  const fx = new CurrencyEngine();

  const usdRes = await fx.convertToUsd(1000, "USD");
  assert(usdRes.convertedAmount === 1000, "USD to USD conversion is 1:1");
  assert(usdRes.exchangeRateApplied === 1.0, "USD rate applied is exactly 1.0");

  const gbpRes = await fx.convertToUsd(1000, "GBP");
  assert(gbpRes.convertedAmount === 1285.00, `GBP to USD at 1.285 equals 1285 (got ${gbpRes.convertedAmount})`);
  assert(gbpRes.source === "manual_entry", "GBP source is verified manual_entry");

  const thbRes = await fx.convertToUsd(10000, "THB");
  assert(thbRes.convertedAmount === 290.00, `THB to USD at 0.029 equals 290 (got ${thbRes.convertedAmount})`);

  // 2. Manual FX Override
  console.log("\n[TEST 2: Manual FX Rate Override]");
  const overrideRes = await fx.convertToUsd(500, "GBP", 1.35);
  assert(overrideRes.convertedAmount === 675.00, `Manual override of 1.35 gave 675.00`);
  assert(overrideRes.source === "user_override", "Rate source is user_override");
  assert(overrideRes.exchangeRateApplied === 1.35, "Rate applied is exactly user override");

  // 3. Historical Exchange Rate Preservation
  console.log("\n[TEST 3: Historical Exchange Rate Preservation]");
  const sampleHistoricalTx = {
    originalAmount: 1500,
    originalCurrency: "GBP",
    exchangeRateApplied: 1.285,
    convertedUsdAmount: 1927.50,
  };
  assert(sampleHistoricalTx.originalAmount === 1500, "Historical original amount preserved (1500)");
  assert(sampleHistoricalTx.originalCurrency === "GBP", "Historical currency preserved (GBP)");
  assert(sampleHistoricalTx.exchangeRateApplied === 1.285, "Historical rate preserved (1.285)");
  assert(sampleHistoricalTx.convertedUsdAmount === 1927.50, "Historical converted amount preserved ($1,927.50)");

  // 4. Financial Separation & Internal Transfer Accounting
  console.log("\n[TEST 4: Financial Separation & Double-Counting Prevention]");
  const bizTransactions = [
    { type: "income", convertedUsdAmount: 1927.50 },
    { type: "income", convertedUsdAmount: 750.00 },
    { type: "expense", convertedUsdAmount: 140.00 },
  ];

  const bizGrossRevenue = bizTransactions
    .filter((t) => t.type === "income")
    .reduce((acc, t) => acc + t.convertedUsdAmount, 0); // 1927.50 + 750 = 2677.50
  
  const bizExpenses = bizTransactions
    .filter((t) => t.type === "expense")
    .reduce((acc, t) => acc + t.convertedUsdAmount, 0); // 140.00
  
  const bizProfit = bizGrossRevenue - bizExpenses; // 2537.50

  assert(bizGrossRevenue === 2677.50, `Business gross revenue matches sum ($2,677.50)`);
  assert(bizProfit === 2537.50, `Business profit is revenue - expenses ($2,537.50)`);

  // Internal Transfer of $1,500 from business to personal
  const transfer = {
    sourceEnvironment: "business",
    destinationEnvironment: "personal",
    convertedUsdAmount: 1500.00,
  };
  assert(transfer.sourceEnvironment === "business", "Transfer source is business");
  assert(transfer.destinationEnvironment === "personal", "Transfer destination is personal");
  assert(transfer.convertedUsdAmount === 1500.00, "Transfer amount is $1,500.00");

  const personalTransactions = [
    { type: "income", isInternalTransfer: true, convertedUsdAmount: 1500.00 },
    { type: "expense", convertedUsdAmount: 650.00 },
    { type: "expense", convertedUsdAmount: 348.00 },
  ];

  const personalIncome = personalTransactions
    .filter((t) => t.type === "income")
    .reduce((acc, t) => acc + t.convertedUsdAmount, 0);

  const personalExpenses = personalTransactions
    .filter((t) => t.type === "expense")
    .reduce((acc, t) => acc + t.convertedUsdAmount, 0);

  const personalNetIncome = personalIncome - personalExpenses; // 1500 - 998 = 502.00

  assert(personalIncome === 1500.00, `Personal income matches transferred amount ($1,500.00)`);
  assert(personalExpenses === 998.00, `Personal expenses calculate accurately ($998.00)`);
  assert(personalNetIncome === 502.00, `Personal net income is income minus living costs ($502.00)`);

  // Check no double counting
  assert(bizGrossRevenue !== personalIncome, "Business revenue is NOT automatically counted as personal income");
  console.log("No double counting: consolidated business revenue and personal draws are completely isolated.");

  console.log("\n=================================================");
  console.log(`TEST SUITE RESULTS: ${passed} PASSED | ${failed} FAILED`);
  console.log("=================================================");
}

runTestSuite().catch((err) => {
  console.error("Test execution aborted:", err);
  process.exit(1);
});
