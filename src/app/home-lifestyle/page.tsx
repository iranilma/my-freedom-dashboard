"use client";

import React, { useState, useEffect } from "react";
import { DataRepository } from "@/services/dataRepository";
import { HomeOption, CurrencyCode } from "@/types";
import { formatCurrency } from "@/lib/utils";
import {
  Home,
  Plus,
  Compass,
  Sun,
  ShieldCheck,
  CheckCircle,
  Sparkles,
  MapPin,
  TrendingDown,
  Search,
  Filter,
  Edit2,
  Trash2,
  Archive,
  Globe,
  Wifi,
  DollarSign,
} from "lucide-react";
import { CreateEditModal } from "@/components/ui/CreateEditModal";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";
import { RecordActionMenu } from "@/components/ui/RecordActionMenu";
import { FormField } from "@/components/ui/FormField";
import { EmptyState } from "@/components/ui/EmptyState";

const COMPARISON_STATUSES: { id: HomeOption["comparisonStatus"]; label: string }[] = [
  { id: "top_choice", label: "Top Choice" },
  { id: "exploring", label: "Exploring" },
  { id: "archived", label: "Archived" },
];

export default function HomeLifestylePage() {
  const [homes, setHomes] = useState<HomeOption[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showArchived, setShowArchived] = useState(false);

  // Modals & Dialogs
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHome, setEditingHome] = useState<HomeOption | null>(null);
  const [viewingHome, setViewingHome] = useState<HomeOption | null>(null);
  const [deletingHome, setDeletingHome] = useState<HomeOption | null>(null);

  // Form State
  const [form, setForm] = useState({
    city: "",
    country: "",
    climate: "Subtropical / Warm Summer",
    cost: "1800",
    currency: "USD" as CurrencyCode,
    environment: "coastal",
    lifestyleDescription: "",
    status: "exploring" as HomeOption["comparisonStatus"],
    housingPreferences: "",
    internetInfrastructure: "High Speed Fiber (500+ Mbps)",
    notes: "",
  });

  useEffect(() => {
    refreshData();
    const unsubscribe = DataRepository.subscribeToDataChanges(() => {
      refreshData();
    });
    return () => unsubscribe();
  }, [showArchived]);

  const refreshData = () => {
    setHomes(DataRepository.getHomeOptions(showArchived));
  };

  const handleOpenNew = () => {
    setEditingHome(null);
    setForm({
      city: "",
      country: "",
      climate: "Subtropical / Warm Summer",
      cost: "1800",
      currency: "USD",
      environment: "coastal",
      lifestyleDescription: "",
      status: "exploring",
      housingPreferences: "Modern 2-bed apartment with sea view",
      internetInfrastructure: "High Speed Fiber (500+ Mbps)",
      notes: "",
    });
    setIsModalOpen(true);
  };

  const handleEdit = (home: HomeOption) => {
    setEditingHome(home);
    setForm({
      city: home.city,
      country: home.country,
      climate: home.climatePreference,
      cost: String(home.estimatedMonthlyLivingCost),
      currency: home.currency,
      environment: home.preferredEnvironment,
      lifestyleDescription: home.lifestyleDescription,
      status: home.comparisonStatus,
      housingPreferences: home.housingPreferences || "",
      internetInfrastructure: home.internetInfrastructure || "High Speed Fiber",
      notes: home.notes || "",
    });
    setIsModalOpen(true);
  };

  const handleSaveHome = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.city.trim() || !form.country.trim()) return;

    if (editingHome) {
      DataRepository.updateHomeOption(editingHome.id, {
        city: form.city.trim(),
        country: form.country.trim(),
        climatePreference: form.climate.trim(),
        lifestyleDescription: form.lifestyleDescription.trim(),
        estimatedMonthlyLivingCost: parseFloat(form.cost) || 0,
        currency: form.currency,
        preferredEnvironment: form.environment,
        comparisonStatus: form.status,
        housingPreferences: form.housingPreferences.trim() || undefined,
        internetInfrastructure: form.internetInfrastructure.trim() || undefined,
        notes: form.notes.trim(),
      });
    } else {
      const newHome: HomeOption = {
        id: `home-${Date.now()}`,
        city: form.city.trim(),
        country: form.country.trim(),
        climatePreference: form.climate.trim(),
        lifestyleDescription: form.lifestyleDescription.trim(),
        estimatedMonthlyLivingCost: parseFloat(form.cost) || 0,
        currency: form.currency,
        preferredEnvironment: form.environment,
        comparisonStatus: form.status,
        housingPreferences: form.housingPreferences.trim() || undefined,
        internetInfrastructure: form.internetInfrastructure.trim() || undefined,
        notes: form.notes.trim(),
        isArchived: false,
      };
      DataRepository.addHomeOption(newHome);
    }

    setIsModalOpen(false);
    refreshData();
  };

  const handleArchive = (home: HomeOption) => {
    if (home.isArchived) {
      DataRepository.restoreHomeOption(home.id);
    } else {
      DataRepository.archiveHomeOption(home.id);
    }
    refreshData();
  };

  const handleConfirmDelete = () => {
    if (!deletingHome) return;
    DataRepository.deleteHomeOption(deletingHome.id);
    setDeletingHome(null);
    refreshData();
  };

  const filteredHomes = homes.filter((h) => {
    const matchesSearch =
      h.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.lifestyleDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.climatePreference.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || h.comparisonStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-accent uppercase tracking-wider mb-1">
            <Home size={15} />
            <span>Module 06 • Home & Lifestyle</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-primary tracking-tight">
            Ideal Home Base Explorer
          </h1>
          <p className="text-xs sm:text-sm text-ink-secondary mt-1">
            Comparing potential global home bases, living costs, climate preferences and lifestyle fit.
          </p>
        </div>

        <button
          onClick={handleOpenNew}
          className="px-4 py-2.5 rounded-xl bg-primary text-white font-semibold text-xs tracking-wide hover:bg-primary-dark transition shadow-card flex items-center space-x-2 self-start md:self-auto"
        >
          <Plus size={16} className="text-accent" />
          <span>Add Potential Base</span>
        </button>
      </div>

      {/* Philosophy Callout Card */}
      <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-accent/30 shadow-card flex items-start space-x-3.5 sm:space-x-4">
        <Sparkles size={22} className="text-accent flex-shrink-0 mt-0.5" />
        <div>
          <h2 className="font-serif font-bold text-primary text-base">
            The Freedom to Choose Where to Live
          </h2>
          <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
            By keeping monthly living costs below US$2,000–$2,500 in world-class environments, a US$10,000/mo net run rate generates a 75%+ personal savings rate, compounding true generational freedom.
          </p>
        </div>
      </div>

      {/* Controls: Search, Filter, Archive Toggle */}
      <div className="bg-surface rounded-2xl p-4 border border-ink-subtle shadow-card flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-secondary" />
            <input
              type="text"
              placeholder="Search by city, country, climate, lifestyle notes..."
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
              {COMPARISON_STATUSES.map((s) => (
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

      {/* Comparison Grid (Responsive: 1 col mobile, 2 col iPad/tablet, 3 col desktop) */}
      {filteredHomes.length === 0 ? (
        <EmptyState
          title="No home bases found"
          description="Evaluate candidate cities for living, residency and digital entrepreneurship."
          actionLabel="Add Home Base"
          onAction={handleOpenNew}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredHomes.map((h) => (
            <div
              key={h.id}
              className={`bg-surface rounded-2xl p-5 sm:p-6 border border-ink-subtle shadow-card flex flex-col justify-between transition ${
                h.isArchived ? "opacity-60 bg-background/30" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3 gap-2">
                  <span className="text-xs font-semibold text-accent-dark uppercase tracking-wider flex items-center space-x-1 truncate">
                    <MapPin size={13} className="flex-shrink-0" />
                    <span className="truncate">{h.country}</span>
                  </span>
                  <div className="flex items-center space-x-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase whitespace-nowrap ${
                        h.comparisonStatus === "top_choice"
                          ? "bg-accent-subtle text-accent-dark border border-accent/30"
                          : "bg-background text-ink-secondary border border-ink-subtle"
                      }`}
                    >
                      {h.comparisonStatus.replace(/_/g, " ")}
                    </span>
                    <RecordActionMenu
                      onView={() => setViewingHome(h)}
                      onEdit={() => handleEdit(h)}
                      onArchive={() => handleArchive(h)}
                      onDelete={() => setDeletingHome(h)}
                      isArchived={h.isArchived}
                    />
                  </div>
                </div>

                <h3 className="font-serif font-bold text-primary text-xl mb-1.5 leading-snug">{h.city}</h3>
                <p className="text-xs text-ink-secondary mb-4 leading-relaxed line-clamp-3">
                  {h.lifestyleDescription}
                </p>

                {/* Structured metrics box */}
                <div className="space-y-2 p-3 sm:p-3.5 rounded-xl bg-background border border-ink-subtle/80 text-xs mb-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-1">
                    <span className="text-ink-secondary text-[11px] sm:text-xs">Est. Monthly Living Cost:</span>
                    <span className="font-bold font-mono text-primary text-xs sm:text-sm whitespace-nowrap">
                      {formatCurrency(h.estimatedMonthlyLivingCost, h.currency)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-1 text-[11px]">
                    <span className="text-ink-secondary">Climate:</span>
                    <span className="font-medium text-ink-main text-right">{h.climatePreference}</span>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-1 text-[11px]">
                    <span className="text-ink-secondary">Environment:</span>
                    <span className="font-medium text-ink-main capitalize text-right">{h.preferredEnvironment}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-ink-subtle text-xs text-ink-secondary">
                <span className="italic block line-clamp-2">"{h.notes || "Top potential lifestyle candidate."}"</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      <CreateEditModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingHome ? "Edit Potential Home Base" : "Add Potential Home Base"}
        subtitle="Evaluate candidate cities, living costs and lifestyle alignment."
      >
        <form onSubmit={handleSaveHome} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <FormField label="City / Region" required>
              <input
                type="text"
                required
                placeholder="e.g. Florianópolis"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
              />
            </FormField>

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
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <FormField label="Monthly Living Cost" required>
              <input
                type="number"
                step="0.01"
                required
                value={form.cost}
                onChange={(e) => setForm({ ...form, cost: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-mono font-bold text-ink-main focus:outline-none"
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

            <FormField label="Evaluation Status" required>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as HomeOption["comparisonStatus"] })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-bold text-ink-main focus:outline-none"
              >
                {COMPARISON_STATUSES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <FormField label="Climate Preference">
              <input
                type="text"
                placeholder="Subtropical / Warm Summer"
                value={form.climate}
                onChange={(e) => setForm({ ...form, climate: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
              />
            </FormField>

            <FormField label="Preferred Environment">
              <select
                value={form.environment}
                onChange={(e) => setForm({ ...form, environment: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
              >
                <option value="coastal">Coastal / Beach</option>
                <option value="nature">Nature / Mountain</option>
                <option value="urban">Urban / Cosmopolitan</option>
                <option value="suburban">Quiet Suburban</option>
              </select>
            </FormField>
          </div>

          <FormField label="Lifestyle & Community Description">
            <textarea
              rows={2}
              placeholder="Beaches, safe island community, high quality of life, close to family roots..."
              value={form.lifestyleDescription}
              onChange={(e) => setForm({ ...form, lifestyleDescription: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
            />
          </FormField>

          <FormField label="Strategic Notes">
            <input
              type="text"
              placeholder="Strong candidate for 4-6 months per year base..."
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
              {editingHome ? "Save Home Base" : "Add Home Base"}
            </button>
          </div>
        </form>
      </CreateEditModal>

      {/* VIEW DETAILS MODAL */}
      {viewingHome && (
        <CreateEditModal
          isOpen={!!viewingHome}
          onClose={() => setViewingHome(null)}
          title={`${viewingHome.city}, ${viewingHome.country}`}
          subtitle="Home Base Evaluation File"
        >
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-3.5 bg-background rounded-xl border border-ink-subtle">
              <div>
                <span className="text-ink-secondary block mb-0.5">Monthly Living Cost:</span>
                <span className="font-bold font-mono text-primary text-sm">
                  {formatCurrency(viewingHome.estimatedMonthlyLivingCost, viewingHome.currency)}
                </span>
              </div>
              <div>
                <span className="text-ink-secondary block mb-0.5">Status:</span>
                <span className="font-semibold uppercase text-accent-dark">
                  {viewingHome.comparisonStatus.replace(/_/g, " ")}
                </span>
              </div>
              <div>
                <span className="text-ink-secondary block mb-0.5">Climate:</span>
                <span className="font-medium text-ink-main">{viewingHome.climatePreference}</span>
              </div>
              <div>
                <span className="text-ink-secondary block mb-0.5">Environment:</span>
                <span className="font-medium capitalize text-ink-main">{viewingHome.preferredEnvironment}</span>
              </div>
            </div>

            <div className="p-3.5 bg-background rounded-xl border border-ink-subtle space-y-2">
              <span className="text-ink-secondary block font-semibold uppercase text-[10px]">
                Lifestyle Description:
              </span>
              <p className="text-ink-main leading-relaxed">{viewingHome.lifestyleDescription}</p>
            </div>

            {viewingHome.notes && (
              <div className="p-3 bg-surface rounded-xl border border-ink-subtle">
                <span className="text-ink-secondary block mb-1 font-semibold uppercase text-[10px]">
                  Evaluation Notes:
                </span>
                <p className="text-ink-main italic leading-relaxed">"{viewingHome.notes}"</p>
              </div>
            )}

            <div className="flex justify-end pt-3 border-t border-ink-subtle">
              <button
                type="button"
                onClick={() => {
                  const h = viewingHome;
                  setViewingHome(null);
                  handleEdit(h);
                }}
                className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-dark transition"
              >
                Edit Home Base
              </button>
            </div>
          </div>
        </CreateEditModal>
      )}

      {/* CONFIRMATION DIALOG */}
      <ConfirmationDialog
        isOpen={!!deletingHome}
        onClose={() => setDeletingHome(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Home Base?"
        description={`Are you sure you want to delete ${deletingHome?.city}, ${deletingHome?.country}?`}
        confirmLabel="Delete Base"
        variant="danger"
      />
    </div>
  );
}
