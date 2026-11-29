"use client";

import React, { useState, useEffect } from "react";
import { DataRepository } from "@/services/dataRepository";
import { fxEngine } from "@/services/currencyEngine";
import { Destination, CurrencyCode } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  Plane,
  Plus,
  PiggyBank,
  Compass,
  CheckCircle2,
  Calendar,
  MapPin,
  Sparkles,
  Search,
  Filter,
  DollarSign,
  TrendingUp,
  Clock,
  ArrowRight,
  Globe,
  Edit2,
  Trash2,
  Archive,
} from "lucide-react";
import { CreateEditModal } from "@/components/ui/CreateEditModal";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";
import { RecordActionMenu } from "@/components/ui/RecordActionMenu";
import { FormField } from "@/components/ui/FormField";
import { EmptyState } from "@/components/ui/EmptyState";

const DESTINATION_STATUSES: { id: Destination["status"]; label: string }[] = [
  { id: "wishlist", label: "Wishlist" },
  { id: "planned", label: "Planned" },
  { id: "booked", label: "Booked" },
  { id: "completed", label: "Completed" },
];

export default function TravelExperiencesPage() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showArchived, setShowArchived] = useState(false);

  // Modals & Dialogs
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDest, setEditingDest] = useState<Destination | null>(null);
  const [viewingDest, setViewingDest] = useState<Destination | null>(null);
  const [deletingDest, setDeletingDest] = useState<Destination | null>(null);

  // Form State
  const [form, setForm] = useState({
    country: "Brazil",
    city: "Florianópolis",
    budget: "3500",
    saved: "1000",
    currency: "USD" as CurrencyCode,
    plannedDate: "2027-02-15",
    priority: "high" as Destination["priority"],
    status: "planned" as Destination["status"],
    notes: "Annual family visit and coastal retreat",
  });

  useEffect(() => {
    refreshData();
    const unsubscribe = DataRepository.subscribeToDataChanges(() => {
      refreshData();
    });
    return () => unsubscribe();
  }, [showArchived]);

  const refreshData = () => {
    setDestinations(DataRepository.getDestinations(showArchived));
  };

  const handleOpenNew = () => {
    setEditingDest(null);
    setForm({
      country: "",
      city: "",
      budget: "3500",
      saved: "0",
      currency: "USD",
      plannedDate: new Date().toISOString().split("T")[0],
      priority: "high",
      status: "wishlist",
      notes: "",
    });
    setIsModalOpen(true);
  };

  const handleEdit = (dest: Destination) => {
    setEditingDest(dest);
    setForm({
      country: dest.country,
      city: dest.city,
      budget: String(dest.estimatedTravelBudget),
      saved: String(dest.amountSaved),
      currency: dest.currency,
      plannedDate: dest.plannedTravelDate || new Date().toISOString().split("T")[0],
      priority: dest.priority,
      status: dest.status,
      notes: dest.notes || "",
    });
    setIsModalOpen(true);
  };

  const handleSaveDestination = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.country.trim() || !form.city.trim()) return;

    if (editingDest) {
      DataRepository.updateDestination(editingDest.id, {
        country: form.country.trim(),
        city: form.city.trim(),
        estimatedTravelBudget: parseFloat(form.budget) || 0,
        amountSaved: parseFloat(form.saved) || 0,
        currency: form.currency,
        plannedTravelDate: form.plannedDate,
        priority: form.priority,
        status: form.status,
        notes: form.notes.trim(),
      });
    } else {
      const newDest: Destination = {
        id: `dest-${Date.now()}`,
        country: form.country.trim(),
        city: form.city.trim(),
        priority: form.priority,
        estimatedTravelBudget: parseFloat(form.budget) || 0,
        actualCost: 0,
        amountSaved: parseFloat(form.saved) || 0,
        currency: form.currency,
        plannedTravelDate: form.plannedDate,
        status: form.status,
        notes: form.notes.trim(),
        isArchived: false,
      };
      DataRepository.addDestination(newDest);
    }

    setIsModalOpen(false);
    refreshData();
  };

  const handleArchive = (dest: Destination) => {
    if (dest.isArchived) {
      DataRepository.restoreDestination(dest.id);
    } else {
      DataRepository.archiveDestination(dest.id);
    }
    refreshData();
  };

  const handleConfirmDelete = () => {
    if (!deletingDest) return;
    DataRepository.deleteDestination(deletingDest.id);
    setDeletingDest(null);
    refreshData();
  };

  const filteredDestinations = destinations.filter((d) => {
    const matchesSearch =
      d.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.notes?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || d.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const activeDestinations = destinations.filter((d) => !d.isArchived);
  const totalBudgetUSD = activeDestinations.reduce((acc, d) => {
    const conv = fxEngine.convertToUsdSync(d.estimatedTravelBudget, d.currency || "USD");
    return acc + (conv ? conv.convertedAmount : d.estimatedTravelBudget);
  }, 0);
  const totalSavedUSD = activeDestinations.reduce((acc, d) => {
    const conv = fxEngine.convertToUsdSync(d.amountSaved, d.currency || "USD");
    return acc + (conv ? conv.convertedAmount : d.amountSaved);
  }, 0);
  const totalRemainingUSD = Math.max(0, totalBudgetUSD - totalSavedUSD);
  const fundingPercent = totalBudgetUSD > 0 ? Math.round((totalSavedUSD / totalBudgetUSD) * 100) : 0;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-accent uppercase tracking-wider mb-1">
            <Plane size={15} />
            <span>Module 05 • Travel & Experiences</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-primary tracking-tight">
            Geographical Freedom & Travel
          </h1>
          <p className="text-xs sm:text-sm text-ink-secondary mt-1">
            Wishlist destinations, annual Brazil family journey, and dedicated experience savings.
          </p>
        </div>

        <button
          onClick={handleOpenNew}
          className="px-4 py-2.5 rounded-xl bg-primary text-white font-semibold text-xs tracking-wide hover:bg-primary-dark transition shadow-card flex items-center space-x-2 self-start md:self-auto"
        >
          <Plus size={16} className="text-accent" />
          <span>Add Destination</span>
        </button>
      </div>

      {/* Overview Cards (Responsive: 1 col mobile, 2 col tablet/iPad, 3 col desktop) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
        <div className="bg-surface rounded-2xl p-5 sm:p-6 border border-ink-subtle shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-2">
              <span>Total Travel Budget</span>
              <Plane size={16} className="text-primary" />
            </div>
            <div className="text-2xl sm:text-3xl font-serif font-bold text-primary truncate tracking-tight">
              {formatCurrency(totalBudgetUSD, "USD")}
            </div>
          </div>
          <div className="text-xs text-ink-secondary mt-3 pt-2.5 border-t border-ink-subtle/50">
            Across {activeDestinations.length} global journeys
          </div>
        </div>

        <div className="bg-surface rounded-2xl p-5 sm:p-6 border border-ink-subtle shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-2">
              <span>Saved in Travel Reserve</span>
              <PiggyBank size={16} className="text-accent" />
            </div>
            <div className="text-2xl sm:text-3xl font-serif font-bold text-accent-dark truncate tracking-tight">
              {formatCurrency(totalSavedUSD, "USD")}
            </div>
          </div>
          <div className="text-xs text-ink-secondary mt-3 pt-2.5 border-t border-ink-subtle/50">
            Allocated from personal savings deposits
          </div>
        </div>

        <div className="bg-surface rounded-2xl p-5 sm:p-6 border border-ink-subtle shadow-card flex flex-col justify-between sm:col-span-2 xl:col-span-1">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-2">
              <span>Funding Progress</span>
              <Sparkles size={16} className="text-accent" />
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-2xl sm:text-3xl font-serif font-bold text-primary">{fundingPercent}%</span>
              <span className="text-xs text-ink-secondary">
                (${totalRemainingUSD.toLocaleString()} remaining to fund)
              </span>
            </div>
          </div>
          <div className="w-full bg-background rounded-full h-2 overflow-hidden border border-ink-subtle mt-3">
            <div
              className="bg-accent h-full transition-all duration-300 rounded-full"
              style={{ width: `${Math.min(100, fundingPercent)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Controls: Search, Filter, Archive Toggle */}
      <div className="bg-surface rounded-2xl p-4 border border-ink-subtle shadow-card flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-secondary" />
            <input
              type="text"
              placeholder="Search destinations by country, city, notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-ink-subtle bg-background text-ink-main focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Filter size={14} className="text-ink-secondary flex-shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="p-2 text-xs rounded-xl border border-ink-subtle bg-background text-ink-main focus:outline-none font-medium"
            >
              <option value="all">All Statuses</option>
              {DESTINATION_STATUSES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end space-x-3">
          <label className="flex items-center space-x-2 text-xs text-ink-secondary cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => setShowArchived(e.target.checked)}
              className="rounded border-ink-subtle text-primary focus:ring-primary"
            />
            <span>Show Archived</span>
          </label>
        </div>
      </div>

      {/* Destination Cards Grid (Responsive: 1 col mobile, 2 col tablet/iPad, 3 col desktop) */}
      {filteredDestinations.length === 0 ? (
        <EmptyState
          title="No destinations found"
          description="Add a destination to your travel roadmap or adjust your search filter."
          actionLabel="Add Destination"
          onAction={handleOpenNew}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredDestinations.map((d) => {
            const fundedRatio =
              d.estimatedTravelBudget > 0
                ? Math.min(100, Math.round((d.amountSaved / d.estimatedTravelBudget) * 100))
                : 0;
            const remaining = Math.max(0, d.estimatedTravelBudget - d.amountSaved);

            return (
              <div
                key={d.id}
                className={`bg-surface rounded-2xl p-5 sm:p-6 border border-ink-subtle shadow-card flex flex-col justify-between transition ${
                  d.isArchived ? "opacity-60 bg-background/30" : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3 gap-2">
                    <span className="text-xs font-semibold text-accent-dark uppercase tracking-wider flex items-center space-x-1 truncate">
                      <MapPin size={13} className="flex-shrink-0" />
                      <span className="truncate">{d.country}</span>
                    </span>
                    <div className="flex items-center space-x-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          d.status === "planned"
                            ? "bg-accent-subtle text-accent-dark border border-accent/30"
                            : d.status === "booked"
                            ? "bg-status-success/10 text-status-success border border-status-success/20"
                            : "bg-background text-ink-secondary border border-ink-subtle"
                        }`}
                      >
                        {d.status}
                      </span>
                      <RecordActionMenu
                        onView={() => setViewingDest(d)}
                        onEdit={() => handleEdit(d)}
                        onArchive={() => handleArchive(d)}
                        onDelete={() => setDeletingDest(d)}
                        isArchived={d.isArchived}
                      />
                    </div>
                  </div>

                  <h3 className="font-serif font-bold text-primary text-xl mb-1 leading-snug">{d.city}</h3>
                  <p className="text-xs text-ink-secondary mb-4 leading-relaxed line-clamp-2">
                    {d.notes || "Experience and exploration journey."}
                  </p>

                  <div className="space-y-2 p-3 sm:p-3.5 rounded-xl bg-background border border-ink-subtle/80 text-xs mb-4">
                    <div className="flex justify-between items-baseline gap-2">
                      <span className="text-ink-secondary">Savings / Reserved:</span>
                      <span className="font-bold font-mono text-primary whitespace-nowrap text-xs sm:text-sm">
                        {formatCurrency(d.amountSaved, d.currency)} / {formatCurrency(d.estimatedTravelBudget, d.currency)}
                      </span>
                    </div>

                    <div className="w-full bg-surface rounded-full h-1.5 overflow-hidden border border-ink-subtle/70">
                      <div
                        className="bg-primary h-full rounded-full transition-all duration-300"
                        style={{ width: `${fundedRatio}%` }}
                      />
                    </div>

                    <div className="flex justify-between items-center text-[11px] text-ink-secondary pt-0.5">
                      <span>{fundedRatio}% funded</span>
                      <span>Remaining: {formatCurrency(remaining, d.currency)}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-ink-subtle flex items-center justify-between text-xs text-ink-secondary">
                  <span className="flex items-center space-x-1.5">
                    <Calendar size={13} />
                    <span>Planned: {formatDate(d.plannedTravelDate)}</span>
                  </span>
                  <span className="font-semibold uppercase tracking-wider text-[10px] text-accent-dark">
                    Priority: {d.priority}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE / EDIT DESTINATION MODAL */}
      <CreateEditModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingDest ? "Edit Travel Destination" : "Add Travel Destination"}
        subtitle="Manage destination budget, planned dates, savings and notes."
      >
        <form onSubmit={handleSaveDestination} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <FormField label="Country" required>
              <input
                type="text"
                required
                placeholder="e.g. Brazil"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
              />
            </FormField>

            <FormField label="City / Region" required>
              <input
                type="text"
                required
                placeholder="e.g. Florianópolis & Rio de Janeiro"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <FormField label="Estimated Budget" required>
              <input
                type="number"
                step="0.01"
                required
                value={form.budget}
                onChange={(e) => setForm({ ...form, budget: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-mono font-bold text-ink-main focus:outline-none"
              />
            </FormField>

            <FormField label="Amount Saved so far">
              <input
                type="number"
                step="0.01"
                value={form.saved}
                onChange={(e) => setForm({ ...form, saved: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-mono text-ink-main focus:outline-none"
              />
            </FormField>

            <FormField label="Currency" required>
              <select
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value as CurrencyCode })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-bold text-ink-main focus:outline-none"
              >
                <option value="USD">USD ($)</option>
                <option value="GBP">GBP (£)</option>
                <option value="THB">THB (฿)</option>
              </select>
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <FormField label="Planned Travel Date" required>
              <input
                type="date"
                required
                value={form.plannedDate}
                onChange={(e) => setForm({ ...form, plannedDate: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
              />
            </FormField>

            <FormField label="Priority" required>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value as Destination["priority"] })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-bold text-ink-main focus:outline-none"
              >
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </FormField>

            <FormField label="Status" required>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as Destination["status"] })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-bold text-ink-main focus:outline-none"
              >
                {DESTINATION_STATUSES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <FormField label="Purpose & Notes">
            <textarea
              rows={2}
              placeholder="Family reunion, culinary immersion, autumn season..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
            />
          </FormField>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-ink-subtle">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-ink-secondary hover:text-ink-main transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-dark transition shadow-card"
            >
              {editingDest ? "Save Destination" : "Add Destination"}
            </button>
          </div>
        </form>
      </CreateEditModal>

      {/* VIEW DETAILS MODAL */}
      {viewingDest && (
        <CreateEditModal
          isOpen={!!viewingDest}
          onClose={() => setViewingDest(null)}
          title={`${viewingDest.city}, ${viewingDest.country}`}
          subtitle="Travel Journey File & Savings Status"
        >
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-3.5 bg-background rounded-xl border border-ink-subtle">
              <div>
                <span className="text-ink-secondary block mb-0.5">Budget:</span>
                <span className="font-bold font-mono text-primary text-sm">
                  {formatCurrency(viewingDest.estimatedTravelBudget, viewingDest.currency)}
                </span>
              </div>
              <div>
                <span className="text-ink-secondary block mb-0.5">Saved so far:</span>
                <span className="font-bold font-mono text-accent-dark text-sm">
                  {formatCurrency(viewingDest.amountSaved, viewingDest.currency)}
                </span>
              </div>
              <div>
                <span className="text-ink-secondary block mb-0.5">Planned Date:</span>
                <span className="font-semibold text-primary">{formatDate(viewingDest.plannedTravelDate)}</span>
              </div>
              <div>
                <span className="text-ink-secondary block mb-0.5">Status:</span>
                <span className="font-semibold uppercase text-primary">{viewingDest.status}</span>
              </div>
            </div>

            {viewingDest.notes && (
              <div className="p-3 bg-surface rounded-xl border border-ink-subtle">
                <span className="text-ink-secondary block mb-1 font-semibold uppercase text-[10px]">
                  Journey Notes:
                </span>
                <p className="text-ink-main italic leading-relaxed">"{viewingDest.notes}"</p>
              </div>
            )}

            <div className="flex justify-end pt-3 border-t border-ink-subtle">
              <button
                type="button"
                onClick={() => {
                  const d = viewingDest;
                  setViewingDest(null);
                  handleEdit(d);
                }}
                className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-dark transition"
              >
                Edit Destination
              </button>
            </div>
          </div>
        </CreateEditModal>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      <ConfirmationDialog
        isOpen={!!deletingDest}
        onClose={() => setDeletingDest(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Travel Destination?"
        description={`Are you sure you want to delete ${deletingDest?.city}, ${deletingDest?.country}?`}
        confirmLabel="Delete Destination"
        variant="danger"
      />
    </div>
  );
}
