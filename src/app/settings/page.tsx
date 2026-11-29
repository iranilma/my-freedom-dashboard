"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import { DataRepository } from "@/services/dataRepository";
import { UserPreferences, CurrencyCode } from "@/types";
import {
  Settings as SettingsIcon,
  Globe,
  DollarSign,
  Shield,
  Palette,
  CheckCircle2,
  Lock,
  Download,
  RotateCcw,
  Plus,
  Trash2,
  Tag,
  Save,
} from "lucide-react";
import { FormField } from "@/components/ui/FormField";

export default function SettingsPage() {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState<UserPreferences>({
    fullName: "Owner",
    email: "owner@freedom2031.app",
    reportingCurrency: "USD",
    supportedCurrencies: ["USD", "GBP", "THB"],
    fxPreference: "automatic_with_fallback",
    timezone: "UTC",
    dateFormat: "YYYY-MM-DD",
    theme: "warm_ivory",
    financialCategories: [
      "Client Payment",
      "Software Tools",
      "Infrastructure",
      "Contractor",
      "Housing",
      "Living",
      "Wellness",
      "Travel Reserve",
      "Tax Reserve",
    ],
  });

  const [newCategory, setNewCategory] = useState("");
  const [savedMessage, setSavedMessage] = useState(false);

  useEffect(() => {
    const prefs = DataRepository.getUserPreferences();
    if (prefs) {
      setPreferences(prefs);
    }
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    DataRepository.updateUserPreferences(preferences);
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 3500);
  };

  const handleAddCategory = () => {
    if (!newCategory.trim()) return;
    const cat = newCategory.trim();
    if (preferences.financialCategories.includes(cat)) return;
    const updated = [...preferences.financialCategories, cat];
    const newPrefs = { ...preferences, financialCategories: updated };
    setPreferences(newPrefs);
    DataRepository.updateUserPreferences({ financialCategories: updated });
    setNewCategory("");
  };

  const handleRemoveCategory = (cat: string) => {
    const updated = preferences.financialCategories.filter((c) => c !== cat);
    const newPrefs = { ...preferences, financialCategories: updated };
    setPreferences(newPrefs);
    DataRepository.updateUserPreferences({ financialCategories: updated });
  };

  const handleExportBackup = () => {
    const data = {
      businessTransactions: DataRepository.getBusinessTransactions(),
      personalTransactions: DataRepository.getPersonalTransactions(),
      transfers: DataRepository.getTransfers(),
      leads: DataRepository.getLeads(true),
      clients: DataRepository.getClients(true),
      services: DataRepository.getServices(),
      goals: DataRepository.getGoals(true),
      sprintPlans: DataRepository.getSprintPlans(),
      tasks: DataRepository.getTasks(true),
      destinations: DataRepository.getDestinations(true),
      homeOptions: DataRepository.getHomeOptions(true),
      journalEntries: DataRepository.getJournalEntries(),
      lifeReviews: DataRepository.getLifeReviews(),
      preferences,
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `my-freedom-dashboard-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 sm:space-y-8 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-accent uppercase tracking-wider mb-1">
            <SettingsIcon size={15} />
            <span>System & Preferences • Module 08</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-primary tracking-tight">
            Dashboard Settings
          </h1>
          <p className="text-xs sm:text-sm text-ink-secondary mt-1">
            Configure multi-currency engine, reporting baselines, custom categories and backups.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportBackup}
          className="px-4 py-2.5 rounded-xl border border-ink-subtle bg-surface text-ink-main font-semibold text-xs hover:bg-background transition shadow-card flex items-center space-x-2 self-start md:self-auto"
        >
          <Download size={15} className="text-accent" />
          <span>Export JSON Backup</span>
        </button>
      </div>

      {savedMessage && (
        <div className="p-3.5 rounded-xl bg-status-success/10 border border-status-success/25 text-xs text-status-success font-semibold flex items-center space-x-2">
          <CheckCircle2 size={16} />
          <span>System preferences and categories saved successfully.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Currency & FX Engine Settings */}
        <div className="bg-surface rounded-2xl border border-ink-subtle p-5 sm:p-6 shadow-card space-y-4">
          <div className="flex items-center space-x-2 text-primary font-serif font-bold text-base border-b border-ink-subtle pb-3">
            <DollarSign size={18} className="text-accent" />
            <span>Multi-Currency & FX Engine</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <FormField label="Reporting Currency" required>
              <select
                value={preferences.reportingCurrency}
                onChange={(e) =>
                  setPreferences({
                    ...preferences,
                    reportingCurrency: e.target.value as CurrencyCode,
                  })
                }
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main font-bold"
              >
                <option value="USD">USD — United States Dollar (Default)</option>
                <option value="GBP">GBP — British Pound</option>
                <option value="THB">THB — Thai Baht</option>
              </select>
              <p className="text-[10px] text-ink-secondary mt-1">
                All financial KPIs, net run rates, and consolidated charts calculate in this currency.
              </p>
            </FormField>

            <FormField label="FX Rate Engine Preference" required>
              <select
                value={preferences.fxPreference}
                onChange={(e) =>
                  setPreferences({ ...preferences, fxPreference: e.target.value })
                }
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main font-medium"
              >
                <option value="automatic_with_fallback">
                  Automatic API with Manual Fallback (Recommended)
                </option>
                <option value="manual_only">Manual Only (Strict Verification)</option>
              </select>
              <p className="text-[10px] text-ink-secondary mt-1">
                Never silently fabricates rates. Preserves historical transaction exchange rates.
              </p>
            </FormField>
          </div>

          <div className="p-3.5 rounded-xl bg-background border border-ink-subtle/70 text-xs">
            <span className="font-semibold text-ink-main block mb-1.5">
              Active Supported Currencies:
            </span>
            <div className="flex flex-wrap gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-surface border border-ink-subtle font-mono text-[11px] font-bold text-primary">
                USD ($) — Baseline Currency
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-surface border border-ink-subtle font-mono text-[11px] font-bold text-primary">
                GBP (£) — UK Client Invoicing (1 GBP ≈ 1.265 USD)
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-surface border border-ink-subtle font-mono text-[11px] font-bold text-primary">
                THB (฿) — Living Base Invoicing (1 USD ≈ 34.50 THB)
              </span>
            </div>
          </div>
        </div>

        {/* Financial Categories Manager */}
        <div className="bg-surface rounded-2xl border border-ink-subtle p-5 sm:p-6 shadow-card space-y-4">
          <div className="flex items-center space-x-2 text-primary font-serif font-bold text-base border-b border-ink-subtle pb-3">
            <Tag size={18} className="text-accent" />
            <span>Financial Categories Management</span>
          </div>

          <p className="text-xs text-ink-secondary">
            Manage standard business and personal transaction categories used across all financial forms.
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {preferences.financialCategories.map((cat) => (
              <span
                key={cat}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-background border border-ink-subtle text-xs font-medium text-ink-main"
              >
                <span>{cat}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveCategory(cat)}
                  className="text-ink-secondary hover:text-status-danger transition"
                  title="Remove Category"
                >
                  ✕
                </button>
              </span>
            ))}
          </div>

          <div className="flex items-center space-x-2 pt-2">
            <input
              type="text"
              placeholder="Add new category (e.g. Health Insurance, Legal, Cloud Tools)..."
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddCategory();
                }
              }}
              className="flex-1 p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddCategory}
              className="px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-dark transition"
            >
              Add Category
            </button>
          </div>
        </div>

        {/* Regional & Localization */}
        <div className="bg-surface rounded-2xl border border-ink-subtle p-5 sm:p-6 shadow-card space-y-4">
          <div className="flex items-center space-x-2 text-primary font-serif font-bold text-base border-b border-ink-subtle pb-3">
            <Globe size={18} className="text-accent" />
            <span>Regional & Localization</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <FormField label="Timezone">
              <select
                value={preferences.timezone}
                onChange={(e) => setPreferences({ ...preferences, timezone: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
              >
                <option value="UTC">UTC (Universal Time)</option>
                <option value="America/Sao_Paulo">America/Sao_Paulo (Brazil / UTC-3)</option>
                <option value="Asia/Bangkok">Asia/Bangkok (Thailand / UTC+7)</option>
                <option value="Europe/London">Europe/London (GMT / BST)</option>
                <option value="America/New_York">America/New_York (EST / EDT)</option>
              </select>
            </FormField>

            <FormField label="Date Format">
              <select
                value={preferences.dateFormat}
                onChange={(e) => setPreferences({ ...preferences, dateFormat: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
              >
                <option value="YYYY-MM-DD">YYYY-MM-DD (ISO 8601 standard)</option>
                <option value="DD/MM/YYYY">DD/MM/YYYY (UK & Brazil)</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY (US)</option>
              </select>
            </FormField>
          </div>
        </div>

        {/* Profile & Security */}
        <div className="bg-surface rounded-2xl border border-ink-subtle p-5 sm:p-6 shadow-card space-y-4">
          <div className="flex items-center space-x-2 text-primary font-serif font-bold text-base border-b border-ink-subtle pb-3">
            <Shield size={18} className="text-accent" />
            <span>Owner Identity & Security</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <FormField label="Full Name">
              <input
                type="text"
                value={preferences.fullName}
                onChange={(e) => setPreferences({ ...preferences, fullName: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
              />
            </FormField>

            <FormField label="Authorized Owner Email">
              <input
                type="email"
                value={preferences.email}
                onChange={(e) => setPreferences({ ...preferences, email: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
              />
            </FormField>
          </div>

          <div className="p-3.5 rounded-xl bg-accent-subtle/60 border border-accent/25 text-xs text-primary flex items-start space-x-2.5">
            <Lock size={16} className="text-accent-dark flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">Single Authorized User Policy Active</span>
              <span className="text-ink-secondary text-[11px] leading-relaxed">
                Public self-registration is permanently disabled. Database Row Level Security (RLS) is enforced for this authenticated owner identity.
              </span>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-primary text-white font-bold text-xs tracking-wide hover:bg-primary-dark transition shadow-card flex items-center space-x-2"
          >
            <Save size={16} className="text-accent" />
            <span>Save Preferences</span>
          </button>
        </div>
      </form>
    </div>
  );
}
