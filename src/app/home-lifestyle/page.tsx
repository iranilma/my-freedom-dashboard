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
} from "lucide-react";

export default function HomeLifestylePage() {
  const [homes, setHomes] = useState<HomeOption[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [climate, setClimate] = useState("");
  const [cost, setCost] = useState<number | "">(1800);
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [environment, setEnvironment] = useState("coastal");
  const [lifestyleDescription, setLifestyleDescription] = useState("");
  const [status, setStatus] = useState<HomeOption["comparisonStatus"]>("exploring");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setHomes(DataRepository.getHomeOptions());
  };

  const handleAddHomeOption = (e: React.FormEvent) => {
    e.preventDefault();
    if (!city.trim() || !country.trim()) return;

    const newHome: HomeOption = {
      id: `home-${Date.now()}`,
      city: city.trim(),
      country: country.trim(),
      climatePreference: climate.trim(),
      lifestyleDescription: lifestyleDescription.trim(),
      estimatedMonthlyLivingCost: Number(cost) || 0,
      currency,
      preferredEnvironment: environment,
      comparisonStatus: status,
      notes: notes.trim(),
    };

    DataRepository.addHomeOption(newHome);
    setIsModalOpen(false);
    resetForm();
    refreshData();
  };

  const resetForm = () => {
    setCity("");
    setCountry("");
    setClimate("");
    setLifestyleDescription("");
    setNotes("");
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-accent uppercase tracking-wider mb-1">
            <Home size={15} />
            <span>Module 06 • Home & Lifestyle</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-primary tracking-tight">
            Ideal Home Base Explorer
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            Comparing potential global home bases, living costs, climate preferences and lifestyle fit.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-primary text-white font-semibold text-xs tracking-wide hover:bg-primary-dark transition shadow-card flex items-center space-x-2"
        >
          <Plus size={16} className="text-accent" />
          <span>Add Potential Base</span>
        </button>
      </div>

      {/* Philosophy Callout */}
      <div className="p-5 rounded-2xl bg-surface border border-accent/30 shadow-card flex items-start space-x-4">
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

      {/* Comparison Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {homes.map((h) => (
          <div
            key={h.id}
            className="bg-surface rounded-2xl p-5 sm:p-6 border border-ink-subtle shadow-card flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3 gap-2">
                <span className="text-xs font-semibold text-accent-dark uppercase tracking-wider flex items-center space-x-1 truncate">
                  <MapPin size={13} className="flex-shrink-0" />
                  <span className="truncate">{h.country}</span>
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold uppercase whitespace-nowrap ${
                  h.comparisonStatus === "top_choice"
                    ? "bg-accent-subtle text-accent-dark border border-accent/30"
                    : "bg-background text-ink-secondary border border-ink-subtle"
                }`}>
                  {h.comparisonStatus.replace(/_/g, " ")}
                </span>
              </div>

              <h3 className="font-serif font-bold text-primary text-lg sm:text-xl mb-1 leading-snug">{h.city}</h3>
              <p className="text-xs text-ink-secondary mb-4 leading-relaxed line-clamp-3">
                {h.lifestyleDescription}
              </p>

              <div className="space-y-2 p-3 sm:p-3.5 rounded-xl bg-background border border-ink-subtle/80 text-xs mb-4">
                <div className="flex justify-between items-center gap-2">
                  <span className="text-ink-secondary text-[11px] sm:text-xs">Est. Monthly Living Cost:</span>
                  <span className="font-bold font-mono text-primary text-xs sm:text-sm whitespace-nowrap">
                    {formatCurrency(h.estimatedMonthlyLivingCost, h.currency)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-[11px] gap-2">
                  <span className="text-ink-secondary">Climate:</span>
                  <span className="font-medium text-ink-main truncate text-right">{h.climatePreference}</span>
                </div>
                <div className="flex justify-between items-center text-[11px] gap-2">
                  <span className="text-ink-secondary">Environment:</span>
                  <span className="font-medium text-ink-main capitalize truncate text-right">{h.preferredEnvironment}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-ink-subtle text-xs text-ink-secondary">
              <span className="italic block line-clamp-2">"{h.notes}"</span>
            </div>
          </div>
        ))}
      </div>

      {/* Home Option Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-ink-main/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface rounded-2xl border border-ink-subtle max-w-lg w-full p-6 shadow-elevated">
            <h3 className="font-serif font-bold text-primary text-lg mb-1">Add Potential Home Base</h3>
            <p className="text-xs text-ink-secondary mb-4">Evaluate candidate cities for living.</p>

            <form onSubmit={handleAddHomeOption} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Florianópolis"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Brazil"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Monthly Living Cost
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={cost}
                    onChange={(e) => setCost(e.target.value === "" ? "" : Number(e.target.value))}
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

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Climate Preference
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Warm summer / Subtropical"
                    value={climate}
                    onChange={(e) => setClimate(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                  >
                    <option value="top_choice">Top Choice</option>
                    <option value="exploring">Exploring</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                  Lifestyle & Community Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Atmosphere, amenities, proximity to ocean/nature..."
                  value={lifestyleDescription}
                  onChange={(e) => setLifestyleDescription(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                  Personal Notes
                </label>
                <input
                  type="text"
                  placeholder="Key considerations, flight connections..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-ink-subtle">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-ink-secondary font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark transition shadow-card"
                >
                  Save Option
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
