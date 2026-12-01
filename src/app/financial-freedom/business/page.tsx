"use client";

import React, { useState, useEffect, useMemo } from "react";
import { DataRepository, subscribeToDataChanges } from "@/services/dataRepository";
import { fxEngine } from "@/services/currencyEngine";
import { BusinessTransaction, CurrencyCode } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Plus,
  Building2,
  AlertCircle,
  Filter,
  Ban,
  Search,
} from "lucide-react";
import { CreateEditModal } from "@/components/ui/CreateEditModal";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";
import { RecordActionMenu } from "@/components/ui/RecordActionMenu";
import { FormField } from "@/components/ui/FormField";
import { EmptyState } from "@/components/ui/EmptyState";
import { FinancialPeriodSelector } from "@/components/finance/FinancialPeriodSelector";
import {
  buildFinancialPeriodOptions,
  calculateBusinessPeriodMetrics,
  formatYearMonthLabel,
  getCurrentYearMonth,
  getStoredFinancePeriod,
  matchesFinancialPeriod,
  setStoredFinancePeriod,
} from "@/services/financialPeriod";

export default function BusinessFinancePage() {
  const [transactions, setTransactions] = useState<BusinessTransaction[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<string>(getCurrentYearMonth);

  // Filtering State
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [currencyFilter, setCurrencyFilter] = useState<string>("all");

  // Create / Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<BusinessTransaction | null>(null);

  // Form State
  const [type, setType] = useState<"income" | "expense">("income");
  const [category, setCategory] = useState<string>("client_payment");
  const [description, setDescription] = useState("");
  const [clientName, setClientName] = useState("");
  const [amount, setAmount] = useState<number | "">("");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [manualRate, setManualRate] = useState<number | "">("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Delete / Void Dialog State
  const [voidTarget, setVoidTarget] = useState<BusinessTransaction | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BusinessTransaction | null>(null);

  useEffect(() => {
    setSelectedPeriod(getStoredFinancePeriod());
    refreshData();
    const unsubscribe = subscribeToDataChanges(refreshData);
    return () => unsubscribe();
  }, []);

  const refreshData = () => {
    setTransactions(DataRepository.getBusinessTransactions(true));
  };

  const handlePeriodChange = (period: string) => {
    setSelectedPeriod(period);
    setStoredFinancePeriod(period);
  };

  const openCreateModal = () => {
    setEditingTx(null);
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (tx: BusinessTransaction) => {
    setEditingTx(tx);
    setType(tx.type);
    setCategory(tx.category);
    setDescription(tx.description);
    setClientName(tx.clientName || "");
    setAmount(tx.originalAmount);
    setCurrency(tx.originalCurrency);
    setManualRate(tx.exchangeRateApplied || "");
    setDate(tx.transactionDate);
    setNotes(tx.notes || "");
    setError(null);
    setIsModalOpen(true);
  };

  const handleSaveTransaction = async (e: React.FormEvent) => {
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
      let exchangeRateApplied: number;
      let convertedAmount: number;
      let exchangeRateSource: string;
      let exchangeRateRetrievalDate: string;

      // Preserve historical FX rate when editing in the same currency without overriding the rate
      const isSameCurrency = editingTx && editingTx.originalCurrency === currency;
      const isRateUnchanged =
        editingTx &&
        (manualRate === "" || Number(manualRate) === editingTx.exchangeRateApplied);

      if (editingTx && isSameCurrency && isRateUnchanged) {
        exchangeRateApplied = editingTx.exchangeRateApplied;
        convertedAmount = Number((Number(amount) * exchangeRateApplied).toFixed(2));
        exchangeRateSource = editingTx.exchangeRateSource;
        exchangeRateRetrievalDate = editingTx.exchangeRateRetrievalDate;
      } else {
        const conv = await fxEngine.convertToUsd(
          Number(amount),
          currency,
          manualRate ? Number(manualRate) : undefined
        );
        exchangeRateApplied = conv.exchangeRateApplied;
        convertedAmount = conv.convertedAmount;
        exchangeRateSource = conv.source;
        exchangeRateRetrievalDate = conv.retrievalDate;
      }

      if (editingTx) {
        DataRepository.updateBusinessTransaction(editingTx.id, {
          transactionDate: date,
          type,
          category: category as any,
          description: description.trim(),
          clientName: clientName.trim() || undefined,
          originalAmount: Number(amount),
          originalCurrency: currency,
          exchangeRateApplied,
          convertedUsdAmount: convertedAmount,
          exchangeRateSource,
          exchangeRateRetrievalDate,
          notes: notes.trim(),
        });
      } else {
        const newTx: BusinessTransaction = {
          id: `btx-${Date.now()}`,
          transactionDate: date,
          type,
          category: category as any,
          description: description.trim(),
          clientName: clientName.trim() || undefined,
          originalAmount: Number(amount),
          originalCurrency: currency,
          exchangeRateApplied,
          convertedUsdAmount: convertedAmount,
          exchangeRateSource,
          exchangeRateRetrievalDate,
          notes: notes.trim(),
          isVoided: false,
        };
        DataRepository.addBusinessTransaction(newTx);
      }

      setIsModalOpen(false);
      resetForm();
    } catch (err: any) {
      setError(err.message || "Failed to convert transaction.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmVoid = () => {
    if (voidTarget) {
      DataRepository.voidBusinessTransaction(voidTarget.id);
      setVoidTarget(null);
    }
  };

  const handleConfirmDelete = () => {
    if (deleteTarget) {
      DataRepository.deleteBusinessTransaction(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  const resetForm = () => {
    setType("income");
    setCategory("client_payment");
    setDescription("");
    setClientName("");
    setAmount("");
    setCurrency("USD");
    setManualRate("");
    setDate(new Date().toISOString().split("T")[0]);
    setNotes("");
    setError(null);
  };

  const periodOptions = useMemo(
    () => buildFinancialPeriodOptions(transactions.map((t) => t.transactionDate)),
    [transactions]
  );

  const periodMetrics = useMemo(
    () => calculateBusinessPeriodMetrics(transactions, selectedPeriod),
    [transactions, selectedPeriod]
  );

  // Filtered List
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const matchesPeriod = matchesFinancialPeriod(tx.transactionDate, selectedPeriod);
      const matchesSearch =
        tx.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (tx.clientName && tx.clientName.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesType = typeFilter === "all" || tx.type === typeFilter;
      const matchesCat = categoryFilter === "all" || tx.category === categoryFilter;
      const matchesCurr = currencyFilter === "all" || tx.originalCurrency === currencyFilter;
      return matchesPeriod && matchesSearch && matchesType && matchesCat && matchesCurr;
    });
  }, [transactions, selectedPeriod, searchQuery, typeFilter, categoryFilter, currencyFilter]);

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
          onClick={openCreateModal}
          className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-primary text-white font-semibold text-xs tracking-wide hover:bg-primary-dark transition shadow-card"
        >
          <Plus size={16} className="text-accent" />
          <span>Record Business Transaction</span>
        </button>
      </div>

      {/* Monthly Period Selector */}
      <FinancialPeriodSelector
        selectedPeriod={selectedPeriod}
        onChange={handlePeriodChange}
        options={periodOptions}
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
        <div className="bg-surface rounded-2xl p-5 sm:p-6 border border-ink-subtle shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-2">
              <span>Gross Revenue (USD)</span>
              <TrendingUp size={16} className="text-status-success" />
            </div>
            <div className="text-xl sm:text-2xl md:text-3xl font-serif font-bold text-primary truncate">
              {formatCurrency(periodMetrics.grossRevenue, "USD")}
            </div>
          </div>
          <div className="text-xs text-ink-secondary mt-2 flex items-center space-x-1 pt-2 border-t border-ink-subtle/50">
            <span>{formatYearMonthLabel(selectedPeriod)} • Converted per tx FX</span>
          </div>
        </div>

        <div className="bg-surface rounded-2xl p-5 sm:p-6 border border-ink-subtle shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-2">
              <span>Operating Expenses</span>
              <TrendingDown size={16} className="text-status-danger" />
            </div>
            <div className="text-xl sm:text-2xl md:text-3xl font-serif font-bold text-ink-main truncate">
              {formatCurrency(periodMetrics.operatingExpenses, "USD")}
            </div>
          </div>
          <div className="text-xs text-ink-secondary mt-2 pt-2 border-t border-ink-subtle/50">
            Software, tools, infrastructure & contractors
          </div>
        </div>

        <div className="bg-surface rounded-2xl p-5 sm:p-6 border border-ink-subtle shadow-card bg-gradient-to-br from-surface to-primary-subtle/30 sm:col-span-2 xl:col-span-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-primary mb-2">
              <span>Net Business Profit</span>
              <DollarSign size={16} className="text-accent" />
            </div>
            <div className="text-xl sm:text-2xl md:text-3xl font-serif font-bold text-primary truncate">
              {formatCurrency(periodMetrics.netProfit, "USD")}
            </div>
          </div>
          <div className="text-xs text-ink-secondary mt-2 pt-2 border-t border-ink-subtle/50">
            Eligible for owner draw & personal transfer
          </div>
        </div>
      </div>

      {/* Transaction History & Filter Controls */}
      <div className="bg-surface rounded-2xl border border-ink-subtle shadow-card overflow-hidden">
        <div className="p-5 border-b border-ink-subtle flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif font-bold text-primary text-base">
              Business Transaction Ledger
            </h2>
            <p className="text-xs text-ink-secondary">
              Showing {filteredTransactions.length} of {transactions.length} transactions
            </p>
          </div>

          {/* Filters Bar */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <div className="relative min-w-[160px]">
              <Search size={14} className="absolute left-3 top-2.5 text-ink-secondary" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main"
              />
            </div>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="p-1.5 px-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main font-medium"
            >
              <option value="all">All Types</option>
              <option value="income">Income Only</option>
              <option value="expense">Expenses Only</option>
            </select>

            <select
              value={currencyFilter}
              onChange={(e) => setCurrencyFilter(e.target.value)}
              className="p-1.5 px-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main font-medium"
            >
              <option value="all">All Currencies</option>
              <option value="USD">USD</option>
              <option value="GBP">GBP</option>
              <option value="THB">THB</option>
            </select>
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <EmptyState
            title="No Business Transactions Found"
            description="No transactions match the selected filters. Record a new transaction or clear filters."
            actionLabel="Record Transaction"
            onAction={openCreateModal}
          />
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
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-subtle/60 text-ink-main">
                {filteredTransactions.map((tx) => (
                  <tr
                    key={tx.id}
                    className={`hover:bg-background/50 transition ${
                      tx.isVoided ? "opacity-45 bg-background/30 line-through" : ""
                    }`}
                  >
                    <td className="py-3.5 px-4 font-mono text-[11px] text-ink-secondary whitespace-nowrap">
                      {formatDate(tx.transactionDate)}
                    </td>
                    <td className="py-3.5 px-4 font-medium">
                      <div className="flex items-center space-x-1.5">
                        <span>{tx.description}</span>
                        {tx.isVoided && (
                          <span className="no-underline px-1.5 py-0.5 rounded text-[9px] bg-status-danger/10 text-status-danger font-bold uppercase border border-status-danger/25">
                            Voided
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-background border border-ink-subtle capitalize">
                        {tx.category.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-ink-secondary whitespace-nowrap">
                      {tx.clientName || "—"}
                    </td>
                    <td className="py-3.5 px-4 text-right font-medium whitespace-nowrap">
                      {formatCurrency(tx.originalAmount, tx.originalCurrency)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-[11px] text-ink-secondary whitespace-nowrap">
                      {tx.exchangeRateApplied === 1.0
                        ? "1.0000"
                        : `${tx.exchangeRateApplied.toFixed(4)} (${tx.exchangeRateSource})`}
                    </td>
                    <td
                      className={`py-3.5 px-4 text-right font-bold whitespace-nowrap ${
                        tx.type === "income" ? "text-status-success" : "text-status-danger"
                      }`}
                    >
                      {tx.type === "income" ? "+" : "-"}
                      {formatCurrency(tx.convertedUsdAmount, "USD")}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <RecordActionMenu
                        onEdit={() => openEditModal(tx)}
                        onVoid={!tx.isVoided ? () => setVoidTarget(tx) : undefined}
                        onDelete={() => setDeleteTarget(tx)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Record / Edit Modal */}
      <CreateEditModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTx ? "Edit Business Transaction" : "Record Business Transaction"}
        subtitle="Manage revenue or operating cost in any supported currency."
        maxWidth="lg"
      >
        {error && (
          <div className="p-3 mb-4 rounded-xl bg-status-danger/10 border border-status-danger/25 text-xs text-status-danger font-medium flex items-center space-x-2">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSaveTransaction} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Transaction Type" required>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
              >
                <option value="income">Income (Revenue)</option>
                <option value="expense">Expense (Cost)</option>
              </select>
            </FormField>

            <FormField label="Category" required>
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
            </FormField>
          </div>

          <FormField label="Description" required>
            <input
              type="text"
              required
              placeholder="e.g. London Longevity Clinic - Monthly Care"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
            />
          </FormField>

          <FormField label="Client / Payee (Optional)">
            <input
              type="text"
              placeholder="e.g. London Longevity Clinic"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
            />
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField label="Amount" required>
              <input
                type="number"
                step="0.01"
                required
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value === "" ? "" : Number(e.target.value))}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main font-mono"
              />
            </FormField>

            <FormField label="Currency" required>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main font-bold"
              >
                <option value="USD">USD ($)</option>
                <option value="GBP">GBP (£)</option>
                <option value="THB">THB (฿)</option>
              </select>
            </FormField>
          </div>

          {currency !== "USD" && (
            <div className="p-3 rounded-xl bg-accent-subtle/60 border border-accent/25">
              <FormField label="Manual FX Rate Override to USD (Optional)">
                <input
                  type="number"
                  step="0.000001"
                  placeholder={`System rate: ${currency === "GBP" ? "1.285" : "0.029"}`}
                  value={manualRate}
                  onChange={(e) => setManualRate(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full p-2 rounded-lg border border-accent/30 bg-surface text-ink-main font-mono text-xs"
                />
              </FormField>
              <p className="text-[10px] text-ink-secondary mt-1">
                Leave blank to automatically apply verified system rate.
              </p>
            </div>
          )}

          <FormField label="Transaction Date" required>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
            />
          </FormField>

          <FormField label="Notes / Invoice Reference">
            <textarea
              rows={2}
              placeholder="Add optional internal context..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
            />
          </FormField>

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
              {submitting ? "Processing..." : editingTx ? "Save Changes" : "Record Transaction"}
            </button>
          </div>
        </form>
      </CreateEditModal>

      {/* Confirmation Dialogs */}
      <ConfirmationDialog
        isOpen={Boolean(voidTarget)}
        onClose={() => setVoidTarget(null)}
        onConfirm={handleConfirmVoid}
        title="Void Transaction?"
        message={`Are you sure you want to void "${voidTarget?.description}"? It will remain in the audit ledger with a strike-through, but will be excluded from revenue and profit calculations.`}
        confirmLabel="Void Transaction"
        variant="warning"
      />

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Transaction Permanently?"
        message={`Are you sure you want to permanently delete "${deleteTarget?.description}"? This action cannot be undone.`}
        confirmLabel="Delete Permanently"
        variant="danger"
      />
    </div>
  );
}
