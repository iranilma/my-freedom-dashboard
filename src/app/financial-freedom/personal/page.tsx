"use client";

import React, { useState, useEffect } from "react";
import { DataRepository } from "@/services/dataRepository";
import { fxEngine } from "@/services/currencyEngine";
import { PersonalTransaction, InternalTransfer, CurrencyCode } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  Wallet,
  ArrowRightLeft,
  PiggyBank,
  TrendingDown,
  Plus,
  Shield,
  AlertCircle,
  HelpCircle,
} from "lucide-react";

export default function PersonalFinancePage() {
  const [summary, setSummary] = useState(DataRepository.getFinancialSummary());
  const [transactions, setTransactions] = useState<PersonalTransaction[]>([]);
  const [transfers, setTransfers] = useState<InternalTransfer[]>([]);

  // Modals
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);

  // Personal Transaction Form
  const [txType, setTxType] = useState<"income" | "expense" | "savings_deposit">("expense");
  const [category, setCategory] = useState("living_costs");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState<number | "">("");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [manualRate, setManualRate] = useState<number | "">("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  // Transfer Form State
  const [transferAmount, setTransferAmount] = useState<number | "">("");
  const [transferCurrency, setTransferCurrency] = useState<CurrencyCode>("USD");
  const [transferManualRate, setTransferManualRate] = useState<number | "">("");
  const [transferNotes, setTransferNotes] = useState("Owner draw from business net profit");
  const [transferDate, setTransferDate] = useState(new Date().toISOString().split("T")[0]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setSummary(DataRepository.getFinancialSummary());
    setTransactions(DataRepository.getPersonalTransactions());
    setTransfers(DataRepository.getTransfers());
  };

  const handleAddPersonalTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!amount || Number(amount) <= 0) {
      setError("Please enter a valid amount.");
      return;
    }
    if (!description.trim()) {
      setError("Please enter a description.");
      return;
    }

    setSubmitting(true);
    try {
      const conv = await fxEngine.convertToUsd(
        Number(amount),
        currency,
        manualRate ? Number(manualRate) : undefined
      );

      const newTx: PersonalTransaction = {
        id: `ptx-${Date.now()}`,
        transactionDate: date,
        type: txType,
        category: category as any,
        description: description.trim(),
        originalAmount: Number(amount),
        originalCurrency: currency,
        exchangeRateApplied: conv.exchangeRateApplied,
        convertedUsdAmount: conv.convertedAmount,
        exchangeRateSource: conv.source,
        exchangeRateRetrievalDate: conv.retrievalDate,
      };

      DataRepository.addPersonalTransaction(newTx);
      setIsTxModalOpen(false);
      resetTxForm();
      refreshData();
    } catch (err: any) {
      setError(err.message || "Failed to process transaction.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecordTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!transferAmount || Number(transferAmount) <= 0) {
      setError("Please enter a valid transfer amount.");
      return;
    }

    setSubmitting(true);
    try {
      const conv = await fxEngine.convertToUsd(
        Number(transferAmount),
        transferCurrency,
        transferManualRate ? Number(transferManualRate) : undefined
      );

      const newTransfer: InternalTransfer = {
        id: `trf-${Date.now()}`,
        transferDate,
        sourceEnvironment: "business",
        destinationEnvironment: "personal",
        originalAmount: Number(transferAmount),
        originalCurrency: transferCurrency,
        exchangeRateApplied: conv.exchangeRateApplied,
        convertedUsdAmount: conv.convertedAmount,
        notes: transferNotes.trim(),
      };

      DataRepository.recordTransfer(newTransfer);
      setIsTransferModalOpen(false);
      setTransferAmount("");
      refreshData();
    } catch (err: any) {
      setError(err.message || "Failed to record internal transfer.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetTxForm = () => {
    setDescription("");
    setAmount("");
    setManualRate("");
    setDate(new Date().toISOString().split("T")[0]);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-accent uppercase tracking-wider mb-1">
            <Wallet size={15} />
            <span>Financial Freedom • Module 02-B</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-primary tracking-tight">
            Personal Finance & Net Income
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            Track personal living costs, reserves, and progress towards US$10,000 monthly net income.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsTransferModalOpen(true)}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl border border-accent text-accent-dark bg-accent-subtle/70 font-semibold text-xs tracking-wide hover:bg-accent-subtle transition shadow-card"
          >
            <ArrowRightLeft size={16} />
            <span>Transfer from Business</span>
          </button>
          <button
            onClick={() => setIsTxModalOpen(true)}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-primary text-white font-semibold text-xs tracking-wide hover:bg-primary-dark transition shadow-card"
          >
            <Plus size={16} className="text-accent" />
            <span>Add Personal Expense / Income</span>
          </button>
        </div>
      </div>

      {/* Accounting Rule Callout */}
      <div className="p-4 rounded-2xl bg-surface border border-accent/30 shadow-card flex items-start space-x-3.5">
        <Shield size={20} className="text-accent flex-shrink-0 mt-0.5" />
        <div className="text-xs">
          <span className="font-bold text-primary block text-sm mb-0.5">
            Strict Business & Personal Separation
          </span>
          <p className="text-ink-secondary leading-relaxed">
            Business revenue is <strong>never automatically counted</strong> as personal income.
            Only actual funds distributed from business to personal via internal transfer are registered as personal owner income, preventing double counting in consolidated reports.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        <div className="bg-surface rounded-2xl p-5 border border-ink-subtle shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-2">
              <span>Personal Income</span>
              <Wallet size={16} className="text-status-success" />
            </div>
            <div className="text-xl sm:text-2xl font-serif font-bold text-status-success truncate">
              {formatCurrency(summary.personalIncome, "USD")}
            </div>
          </div>
          <div className="text-[11px] text-ink-secondary mt-2 pt-2 border-t border-ink-subtle/50">
            {formatCurrency(summary.totalTransferredToPersonal, "USD")} from business draw
          </div>
        </div>

        <div className="bg-surface rounded-2xl p-5 border border-ink-subtle shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-2">
              <span>Living Expenses</span>
              <TrendingDown size={16} className="text-status-danger" />
            </div>
            <div className="text-xl sm:text-2xl font-serif font-bold text-ink-main truncate">
              {formatCurrency(summary.personalExpenses, "USD")}
            </div>
          </div>
          <div className="text-[11px] text-ink-secondary mt-2 pt-2 border-t border-ink-subtle/50">
            Housing, living & wellness costs
          </div>
        </div>

        <div className="bg-surface rounded-2xl p-5 border border-ink-subtle shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-2">
              <span>Savings & Reserves</span>
              <PiggyBank size={16} className="text-accent" />
            </div>
            <div className="text-xl sm:text-2xl font-serif font-bold text-primary truncate">
              {formatCurrency(summary.personalSavings, "USD")}
            </div>
          </div>
          <div className="text-[11px] text-ink-secondary mt-2 pt-2 border-t border-ink-subtle/50">
            Dedicated travel & emergency runway
          </div>
        </div>

        <div className="bg-surface rounded-2xl p-5 border border-accent/40 shadow-card bg-gradient-to-br from-surface to-accent-subtle/40 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-primary mb-2">
              <span>Monthly Net</span>
              <span className="font-mono text-[10px] bg-accent/20 text-accent-dark px-2 py-0.5 rounded-full font-bold">
                {summary.targetProgressPercent}% of Goal
              </span>
            </div>
            <div className="text-xl sm:text-2xl font-serif font-bold text-primary truncate">
              {formatCurrency(summary.personalNetIncome, "USD")}
            </div>
          </div>
          <div className="text-[11px] text-ink-secondary mt-2 pt-2 border-t border-ink-subtle/50">
            Target: US$10,000 / mo by Dec 2027
          </div>
        </div>
      </div>

      {/* Internal Transfers Ledger */}
      <div className="bg-surface rounded-2xl border border-ink-subtle shadow-card overflow-hidden">
        <div className="p-5 border-b border-ink-subtle flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ArrowRightLeft size={16} className="text-accent" />
            <h2 className="font-serif font-bold text-primary text-base">
              Business-to-Personal Transfer Log
            </h2>
          </div>
          <span className="text-xs text-ink-secondary">{transfers.length} transfer recorded</span>
        </div>

        {transfers.length === 0 ? (
          <div className="p-8 text-center text-xs text-ink-secondary">
            No internal transfers between business and personal yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-background/80 text-ink-secondary font-semibold uppercase tracking-wider border-b border-ink-subtle">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4">Destination</th>
                  <th className="py-3 px-4">Notes</th>
                  <th className="py-3 px-4 text-right">Original Amount</th>
                  <th className="py-3 px-4 text-right">USD Transferred</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-subtle/60 text-ink-main">
                {transfers.map((trf) => (
                  <tr key={trf.id} className="hover:bg-background/50 transition">
                    <td className="py-3.5 px-4 font-mono text-[11px] text-ink-secondary">
                      {formatDate(trf.transferDate)}
                    </td>
                    <td className="py-3.5 px-4 capitalize font-semibold text-primary">
                      {trf.sourceEnvironment}
                    </td>
                    <td className="py-3.5 px-4 capitalize font-semibold text-accent-dark">
                      {trf.destinationEnvironment}
                    </td>
                    <td className="py-3.5 px-4 text-ink-secondary">{trf.notes || "—"}</td>
                    <td className="py-3.5 px-4 text-right font-medium">
                      {formatCurrency(trf.originalAmount, trf.originalCurrency)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-primary">
                      {formatCurrency(trf.convertedUsdAmount, "USD")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Personal Transactions Ledger */}
      <div className="bg-surface rounded-2xl border border-ink-subtle shadow-card overflow-hidden">
        <div className="p-5 border-b border-ink-subtle flex items-center justify-between">
          <h2 className="font-serif font-bold text-primary text-base">
            Personal Cashflow & Expense Ledger
          </h2>
          <span className="text-xs text-ink-secondary">{transactions.length} records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-background/80 text-ink-secondary font-semibold uppercase tracking-wider border-b border-ink-subtle">
              <tr>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-right">Original</th>
                <th className="py-3 px-4 text-right">FX Applied</th>
                <th className="py-3 px-4 text-right">Reported (USD)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-subtle/60 text-ink-main">
              {transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-background/50 transition">
                  <td className="py-3.5 px-4 font-mono text-[11px] text-ink-secondary">
                    {formatDate(tx.transactionDate)}
                  </td>
                  <td className="py-3.5 px-4 font-medium flex items-center space-x-2">
                    <span>{tx.description}</span>
                    {tx.isInternalTransfer && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] bg-accent-subtle text-accent-dark font-semibold border border-accent/30">
                        Transfer
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-background border border-ink-subtle capitalize">
                      {tx.category.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right font-medium">
                    {formatCurrency(tx.originalAmount, tx.originalCurrency)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-[11px] text-ink-secondary">
                    {tx.exchangeRateApplied === 1.0
                      ? "1.0000"
                      : `${tx.exchangeRateApplied.toFixed(4)}`}
                  </td>
                  <td className={`py-3.5 px-4 text-right font-bold ${
                    tx.type === "income"
                      ? "text-status-success"
                      : tx.type === "savings_deposit"
                      ? "text-accent"
                      : "text-status-danger"
                  }`}>
                    {tx.type === "income" ? "+" : "-"}
                    {formatCurrency(tx.convertedUsdAmount, "USD")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Personal Tx Modal */}
      {isTxModalOpen && (
        <div className="fixed inset-0 bg-ink-main/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface rounded-2xl border border-ink-subtle max-w-lg w-full p-6 shadow-elevated">
            <h3 className="text-lg font-serif font-bold text-primary mb-1">
              Add Personal Transaction
            </h3>
            <p className="text-xs text-ink-secondary mb-4">
              Record living costs, personal savings deposit, or independent income.
            </p>

            {error && (
              <div className="p-3 mb-4 rounded-xl bg-status-danger/10 border border-status-danger/25 text-xs text-status-danger font-medium flex items-center space-x-2">
                <AlertCircle size={15} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleAddPersonalTransaction} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Transaction Type
                  </label>
                  <select
                    value={txType}
                    onChange={(e) => setTxType(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                  >
                    <option value="expense">Living Expense</option>
                    <option value="savings_deposit">Savings / Reserve Deposit</option>
                    <option value="income">Direct Personal Income</option>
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
                    <option value="living_costs">Daily Living Costs</option>
                    <option value="housing">Housing & Rent</option>
                    <option value="food">Food & Dining</option>
                    <option value="travel">Travel Reserve</option>
                    <option value="health">Health & Fitness</option>
                    <option value="personal_development">Personal Development</option>
                    <option value="direct_income">Direct Income</option>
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
                  placeholder="e.g. Monthly rent, gym membership, or groceries"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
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
                  onClick={() => setIsTxModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-ink-secondary hover:text-ink-main font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark transition shadow-card disabled:opacity-50"
                >
                  {submitting ? "Processing..." : "Save Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Internal Transfer Modal */}
      {isTransferModalOpen && (
        <div className="fixed inset-0 bg-ink-main/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface rounded-2xl border border-accent max-w-lg w-full p-6 shadow-elevated">
            <div className="flex items-center space-x-2 text-accent-dark font-bold text-sm mb-1">
              <ArrowRightLeft size={18} />
              <span>Record Internal Business Draw</span>
            </div>
            <p className="text-xs text-ink-secondary mb-4">
              Transfer profit from Business Finance to Personal Finance without inflating consolidated revenues.
            </p>

            {error && (
              <div className="p-3 mb-4 rounded-xl bg-status-danger/10 border border-status-danger/25 text-xs text-status-danger font-medium flex items-center space-x-2">
                <AlertCircle size={15} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleRecordTransfer} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Transfer Amount
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Currency
                  </label>
                  <select
                    value={transferCurrency}
                    onChange={(e) => setTransferCurrency(e.target.value as CurrencyCode)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main font-bold"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="THB">THB (฿)</option>
                  </select>
                </div>
              </div>

              {transferCurrency !== "USD" && (
                <div className="p-3 rounded-xl bg-accent-subtle/60 border border-accent/25">
                  <label className="block font-semibold text-accent-dark uppercase tracking-wider mb-1">
                    Manual FX Rate Override
                  </label>
                  <input
                    type="number"
                    step="0.000001"
                    placeholder={`System rate: ${transferCurrency === "GBP" ? "1.285" : "0.029"}`}
                    value={transferManualRate}
                    onChange={(e) => setTransferManualRate(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full p-2 rounded-lg border border-accent/30 bg-surface text-ink-main font-mono text-xs"
                  />
                </div>
              )}

              <div>
                <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                  Transfer Notes
                </label>
                <input
                  type="text"
                  required
                  value={transferNotes}
                  onChange={(e) => setTransferNotes(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                  Transfer Date
                </label>
                <input
                  type="date"
                  required
                  value={transferDate}
                  onChange={(e) => setTransferDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-ink-subtle">
                <button
                  type="button"
                  onClick={() => setIsTransferModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-ink-secondary hover:text-ink-main font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-accent text-primary font-bold hover:bg-accent-dark hover:text-white transition shadow-card disabled:opacity-50"
                >
                  {submitting ? "Transferring..." : "Execute Internal Draw"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
