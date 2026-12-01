"use client";

import React, { useState, useEffect, useMemo } from "react";
import { DataRepository, subscribeToDataChanges } from "@/services/dataRepository";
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
  calculatePersonalPeriodMetrics,
  formatYearMonthLabel,
  getCurrentYearMonth,
  getStoredFinancePeriod,
  matchesFinancialPeriod,
  setStoredFinancePeriod,
} from "@/services/financialPeriod";

export default function PersonalFinancePage() {
  const [transactions, setTransactions] = useState<PersonalTransaction[]>([]);
  const [transfers, setTransfers] = useState<InternalTransfer[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<string>(getCurrentYearMonth);

  // Filtering
  const [searchQuery, setSearchQuery] = useState("");
  const [txTypeFilter, setTxTypeFilter] = useState("all");

  // Transaction Modal State
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<PersonalTransaction | null>(null);

  // Transfer Modal State
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [editingTransfer, setEditingTransfer] = useState<InternalTransfer | null>(null);

  // Personal Transaction Form
  const [txType, setTxType] = useState<"income" | "expense" | "savings_deposit">("expense");
  const [category, setCategory] = useState("living_costs");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState<number | "">("");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [manualRate, setManualRate] = useState<number | "">("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");

  // Transfer Form State
  const [transferAmount, setTransferAmount] = useState<number | "">("");
  const [transferCurrency, setTransferCurrency] = useState<CurrencyCode>("USD");
  const [transferManualRate, setTransferManualRate] = useState<number | "">("");
  const [transferNotes, setTransferNotes] = useState("Owner draw from business net profit");
  const [transferDate, setTransferDate] = useState(new Date().toISOString().split("T")[0]);

  // Action Dialogs
  const [voidTxTarget, setVoidTxTarget] = useState<PersonalTransaction | null>(null);
  const [deleteTxTarget, setDeleteTxTarget] = useState<PersonalTransaction | null>(null);
  const [cancelTransferTarget, setCancelTransferTarget] = useState<InternalTransfer | null>(null);
  const [deleteTransferTarget, setDeleteTransferTarget] = useState<InternalTransfer | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSelectedPeriod(getStoredFinancePeriod());
    refreshData();
    const unsubscribe = subscribeToDataChanges(refreshData);
    return () => unsubscribe();
  }, []);

  const refreshData = () => {
    setTransactions(DataRepository.getPersonalTransactions(true));
    setTransfers(DataRepository.getTransfers(true));
  };

  const handlePeriodChange = (period: string) => {
    setSelectedPeriod(period);
    setStoredFinancePeriod(period);
  };

  const openCreateTxModal = () => {
    setEditingTx(null);
    resetTxForm();
    setIsTxModalOpen(true);
  };

  const openEditTxModal = (tx: PersonalTransaction) => {
    setEditingTx(tx);
    setTxType(tx.type);
    setCategory(tx.category);
    setDescription(tx.description);
    setAmount(tx.originalAmount);
    setCurrency(tx.originalCurrency);
    setManualRate(tx.exchangeRateApplied || "");
    setDate(tx.transactionDate);
    setNotes(tx.notes || "");
    setError(null);
    setIsTxModalOpen(true);
  };

  const openCreateTransferModal = () => {
    setEditingTransfer(null);
    setTransferAmount("");
    setTransferCurrency("USD");
    setTransferManualRate("");
    setTransferNotes("Owner draw from business net profit");
    setTransferDate(new Date().toISOString().split("T")[0]);
    setError(null);
    setIsTransferModalOpen(true);
  };

  const openEditTransferModal = (trf: InternalTransfer) => {
    setEditingTransfer(trf);
    setTransferAmount(trf.originalAmount);
    setTransferCurrency(trf.originalCurrency);
    setTransferManualRate(trf.exchangeRateApplied || "");
    setTransferNotes(trf.notes || "");
    setTransferDate(trf.transferDate);
    setError(null);
    setIsTransferModalOpen(true);
  };

  const handleSavePersonalTransaction = async (e: React.FormEvent) => {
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
      let exchangeRateApplied: number;
      let convertedAmount: number;
      let exchangeRateSource: string;
      let exchangeRateRetrievalDate: string;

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
        DataRepository.updatePersonalTransaction(editingTx.id, {
          transactionDate: date,
          type: txType,
          category: category as any,
          description: description.trim(),
          originalAmount: Number(amount),
          originalCurrency: currency,
          exchangeRateApplied,
          convertedUsdAmount: convertedAmount,
          exchangeRateSource,
          exchangeRateRetrievalDate,
          notes: notes.trim(),
        });
      } else {
        const newTx: PersonalTransaction = {
          id: `ptx-${Date.now()}`,
          transactionDate: date,
          type: txType,
          category: category as any,
          description: description.trim(),
          originalAmount: Number(amount),
          originalCurrency: currency,
          exchangeRateApplied,
          convertedUsdAmount: convertedAmount,
          exchangeRateSource,
          exchangeRateRetrievalDate,
          notes: notes.trim(),
          isVoided: false,
        };
        DataRepository.addPersonalTransaction(newTx);
      }

      setIsTxModalOpen(false);
      resetTxForm();
    } catch (err: any) {
      setError(err.message || "Failed to process transaction.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveTransfer = async (e: React.FormEvent) => {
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

      if (editingTransfer) {
        DataRepository.updateTransfer(editingTransfer.id, {
          transferDate,
          originalAmount: Number(transferAmount),
          originalCurrency: transferCurrency,
          exchangeRateApplied: conv.exchangeRateApplied,
          convertedUsdAmount: conv.convertedAmount,
          notes: transferNotes.trim(),
        });
      } else {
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
          isCancelled: false,
        };
        DataRepository.recordTransfer(newTransfer);
      }

      setIsTransferModalOpen(false);
      setTransferAmount("");
    } catch (err: any) {
      setError(err.message || "Failed to record internal transfer.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmVoidTx = () => {
    if (voidTxTarget) {
      DataRepository.voidPersonalTransaction(voidTxTarget.id);
      setVoidTxTarget(null);
    }
  };

  const handleConfirmDeleteTx = () => {
    if (deleteTxTarget) {
      DataRepository.deletePersonalTransaction(deleteTxTarget.id);
      setDeleteTxTarget(null);
    }
  };

  const handleConfirmCancelTransfer = () => {
    if (cancelTransferTarget) {
      DataRepository.cancelTransfer(cancelTransferTarget.id);
      setCancelTransferTarget(null);
    }
  };

  const handleConfirmDeleteTransfer = () => {
    if (deleteTransferTarget) {
      DataRepository.deleteTransfer(deleteTransferTarget.id);
      setDeleteTransferTarget(null);
    }
  };

  const resetTxForm = () => {
    setTxType("expense");
    setCategory("living_costs");
    setDescription("");
    setAmount("");
    setCurrency("USD");
    setManualRate("");
    setDate(new Date().toISOString().split("T")[0]);
    setNotes("");
    setError(null);
  };

  const periodOptions = useMemo(() => {
    const allDates = [
      ...transactions.map((t) => t.transactionDate),
      ...transfers.map((trf) => trf.transferDate),
    ];
    return buildFinancialPeriodOptions(allDates);
  }, [transactions, transfers]);

  const periodMetrics = useMemo(
    () => calculatePersonalPeriodMetrics(transactions, transfers, selectedPeriod),
    [transactions, transfers, selectedPeriod]
  );

  const filteredTransfers = useMemo(() => {
    return transfers.filter((trf) => matchesFinancialPeriod(trf.transferDate, selectedPeriod));
  }, [transfers, selectedPeriod]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const matchesPeriod = matchesFinancialPeriod(tx.transactionDate, selectedPeriod);
      const matchesSearch = tx.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = txTypeFilter === "all" || tx.type === txTypeFilter;
      return matchesPeriod && matchesSearch && matchesType;
    });
  }, [transactions, selectedPeriod, searchQuery, txTypeFilter]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={openCreateTransferModal}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl border border-accent text-accent-dark bg-accent-subtle/70 font-semibold text-xs tracking-wide hover:bg-accent-subtle transition shadow-card"
          >
            <ArrowRightLeft size={16} />
            <span>Transfer from Business</span>
          </button>
          <button
            onClick={openCreateTxModal}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-primary text-white font-semibold text-xs tracking-wide hover:bg-primary-dark transition shadow-card"
          >
            <Plus size={16} className="text-accent" />
            <span>Add Personal Record</span>
          </button>
        </div>
      </div>

      {/* Monthly Period Selector */}
      <FinancialPeriodSelector
        selectedPeriod={selectedPeriod}
        onChange={handlePeriodChange}
        options={periodOptions}
      />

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
              {formatCurrency(periodMetrics.personalIncome, "USD")}
            </div>
          </div>
          <div className="text-[11px] text-ink-secondary mt-2 pt-2 border-t border-ink-subtle/50">
            {formatCurrency(periodMetrics.totalTransferredToPersonal, "USD")} from business draw ({formatYearMonthLabel(selectedPeriod)})
          </div>
        </div>

        <div className="bg-surface rounded-2xl p-5 border border-ink-subtle shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-2">
              <span>Living Expenses</span>
              <TrendingDown size={16} className="text-status-danger" />
            </div>
            <div className="text-xl sm:text-2xl font-serif font-bold text-ink-main truncate">
              {formatCurrency(periodMetrics.livingExpenses, "USD")}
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
              {formatCurrency(periodMetrics.savingsReserves, "USD")}
            </div>
          </div>
          <div className="text-[11px] text-ink-secondary mt-2 pt-2 border-t border-ink-subtle/50">
            Dedicated travel & emergency runway (non-income)
          </div>
        </div>

        <div className="bg-surface rounded-2xl p-5 border border-accent/40 shadow-card bg-gradient-to-br from-surface to-accent-subtle/40 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-primary mb-2">
              <span>Monthly Net</span>
              <span className="font-mono text-[10px] bg-accent/20 text-accent-dark px-2 py-0.5 rounded-full font-bold shrink-0">
                {periodMetrics.targetProgressPercent}% of Goal
              </span>
            </div>
            <div className="text-xl sm:text-2xl font-serif font-bold text-primary truncate">
              {formatCurrency(periodMetrics.monthlyNet, "USD")}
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
          <button
            onClick={openCreateTransferModal}
            className="text-xs font-semibold text-accent hover:underline"
          >
            + New Transfer
          </button>
        </div>

        {filteredTransfers.length === 0 ? (
          <EmptyState
            title="No Internal Transfers in Selected Period"
            description="No business-to-personal transfers match the selected reporting period."
            actionLabel="Transfer from Business"
            onAction={openCreateTransferModal}
          />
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
                  <th className="py-3 px-4 text-right">FX Rate</th>
                  <th className="py-3 px-4 text-right">USD Transferred</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-subtle/60 text-ink-main">
                {filteredTransfers.map((trf) => (
                  <tr
                    key={trf.id}
                    className={`hover:bg-background/50 transition ${
                      trf.isCancelled ? "opacity-45 bg-background/30 line-through" : ""
                    }`}
                  >
                    <td className="py-3.5 px-4 font-mono text-[11px] text-ink-secondary whitespace-nowrap">
                      {formatDate(trf.transferDate)}
                    </td>
                    <td className="py-3.5 px-4 capitalize font-semibold text-primary">
                      {trf.sourceEnvironment}
                    </td>
                    <td className="py-3.5 px-4 capitalize font-semibold text-accent-dark">
                      {trf.destinationEnvironment}
                    </td>
                    <td className="py-3.5 px-4 text-ink-secondary">
                      <div className="flex items-center space-x-1.5">
                        <span>{trf.notes || "—"}</span>
                        {trf.isCancelled && (
                          <span className="no-underline px-1.5 py-0.5 rounded text-[9px] bg-status-danger/10 text-status-danger font-bold uppercase border border-status-danger/25">
                            Reversed
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-medium whitespace-nowrap">
                      {formatCurrency(trf.originalAmount, trf.originalCurrency)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-[11px] text-ink-secondary whitespace-nowrap">
                      {trf.exchangeRateApplied === 1.0
                        ? "1.0000"
                        : trf.exchangeRateApplied.toFixed(4)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-primary whitespace-nowrap">
                      {formatCurrency(trf.convertedUsdAmount, "USD")}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <RecordActionMenu
                        onEdit={() => openEditTransferModal(trf)}
                        onVoid={!trf.isCancelled ? () => setCancelTransferTarget(trf) : undefined}
                        onDelete={() => setDeleteTransferTarget(trf)}
                      />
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
        <div className="p-5 border-b border-ink-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif font-bold text-primary text-base">
              Personal Cashflow & Expense Ledger
            </h2>
            <p className="text-xs text-ink-secondary">{filteredTransactions.length} records</p>
          </div>

          <div className="flex items-center gap-2.5 text-xs">
            <div className="relative min-w-[150px]">
              <Search size={14} className="absolute left-3 top-2.5 text-ink-secondary" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-ink-subtle bg-background text-xs"
              />
            </div>

            <select
              value={txTypeFilter}
              onChange={(e) => setTxTypeFilter(e.target.value)}
              className="p-1.5 px-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main font-medium"
            >
              <option value="all">All Types</option>
              <option value="expense">Expenses Only</option>
              <option value="savings_deposit">Savings Deposits</option>
              <option value="income">Income Only</option>
            </select>
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <EmptyState
            title="No Personal Records in Selected Period"
            description="No personal income, expenses, or savings deposits match the selected reporting period and filters."
            actionLabel="Add Personal Record"
            onAction={openCreateTxModal}
          />
        ) : (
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
                        {tx.isInternalTransfer && (
                          <span className="no-underline px-1.5 py-0.5 rounded text-[9px] bg-accent-subtle text-accent-dark font-semibold border border-accent/30">
                            Transfer
                          </span>
                        )}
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
                    <td className="py-3.5 px-4 text-right font-medium whitespace-nowrap">
                      {formatCurrency(tx.originalAmount, tx.originalCurrency)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-[11px] text-ink-secondary whitespace-nowrap">
                      {tx.exchangeRateApplied === 1.0
                        ? "1.0000"
                        : `${tx.exchangeRateApplied.toFixed(4)}`}
                    </td>
                    <td
                      className={`py-3.5 px-4 text-right font-bold whitespace-nowrap ${
                        tx.type === "income"
                          ? "text-status-success"
                          : tx.type === "savings_deposit"
                          ? "text-accent"
                          : "text-status-danger"
                      }`}
                    >
                      {tx.type === "income" ? "+" : "-"}
                      {formatCurrency(tx.convertedUsdAmount, "USD")}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <RecordActionMenu
                        onEdit={() => openEditTxModal(tx)}
                        onVoid={!tx.isVoided ? () => setVoidTxTarget(tx) : undefined}
                        onDelete={() => setDeleteTxTarget(tx)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Record / Edit Personal Tx Modal */}
      <CreateEditModal
        isOpen={isTxModalOpen}
        onClose={() => setIsTxModalOpen(false)}
        title={editingTx ? "Edit Personal Transaction" : "Add Personal Transaction"}
        subtitle="Record living costs, personal savings deposit, or independent income."
        maxWidth="lg"
      >
        {error && (
          <div className="p-3 mb-4 rounded-xl bg-status-danger/10 border border-status-danger/25 text-xs text-status-danger font-medium flex items-center space-x-2">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSavePersonalTransaction} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Transaction Type" required>
              <select
                value={txType}
                onChange={(e) => setTxType(e.target.value as any)}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
              >
                <option value="expense">Living Expense</option>
                <option value="savings_deposit">Savings / Reserve Deposit</option>
                <option value="income">Direct Personal Income</option>
              </select>
            </FormField>

            <FormField label="Category" required>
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
            </FormField>
          </div>

          <FormField label="Description" required>
            <input
              type="text"
              required
              placeholder="e.g. Monthly rent, gym membership, or groceries"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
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

          <FormField label="Notes">
            <textarea
              rows={2}
              placeholder="Optional personal notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
            />
          </FormField>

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
              {submitting ? "Processing..." : editingTx ? "Save Changes" : "Save Record"}
            </button>
          </div>
        </form>
      </CreateEditModal>

      {/* Internal Transfer Modal */}
      <CreateEditModal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        title={editingTransfer ? "Edit Internal Business Draw" : "Record Internal Business Draw"}
        subtitle="Transfer profit from Business Finance to Personal Finance without inflating consolidated revenues."
        maxWidth="lg"
      >
        {error && (
          <div className="p-3 mb-4 rounded-xl bg-status-danger/10 border border-status-danger/25 text-xs text-status-danger font-medium flex items-center space-x-2">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSaveTransfer} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Transfer Amount" required>
              <input
                type="number"
                step="0.01"
                required
                placeholder="0.00"
                value={transferAmount}
                onChange={(e) => setTransferAmount(e.target.value === "" ? "" : Number(e.target.value))}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main font-mono"
              />
            </FormField>

            <FormField label="Currency" required>
              <select
                value={transferCurrency}
                onChange={(e) => setTransferCurrency(e.target.value as CurrencyCode)}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main font-bold"
              >
                <option value="USD">USD ($)</option>
                <option value="GBP">GBP (£)</option>
                <option value="THB">THB (฿)</option>
              </select>
            </FormField>
          </div>

          {transferCurrency !== "USD" && (
            <div className="p-3 rounded-xl bg-accent-subtle/60 border border-accent/25">
              <FormField label="Manual FX Rate Override">
                <input
                  type="number"
                  step="0.000001"
                  placeholder={`System rate: ${transferCurrency === "GBP" ? "1.285" : "0.029"}`}
                  value={transferManualRate}
                  onChange={(e) => setTransferManualRate(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full p-2 rounded-lg border border-accent/30 bg-surface text-ink-main font-mono text-xs"
                />
              </FormField>
            </div>
          )}

          <FormField label="Transfer Notes" required>
            <input
              type="text"
              required
              value={transferNotes}
              onChange={(e) => setTransferNotes(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
            />
          </FormField>

          <FormField label="Transfer Date" required>
            <input
              type="date"
              required
              value={transferDate}
              onChange={(e) => setTransferDate(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
            />
          </FormField>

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
              {submitting ? "Processing..." : editingTransfer ? "Save Changes" : "Execute Internal Draw"}
            </button>
          </div>
        </form>
      </CreateEditModal>

      {/* Confirmation Dialogs */}
      <ConfirmationDialog
        isOpen={Boolean(voidTxTarget)}
        onClose={() => setVoidTxTarget(null)}
        onConfirm={handleConfirmVoidTx}
        title="Void Personal Transaction?"
        message={`Are you sure you want to void "${voidTxTarget?.description}"? It will remain in your history but will be excluded from expense and net income calculations.`}
        confirmLabel="Void Record"
        variant="warning"
      />

      <ConfirmationDialog
        isOpen={Boolean(deleteTxTarget)}
        onClose={() => setDeleteTxTarget(null)}
        onConfirm={handleConfirmDeleteTx}
        title="Delete Transaction Permanently?"
        message={`Are you sure you want to permanently delete "${deleteTxTarget?.description}"? This action cannot be undone.`}
        confirmLabel="Delete Permanently"
        variant="danger"
      />

      <ConfirmationDialog
        isOpen={Boolean(cancelTransferTarget)}
        onClose={() => setCancelTransferTarget(null)}
        onConfirm={handleConfirmCancelTransfer}
        title="Reverse Internal Transfer?"
        message="Reversing this transfer will cancel the owner draw and atomically void the corresponding personal income record without double-counting."
        confirmLabel="Reverse Transfer"
        variant="warning"
      />

      <ConfirmationDialog
        isOpen={Boolean(deleteTransferTarget)}
        onClose={() => setDeleteTransferTarget(null)}
        onConfirm={handleConfirmDeleteTransfer}
        title="Delete Transfer Permanently?"
        message="Deleting this transfer record will permanently remove both the transfer and its matched personal transaction from both ledgers."
        confirmLabel="Delete Permanently"
        variant="danger"
      />
    </div>
  );
}
