"use client";

import React, { useState, useEffect } from "react";
import { DataRepository } from "@/services/dataRepository";
import { JournalEntry, LifeReview } from "@/types";
import { formatDate } from "@/lib/utils";
import {
  BookOpen,
  Sparkles,
  Plus,
  PenTool,
  Calendar,
  Heart,
  HelpCircle,
  CheckCircle2,
} from "lucide-react";

export default function JournalReviewsPage() {
  const [activeTab, setActiveTab] = useState<"journal" | "reviews">("journal");
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [reviews, setReviews] = useState<LifeReview[]>([]);

  // Modals
  const [isJournalModalOpen, setIsJournalModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  // Journal Entry Form
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("personal_growth");
  const [mood, setMood] = useState("Energized");
  const [entryDate, setEntryDate] = useState(new Date().toISOString().split("T")[0]);

  // Monthly Review Form
  const [month, setMonth] = useState(11); // Nov
  const [year, setYear] = useState(2026);
  const [wentWell, setWentWell] = useState("");
  const [accomplished, setAccomplished] = useState("");
  const [challenged, setChallenged] = useState("");
  const [learned, setLearned] = useState("");
  const [shouldChange, setShouldChange] = useState("");
  const [mattersMost, setMattersMost] = useState("");

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setEntries(DataRepository.getJournalEntries());
    setReviews(DataRepository.getLifeReviews());
  };

  const handleAddJournalEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const newEntry: JournalEntry = {
      id: `jrn-${Date.now()}`,
      entryDate,
      title: title.trim(),
      content: content.trim(),
      category,
      mood: mood.trim(),
    };

    DataRepository.addJournalEntry(newEntry);
    setIsJournalModalOpen(false);
    setTitle("");
    setContent("");
    refreshData();
  };

  const handleSaveMonthlyReview = (e: React.FormEvent) => {
    e.preventDefault();

    const newReview: LifeReview = {
      id: `rev-${month}-${year}`,
      periodMonth: Number(month),
      periodYear: Number(year),
      whatWentWell: wentWell.trim(),
      whatAccomplished: accomplished.trim(),
      whatChallenged: challenged.trim(),
      whatLearned: learned.trim(),
      whatShouldChange: shouldChange.trim(),
      whatMattersMost: mattersMost.trim(),
    };

    DataRepository.saveLifeReview(newReview);
    setIsReviewModalOpen(false);
    refreshData();
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-accent uppercase tracking-wider mb-1">
            <BookOpen size={15} />
            <span>Module 07 • Life Journal & Monthly Reviews</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-primary tracking-tight">
            Personal Reflection & Governance
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            Private sanctuary for honest inquiry, gratitude, and monthly life recalibration.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsReviewModalOpen(true)}
            className="px-4 py-2.5 rounded-xl border border-accent bg-accent-subtle/70 text-accent-dark font-semibold text-xs tracking-wide hover:bg-accent-subtle transition shadow-card"
          >
            Conduct Monthly Review
          </button>
          <button
            onClick={() => setIsJournalModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-primary text-white font-semibold text-xs tracking-wide hover:bg-primary-dark transition shadow-card flex items-center space-x-2"
          >
            <Plus size={16} className="text-accent" />
            <span>New Journal Entry</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-ink-subtle pb-2">
        <button
          onClick={() => setActiveTab("journal")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 ${
            activeTab === "journal"
              ? "bg-primary text-white shadow-card"
              : "text-ink-secondary hover:text-ink-main hover:bg-surface"
          }`}
        >
          <PenTool size={14} />
          <span>Journal Entries ({entries.length})</span>
        </button>
        <button
          onClick={() => setActiveTab("reviews")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 ${
            activeTab === "reviews"
              ? "bg-primary text-white shadow-card"
              : "text-ink-secondary hover:text-ink-main hover:bg-surface"
          }`}
        >
          <Sparkles size={14} />
          <span>Monthly Life Reviews ({reviews.length})</span>
        </button>
      </div>

      {/* TAB 1: Journal */}
      {activeTab === "journal" && (
        <div className="space-y-5">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="bg-surface rounded-2xl p-6 border border-ink-subtle shadow-card"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center space-x-2 text-xs">
                  <span className="font-mono text-ink-secondary">{formatDate(entry.entryDate)}</span>
                  <span className="text-ink-muted">•</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-accent-subtle text-accent-dark uppercase">
                    {entry.category.replace(/_/g, " ")}
                  </span>
                </div>
                {entry.mood && (
                  <span className="text-xs text-primary font-medium italic">
                    State of mind: {entry.mood}
                  </span>
                )}
              </div>

              <h3 className="font-serif font-bold text-primary text-xl mb-3">{entry.title}</h3>
              <p className="text-sm text-ink-main leading-relaxed whitespace-pre-line font-serif">
                {entry.content}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: Monthly Reviews */}
      {activeTab === "reviews" && (
        <div className="space-y-6">
          {reviews.length === 0 ? (
            <div className="bg-surface rounded-2xl p-12 text-center border border-ink-subtle shadow-card">
              <Sparkles size={32} className="text-accent mx-auto mb-3" />
              <h3 className="font-serif font-bold text-primary text-lg">No Monthly Review Logged Yet</h3>
              <p className="text-xs text-ink-secondary max-w-md mx-auto mt-1 mb-5">
                Conducting regular monthly reviews aligns your financial execution with your core life vision.
              </p>
              <button
                onClick={() => setIsReviewModalOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-primary text-white font-semibold text-xs hover:bg-primary-dark transition shadow-card"
              >
                Start November 2026 Review
              </button>
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-surface rounded-2xl p-6 md:p-8 border border-ink-subtle shadow-card space-y-6"
              >
                <div className="flex items-center justify-between border-b border-ink-subtle pb-4">
                  <div>
                    <span className="text-xs font-semibold text-accent uppercase tracking-wider block">
                      Monthly Reflection & Recalibration
                    </span>
                    <h3 className="font-serif font-bold text-primary text-2xl">
                      {monthNames[rev.periodMonth - 1]} {rev.periodYear}
                    </h3>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-status-success/10 text-status-success text-xs font-bold border border-status-success/20">
                    Review Completed
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                  <div className="p-4 rounded-xl bg-background border border-ink-subtle/80 space-y-1">
                    <span className="font-bold text-primary uppercase tracking-wider block text-[11px]">
                      1. What went well?
                    </span>
                    <p className="text-ink-main leading-relaxed">{rev.whatWentWell || "—"}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-background border border-ink-subtle/80 space-y-1">
                    <span className="font-bold text-primary uppercase tracking-wider block text-[11px]">
                      2. What did I accomplish?
                    </span>
                    <p className="text-ink-main leading-relaxed">{rev.whatAccomplished || "—"}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-background border border-ink-subtle/80 space-y-1">
                    <span className="font-bold text-primary uppercase tracking-wider block text-[11px]">
                      3. What challenged me?
                    </span>
                    <p className="text-ink-main leading-relaxed">{rev.whatChallenged || "—"}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-background border border-ink-subtle/80 space-y-1">
                    <span className="font-bold text-primary uppercase tracking-wider block text-[11px]">
                      4. What did I learn?
                    </span>
                    <p className="text-ink-main leading-relaxed">{rev.whatLearned || "—"}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-background border border-ink-subtle/80 space-y-1">
                    <span className="font-bold text-primary uppercase tracking-wider block text-[11px]">
                      5. What should change next month?
                    </span>
                    <p className="text-ink-main leading-relaxed">{rev.whatShouldChange || "—"}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-accent-subtle/40 border border-accent/30 space-y-1">
                    <span className="font-bold text-accent-dark uppercase tracking-wider block text-[11px]">
                      6. What matters most now?
                    </span>
                    <p className="text-primary font-serif italic text-sm leading-relaxed">
                      "{rev.whatMattersMost || "—"}"
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Journal Modal */}
      {isJournalModalOpen && (
        <div className="fixed inset-0 bg-ink-main/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface rounded-2xl border border-ink-subtle max-w-lg w-full p-6 shadow-elevated">
            <h3 className="font-serif font-bold text-primary text-lg mb-1">New Journal Entry</h3>
            <p className="text-xs text-ink-secondary mb-4">Capture thoughts, insights, or milestone moments.</p>

            <form onSubmit={handleAddJournalEntry} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Clarity on the next growth horizon"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                  >
                    <option value="personal_growth">Personal Growth</option>
                    <option value="financial_freedom">Financial Freedom</option>
                    <option value="lifestyle">Lifestyle & Travel</option>
                    <option value="gratitude">Gratitude</option>
                    <option value="reflection">Weekly Reflection</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    State of Mind
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Clear & Focused"
                    value={mood}
                    onChange={(e) => setMood(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                  Content
                </label>
                <textarea
                  rows={5}
                  required
                  placeholder="Write freely..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main font-serif text-sm leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-ink-subtle">
                <button
                  type="button"
                  onClick={() => setIsJournalModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-ink-secondary font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark transition shadow-card"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Monthly Review Modal */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 bg-ink-main/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface rounded-2xl border border-ink-subtle max-w-2xl w-full p-6 shadow-elevated max-h-[90vh] overflow-y-auto">
            <h3 className="font-serif font-bold text-primary text-xl mb-1">
              Monthly Life Recalibration
            </h3>
            <p className="text-xs text-ink-secondary mb-4">
              Answer the 6 core governance questions for deliberate living.
            </p>

            <form onSubmit={handleSaveMonthlyReview} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Month
                  </label>
                  <select
                    value={month}
                    onChange={(e) => setMonth(Number(e.target.value))}
                    className="w-full p-2 rounded-xl border border-ink-subtle bg-background text-ink-main"
                  >
                    {monthNames.map((name, i) => (
                      <option key={i} value={i + 1}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Year
                  </label>
                  <input
                    type="number"
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="w-full p-2 rounded-xl border border-ink-subtle bg-background text-ink-main font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                  1. What went well?
                </label>
                <textarea
                  rows={2}
                  value={wentWell}
                  onChange={(e) => setWentWell(e.target.value)}
                  className="w-full p-2 rounded-xl border border-ink-subtle bg-background text-ink-main"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                  2. What did I accomplish?
                </label>
                <textarea
                  rows={2}
                  value={accomplished}
                  onChange={(e) => setAccomplished(e.target.value)}
                  className="w-full p-2 rounded-xl border border-ink-subtle bg-background text-ink-main"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                  3. What challenged me?
                </label>
                <textarea
                  rows={2}
                  value={challenged}
                  onChange={(e) => setChallenged(e.target.value)}
                  className="w-full p-2 rounded-xl border border-ink-subtle bg-background text-ink-main"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                  4. What did I learn?
                </label>
                <textarea
                  rows={2}
                  value={learned}
                  onChange={(e) => setLearned(e.target.value)}
                  className="w-full p-2 rounded-xl border border-ink-subtle bg-background text-ink-main"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                  5. What should change next month?
                </label>
                <textarea
                  rows={2}
                  value={shouldChange}
                  onChange={(e) => setShouldChange(e.target.value)}
                  className="w-full p-2 rounded-xl border border-ink-subtle bg-background text-ink-main"
                />
              </div>

              <div>
                <label className="block font-semibold text-accent-dark uppercase tracking-wider mb-1">
                  6. What matters most now?
                </label>
                <textarea
                  rows={2}
                  value={mattersMost}
                  onChange={(e) => setMattersMost(e.target.value)}
                  className="w-full p-2 rounded-xl border border-accent/40 bg-accent-subtle/30 text-ink-main font-serif"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-ink-subtle">
                <button
                  type="button"
                  onClick={() => setIsReviewModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-ink-secondary font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark transition shadow-card"
                >
                  Save Monthly Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
