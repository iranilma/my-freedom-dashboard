"use client";

import React, { useState, useEffect } from "react";
import { DataRepository } from "@/services/dataRepository";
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
} from "lucide-react";

export default function TravelExperiencesPage() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form
  const [country, setCountry] = useState("Brazil");
  const [city, setCity] = useState("Florianópolis");
  const [budget, setBudget] = useState<number | "">(3500);
  const [saved, setSaved] = useState<number | "">(1000);
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [plannedDate, setPlannedDate] = useState("2027-02-15");
  const [status, setStatus] = useState<Destination["status"]>("planned");
  const [notes, setNotes] = useState("Annual family visit and coastal retreat");

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setDestinations(DataRepository.getDestinations());
  };

  const handleAddDestination = (e: React.FormEvent) => {
    e.preventDefault();
    if (!country.trim()) return;

    const newDest: Destination = {
      id: `dest-${Date.now()}`,
      country: country.trim(),
      city: city.trim(),
      priority: "high",
      estimatedTravelBudget: Number(budget) || 0,
      actualCost: 0,
      amountSaved: Number(saved) || 0,
      currency,
      plannedTravelDate: plannedDate,
      status,
      notes: notes.trim(),
    };

    DataRepository.addDestination(newDest);
    setIsModalOpen(false);
    refreshData();
  };

  const totalBudgetUSD = destinations.reduce((acc, d) => acc + d.estimatedTravelBudget, 0);
  const totalSavedUSD = destinations.reduce((acc, d) => acc + d.amountSaved, 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-accent uppercase tracking-wider mb-1">
            <Plane size={15} />
            <span>Module 05 • Travel & Experiences</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-primary tracking-tight">
            Geographical Freedom & Travel
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            Wishlist destinations, annual Brazil family journey, and dedicated experience savings.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-primary text-white font-semibold text-xs tracking-wide hover:bg-primary-dark transition shadow-card flex items-center space-x-2"
        >
          <Plus size={16} className="text-accent" />
          <span>Add Destination</span>
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        <div className="bg-surface rounded-2xl p-5 sm:p-6 border border-ink-subtle shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-2">
              <span>Total Travel Budget</span>
              <Plane size={16} className="text-primary" />
            </div>
            <div className="text-xl sm:text-2xl md:text-3xl font-serif font-bold text-primary truncate">
              {formatCurrency(totalBudgetUSD, "USD")}
            </div>
          </div>
          <div className="text-xs text-ink-secondary mt-2 pt-2 border-t border-ink-subtle/50">
            Across {destinations.length} global journeys
          </div>
        </div>

        <div className="bg-surface rounded-2xl p-5 sm:p-6 border border-ink-subtle shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-2">
              <span>Saved in Travel Reserve</span>
              <PiggyBank size={16} className="text-accent" />
            </div>
            <div className="text-xl sm:text-2xl md:text-3xl font-serif font-bold text-accent-dark truncate">
              {formatCurrency(totalSavedUSD, "USD")}
            </div>
          </div>
          <div className="text-xs text-ink-secondary mt-2 pt-2 border-t border-ink-subtle/50">
            Allocated from personal savings deposits
          </div>
        </div>

        <div className="bg-surface rounded-2xl p-5 sm:p-6 border border-ink-subtle shadow-card sm:col-span-2 lg:col-span-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-2">
              <span>Funding Progress</span>
              <Sparkles size={16} className="text-status-success" />
            </div>
            <div className="text-xl sm:text-2xl md:text-3xl font-serif font-bold text-primary">
              {totalBudgetUSD > 0 ? Math.round((totalSavedUSD / totalBudgetUSD) * 100) : 0}%
            </div>
          </div>
          <div className="text-xs text-ink-secondary mt-2 pt-2 border-t border-ink-subtle/50">
            {formatCurrency(totalBudgetUSD - totalSavedUSD, "USD")} remaining to fund
          </div>
        </div>
      </div>

      {/* Destinations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {destinations.map((dest) => {
          const remaining = Math.max(0, dest.estimatedTravelBudget - dest.amountSaved);
          const percentSaved =
            dest.estimatedTravelBudget > 0
              ? Math.min(100, Math.round((dest.amountSaved / dest.estimatedTravelBudget) * 100))
              : 0;

          return (
            <div
              key={dest.id}
              className="bg-surface rounded-2xl p-6 border border-ink-subtle shadow-card flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-1.5 text-xs text-accent-dark font-semibold uppercase">
                    <MapPin size={14} />
                    <span>{dest.country}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-background border border-ink-subtle uppercase text-ink-main">
                    {dest.status}
                  </span>
                </div>

                <h3 className="font-serif font-bold text-primary text-xl mb-1">{dest.city}</h3>
                <p className="text-xs text-ink-secondary mb-4">{dest.notes}</p>

                {/* Progress bar */}
                <div className="space-y-1.5 p-3.5 rounded-xl bg-background border border-ink-subtle/80 mb-4">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-ink-secondary">Savings Reserved</span>
                    <span className="font-mono text-primary font-bold">
                      {formatCurrency(dest.amountSaved, dest.currency)} / {formatCurrency(dest.estimatedTravelBudget, dest.currency)}
                    </span>
                  </div>
                  <div className="w-full bg-surface rounded-full h-2 overflow-hidden border border-ink-subtle/60">
                    <div
                      className="bg-primary h-full rounded-full transition-all duration-300"
                      style={{ width: `${percentSaved}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-ink-secondary">
                    <span>{percentSaved}% funded</span>
                    <span>Remaining: {formatCurrency(remaining, dest.currency)}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-ink-subtle text-xs text-ink-secondary">
                <span className="flex items-center space-x-1">
                  <Calendar size={13} />
                  <span>Planned: {formatDate(dest.plannedTravelDate)}</span>
                </span>
                <span className="font-bold text-primary uppercase text-[10px]">
                  Priority: {dest.priority}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Destination Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-ink-main/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface rounded-2xl border border-ink-subtle max-w-lg w-full p-6 shadow-elevated">
            <h3 className="font-serif font-bold text-primary text-lg mb-1">Add Travel Destination</h3>
            <p className="text-xs text-ink-secondary mb-4">Plan international journey and budget.</p>

            <form onSubmit={handleAddDestination} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. South Korea, Japan, Brazil"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    City / Region
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Seoul & Busan"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Budget
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={budget}
                    onChange={(e) => setBudget(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Saved So Far
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={saved}
                    onChange={(e) => setSaved(e.target.value === "" ? "" : Number(e.target.value))}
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
                    Planned Date
                  </label>
                  <input
                    type="date"
                    required
                    value={plannedDate}
                    onChange={(e) => setPlannedDate(e.target.value)}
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
                    <option value="wishlist">Wishlist</option>
                    <option value="planned">Planned</option>
                    <option value="booked">Booked</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                  Notes & Highlights
                </label>
                <textarea
                  rows={2}
                  placeholder="Itinerary intentions, experiences to book..."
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
                  Save Destination
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
