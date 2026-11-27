"use client";

import React, { useState, useEffect } from "react";
import { DataRepository } from "@/services/dataRepository";
import { fxEngine } from "@/services/currencyEngine";
import { BusinessTransaction, CurrencyCode } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Plus,
  RefreshCw,
  Building2,
  Calendar,
  AlertCircle,
  FileCheck,
} from "lucide-react";

export default function BusinessFinancePage() {
  const [summary, setSummary] = useState(DataRepository.getFinancialSummary());
  const [transactions, setTransactions] = useState<BusinessTransaction[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [type, setType] = useState<"income" | "expense">("income");
  const [category, setCategory] = useState<string>("client_payment");
  const [description, setDescription] = useState("");
  const [clientName, setClientName] = useState("");
  const [amount, setAmount] = useState<number | "">("");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [manualRate, setManualRate] = useState<number | "">("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setSummary(DataRepository.getFinancialSummary());
    setTransactions(DataRepository.getBusinessTransactions());
  };

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!amount || Number(amount) <= 0) {
      setError("Please enter a valid monetary amount.");
      return;
    }
    if (!description.trim()) {
      setError("Please enter a description.");
      return;
    }

    setSubmitting(true);
    try {
      // Currency conversion via engine
      const conv = await fxEngine.convertToUsd(
        Number(amount),
        currency,
        manualRate ? Number(manualRate) : undefined
      );

      const newTx: BusinessTransaction = {
        id: `btx-${Date.now()}`,
        transactionDate: date,
        type,
        category: category as any,
        description: description.trim(),
        clientName: clientName.trim() || undefined,
        originalAmount: Number(amount),
        originalCurrency: currency,
        exchangeRateApplied: conv.exchangeRateApplied,
        convertedUsdAmount: conv.convertedAmount,
        exchangeRateSource: conv.source,
        exchangeRateRetrievalDate: conv.retrievalDate,
      };

      DataRepository.addBusinessTransaction(newTx);
      setIsModalOpen(false);
      resetForm();
      refreshData();
    } catch (err: any) {
      setError(err.message || "Failed to convert transaction.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setDescription("");
    setClientName("");
    setAmount("");
    setManualRate("");
    setDate(new Date().toISOString().split("T")[0]);
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-accent uppercase tracking-wider mb-1">
            <Building2 size={15} />
            <span>Financial Freedom • Module 02-A</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-primary tracking-tight">
            Business Finance
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            Digital business revenues, operating expenses, and retained profit.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-primary text-white font-semibold text-xs tracking-wide hover:bg-primary-dark transition shadow-card"
        >
          <Plus size={16} className="text-accent" />
          <span>Record Business Transaction</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        <div className="bg-surface rounded-2xl p-5 sm:p-6 border border-ink-subtle shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-2">
              <span>Gross Revenue (USD)</span>
              <TrendingUp size={16} className="text-status-success" />
            </div>
            <div className="text-xl sm:text-2xl md:text-3xl font-serif font-bold text-primary truncate">
              {formatCurrency(summary.businessRevenue, "USD")}
            </div>
          </div>
          <div className="text-xs text-ink-secondary mt-2 flex items-center space-x-1 pt-2 border-t border-ink-subtle/50">
            <span>Aggregated across USD, GBP, THB</span>
          </div>
        </div>

        <div className="bg-surface rounded-2xl p-5 sm:p-6 border border-ink-subtle shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-2">
              <span>Operating Expenses</span>
              <TrendingDown size={16} className="text-status-danger" />
            </div>
            <div className="text-xl sm:text-2xl md:text-3xl font-serif font-bold text-ink-main truncate">
              {formatCurrency(summary.businessExpenses, "USD")}
            </div>
          </div>
          <div className="text-xs text-ink-secondary mt-2 pt-2 border-t border-ink-subtle/50">
            Software, tools, infrastructure & contractors
          </div>
        </div>

        <div className="bg-surface rounded-2xl p-5 sm:p-6 border border-ink-subtle shadow-card bg-gradient-to-br from-surface to-primary-subtle/30 sm:col-span-2 lg:col-span-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-primary mb-2">
              <span>Net Business Profit</span>
              <DollarSign size={16} className="text-accent" />
            </div>
            <div className="text-xl sm:text-2xl md:text-3xl font-serif font-bold text-primary truncate">
              {formatCurrency(summary.businessProfit, "USD")}
            </div>
          </div>
          <div className="text-xs text-ink-secondary mt-2 pt-2 border-t border-ink-subtle/50">
            Eligible for owner draw & personal transfer
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="bg-surface rounded-2xl border border-ink-subtle shadow-card overflow-hidden">
        <div className="p-5 border-b border-ink-subtle flex items-center justify-between">
          <h2 className="font-serif font-bold text-primary text-base">
            Business Transaction Ledger
          </h2>
          <span className="text-xs text-ink-secondary">
            {transactions.length} record{transactions.length === 1 ? "" : "s"}
          </span>
        </div>

        {transactions.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm text-ink-secondary">No business transactions recorded yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-background/80 text-ink-secondary font-semibold uppercase tracking-wider border-b border-ink-subtle">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Client</th>
                  <th className="py-3 px-4 text-right">Original</th>
                  <th className="py-3 px-4 text-right">FX Rate Applied</th>
                  <th className="py-3 px-4 text-right">Reported (USD)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-subtle/60 text-ink-main">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-background/50 transition">
                    <td className="py-3.5 px-4 font-mono text-[11px] text-ink-secondary">
                      {formatDate(tx.transactionDate)}
                    </td>
                    <td className="py-3.5 px-4 font-medium">{tx.description}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-background border border-ink-subtle capitalize">
                        {tx.category.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-ink-secondary">
                      {tx.clientName || "—"}
                    </td>
                    <td className="py-3.5 px-4 text-right font-medium">
                      {formatCurrency(tx.originalAmount, tx.originalCurrency)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-[11px] text-ink-secondary">
                      {tx.exchangeRateApplied === 1.0
                        ? "1.0000"
                        : `${tx.exchangeRateApplied.toFixed(4)} (${tx.exchangeRateSource})`}
                    </td>
                    <td className={`py-3.5 px-4 text-right font-bold ${
                      tx.type === "income" ? "text-status-success" : "text-status-danger"
                    }`}>
                      {tx.type === "income" ? "+" : "-"}
                      {formatCurrency(tx.convertedUsdAmount, "USD")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Record Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-ink-main/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface rounded-2xl border border-ink-subtle max-w-lg w-full p-6 shadow-elevated">
            <h3 className="text-lg font-serif font-bold text-primary mb-1">
              Record Business Transaction
            </h3>
            <p className="text-xs text-ink-secondary mb-4">
              Enter revenue or operating cost in any supported currency.
            </p>

            {error && (
              <div className="p-3 mb-4 rounded-xl bg-status-danger/10 border border-status-danger/25 text-xs text-status-danger font-medium flex items-center space-x-2">
                <AlertCircle size={15} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleAddTransaction} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Type
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                  >
                    <option value="income">Income (Revenue)</option>
                    <option value="expense">Expense (Cost)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                  >
                    <option value="client_payment">Client Payment</option>
                    <option value="service_revenue">Service Revenue</option>
                    <option value="recurring_revenue">Recurring Retainer</option>
                    <option value="software_tools">Software & Tools</option>
                    <option value="operating_expense">Operating Expense</option>
                    <option value="marketing">Marketing & Ads</option>
                    <option value="contractor">Contractor / Labor</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                  Description
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. London Longevity Clinic - Monthly Care"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                  Client / Payee (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. London Longevity Clinic"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Amount
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main font-bold"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="THB">THB (฿)</option>
                  </select>
                </div>
              </div>

              {currency !== "USD" && (
                <div className="p-3 rounded-xl bg-accent-subtle/60 border border-accent/25">
                  <label className="block font-semibold text-accent-dark uppercase tracking-wider mb-1">
                    Manual FX Rate Override to USD (Optional)
                  </label>
                  <input
                    type="number"
                    step="0.000001"
                    placeholder={`System rate: ${currency === "GBP" ? "1.285" : "0.029"}`}
                    value={manualRate}
                    onChange={(e) => setManualRate(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full p-2 rounded-lg border border-accent/30 bg-surface text-ink-main font-mono text-xs"
                  />
                  <p className="text-[10px] text-ink-secondary mt-1">
                    Leave blank to automatically apply verified system rate.
                  </p>
                </div>
              )}

              <div>
                <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                  Transaction Date
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-ink-subtle">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-ink-secondary hover:text-ink-main font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark transition shadow-card disabled:opacity-50"
                >
                  {submitting ? "Converting..." : "Record Transaction"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
