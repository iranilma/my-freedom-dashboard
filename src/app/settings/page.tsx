"use client";

import React, { useState } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import {
  Settings as SettingsIcon,
  Globe,
  DollarSign,
  Shield,
  Palette,
  CheckCircle2,
  Lock,
} from "lucide-react";

export default function SettingsPage() {
  const { user } = useAuth();
  const [reportingCurrency, setReportingCurrency] = useState("USD");
  const [fxPreference, setFxPreference] = useState("automatic_with_fallback");
  const [timezone, setTimezone] = useState("UTC");
  const [dateFormat, setDateFormat] = useState("YYYY-MM-DD");
  const [savedMessage, setSavedMessage] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 3000);
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2 text-xs font-semibold text-accent uppercase tracking-wider mb-1">
          <SettingsIcon size={15} />
          <span>System & Preferences • Module 08</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-serif font-bold text-primary tracking-tight">
          Dashboard Settings
        </h1>
        <p className="text-sm text-ink-secondary mt-1">
          Configure multi-currency engine, reporting baselines, and owner profile.
        </p>
      </div>

      {savedMessage && (
        <div className="p-3.5 rounded-xl bg-status-success/10 border border-status-success/25 text-xs text-status-success font-semibold flex items-center space-x-2">
          <CheckCircle2 size={16} />
          <span>Preferences updated successfully.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Currency & FX Engine Settings */}
        <div className="bg-surface rounded-2xl border border-ink-subtle p-6 shadow-card space-y-4">
          <div className="flex items-center space-x-2 text-primary font-serif font-bold text-base border-b border-ink-subtle pb-3">
            <DollarSign size={18} className="text-accent" />
            <span>Multi-Currency & FX Engine</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1.5">
                Reporting Currency
              </label>
              <select
                value={reportingCurrency}
                onChange={(e) => setReportingCurrency(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main font-bold"
              >
                <option value="USD">USD — United States Dollar (Default)</option>
                <option value="GBP">GBP — British Pound</option>
                <option value="THB">THB — Thai Baht</option>
              </select>
              <p className="text-[10px] text-ink-secondary mt-1">
                All financial KPIs and consolidation charts are calculated in this currency.
              </p>
            </div>

            <div>
              <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1.5">
                FX Rate Engine Preference
              </label>
              <select
                value={fxPreference}
                onChange={(e) => setFxPreference(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
              >
                <option value="automatic_with_fallback">Automatic API with Manual Fallback (Recommended)</option>
                <option value="manual_only">Manual Only (Strict Verification)</option>
              </select>
              <p className="text-[10px] text-ink-secondary mt-1">
                Never silently fabricates rates. Preserves historical rates at transaction time.
              </p>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-background border border-ink-subtle/70 text-xs">
            <span className="font-semibold text-ink-main block mb-1">Active Supported Currencies:</span>
            <div className="flex space-x-2">
              <span className="px-2.5 py-1 rounded-lg bg-surface border border-ink-subtle font-mono text-[11px] font-bold text-primary">USD ($)</span>
              <span className="px-2.5 py-1 rounded-lg bg-surface border border-ink-subtle font-mono text-[11px] font-bold text-primary">GBP (£)</span>
              <span className="px-2.5 py-1 rounded-lg bg-surface border border-ink-subtle font-mono text-[11px] font-bold text-primary">THB (฿)</span>
            </div>
          </div>
        </div>

        {/* Profile & Security */}
        <div className="bg-surface rounded-2xl border border-ink-subtle p-6 shadow-card space-y-4">
          <div className="flex items-center space-x-2 text-primary font-serif font-bold text-base border-b border-ink-subtle pb-3">
            <Shield size={18} className="text-accent" />
            <span>Owner Identity & Security</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1.5">
                Authorized Owner Email
              </label>
              <input
                type="email"
                disabled
                value={user?.email || "owner@freedom2031.app"}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background/50 text-ink-secondary font-mono"
              />
              <p className="text-[10px] text-ink-secondary mt-1">
                Single authorized account. Public user registration is disabled.
              </p>
            </div>

            <div>
              <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1.5">
                Timezone & Localization
              </label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
              >
                <option value="UTC">UTC (Coordinated Universal Time)</option>
                <option value="America/Sao_Paulo">America / Sao Paulo (GMT-3)</option>
                <option value="Europe/London">Europe / London (GMT)</option>
                <option value="Asia/Bangkok">Asia / Bangkok (GMT+7)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Visual System */}
        <div className="bg-surface rounded-2xl border border-ink-subtle p-6 shadow-card space-y-4">
          <div className="flex items-center space-x-2 text-primary font-serif font-bold text-base border-b border-ink-subtle pb-3">
            <Palette size={18} className="text-accent" />
            <span>Design System Theme</span>
          </div>

          <div className="flex items-center space-x-4">
            <div className="p-4 rounded-xl border border-accent bg-accent-subtle/30 flex items-center space-x-3">
              <div className="w-6 h-6 rounded-full bg-primary border-2 border-accent" />
              <div>
                <span className="font-bold text-primary text-xs block">Premium Warm Ivory</span>
                <span className="text-[10px] text-ink-secondary">#F7F5F0 ivory canvas • Deep green & brass accents</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-primary text-white font-semibold text-xs tracking-wide hover:bg-primary-dark transition shadow-card"
          >
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
