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
  Search,
  Filter,
  Edit2,
  Trash2,
  Eye,
  Smile,
  Tag,
  Clock,
  Layers,
} from "lucide-react";
import { CreateEditModal } from "@/components/ui/CreateEditModal";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";
import { RecordActionMenu } from "@/components/ui/RecordActionMenu";
import { FormField } from "@/components/ui/FormField";
import { EmptyState } from "@/components/ui/EmptyState";

const JOURNAL_CATEGORIES = [
  { id: "all", label: "All Reflections" },
  { id: "mindset", label: "Mindset & Vision" },
  { id: "business_clarity", label: "Business Clarity" },
  { id: "personal_growth", label: "Personal Growth" },
  { id: "travel", label: "Travel & Places" },
  { id: "health_wellness", label: "Health & Wellbeing" },
];

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export default function JournalReviewsPage() {
  const [activeTab, setActiveTab] = useState<"journal" | "reviews">("journal");
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [reviews, setReviews] = useState<LifeReview[]>([]);

  // Search & Filters
  const [journalSearch, setJournalSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Modals & Dialogs
  const [isJournalModalOpen, setIsJournalModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [viewingEntry, setViewingEntry] = useState<JournalEntry | null>(null);
  const [deletingEntry, setDeletingEntry] = useState<JournalEntry | null>(null);

  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<LifeReview | null>(null);
  const [viewingReview, setViewingReview] = useState<LifeReview | null>(null);
  const [deletingReview, setDeletingReview] = useState<LifeReview | null>(null);

  // Journal Form
  const [journalForm, setJournalForm] = useState({
    title: "",
    content: "",
    category: "mindset",
    mood: "Energized",
    entryDate: new Date().toISOString().split("T")[0],
  });

  // Review Form
  const [reviewForm, setReviewForm] = useState({
    periodMonth: 11,
    periodYear: 2026,
    whatWentWell: "",
    whatAccomplished: "",
    whatChallenged: "",
    whatLearned: "",
    whatShouldChange: "",
    whatMattersMost: "",
  });

  useEffect(() => {
    refreshData();
    const unsubscribe = DataRepository.subscribeToDataChanges(() => {
      refreshData();
    });
    return () => unsubscribe();
  }, []);

  const refreshData = () => {
    setEntries(DataRepository.getJournalEntries());
    setReviews(DataRepository.getLifeReviews());
  };

  // --- Journal Handlers ---
  const handleOpenNewEntry = () => {
    setEditingEntry(null);
    setJournalForm({
      title: "",
      content: "",
      category: "mindset",
      mood: "Energized",
      entryDate: new Date().toISOString().split("T")[0],
    });
    setIsJournalModalOpen(true);
  };

  const handleEditEntry = (entry: JournalEntry) => {
    setEditingEntry(entry);
    setJournalForm({
      title: entry.title,
      content: entry.content,
      category: entry.category,
      mood: entry.mood || "Energized",
      entryDate: entry.entryDate,
    });
    setIsJournalModalOpen(true);
  };

  const handleSaveJournalEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!journalForm.title.trim() || !journalForm.content.trim()) return;

    if (editingEntry) {
      DataRepository.updateJournalEntry(editingEntry.id, {
        title: journalForm.title.trim(),
        content: journalForm.content.trim(),
        category: journalForm.category,
        mood: journalForm.mood.trim(),
        entryDate: journalForm.entryDate,
      });
    } else {
      const newEntry: JournalEntry = {
        id: `jrn-${Date.now()}`,
        title: journalForm.title.trim(),
        content: journalForm.content.trim(),
        category: journalForm.category,
        mood: journalForm.mood.trim(),
        entryDate: journalForm.entryDate,
      };
      DataRepository.addJournalEntry(newEntry);
    }

    setIsJournalModalOpen(false);
    refreshData();
  };

  const handleConfirmDeleteEntry = () => {
    if (!deletingEntry) return;
    DataRepository.deleteJournalEntry(deletingEntry.id);
    setDeletingEntry(null);
    refreshData();
  };

  // --- Review Handlers ---
  const handleOpenNewReview = () => {
    const now = new Date();
    setEditingReview(null);
    setReviewForm({
      periodMonth: now.getMonth() + 1,
      periodYear: now.getFullYear(),
      whatWentWell: "",
      whatAccomplished: "",
      whatChallenged: "",
      whatLearned: "",
      whatShouldChange: "",
      whatMattersMost: "",
    });
    setIsReviewModalOpen(true);
  };

  const handleEditReview = (rev: LifeReview) => {
    setEditingReview(rev);
    setReviewForm({
      periodMonth: rev.periodMonth,
      periodYear: rev.periodYear,
      whatWentWell: rev.whatWentWell,
      whatAccomplished: rev.whatAccomplished,
      whatChallenged: rev.whatChallenged,
      whatLearned: rev.whatLearned,
      whatShouldChange: rev.whatShouldChange,
      whatMattersMost: rev.whatMattersMost,
    });
    setIsReviewModalOpen(true);
  };

  const handleSaveReview = (e: React.FormEvent) => {
    e.preventDefault();

    const reviewToSave: LifeReview = {
      id: `rev-${reviewForm.periodMonth}-${reviewForm.periodYear}`,
      periodMonth: Number(reviewForm.periodMonth),
      periodYear: Number(reviewForm.periodYear),
      whatWentWell: reviewForm.whatWentWell.trim(),
      whatAccomplished: reviewForm.whatAccomplished.trim(),
      whatChallenged: reviewForm.whatChallenged.trim(),
      whatLearned: reviewForm.whatLearned.trim(),
      whatShouldChange: reviewForm.whatShouldChange.trim(),
      whatMattersMost: reviewForm.whatMattersMost.trim(),
    };

    DataRepository.saveLifeReview(reviewToSave);
    setIsReviewModalOpen(false);
    refreshData();
  };

  const handleConfirmDeleteReview = () => {
    if (!deletingReview) return;
    DataRepository.deleteLifeReview(deletingReview.id);
    setDeletingReview(null);
    refreshData();
  };

  // Filtered Entries
  const filteredEntries = entries.filter((entry) => {
    const matchesSearch =
      entry.title.toLowerCase().includes(journalSearch.toLowerCase()) ||
      entry.content.toLowerCase().includes(journalSearch.toLowerCase()) ||
      entry.mood?.toLowerCase().includes(journalSearch.toLowerCase());
    const matchesCategory = categoryFilter === "all" || entry.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-accent uppercase tracking-wider mb-1">
            <BookOpen size={15} />
            <span>Module 07 • Life Journal & Monthly Reviews</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-primary tracking-tight">
            Personal Reflection & Governance
          </h1>
          <p className="text-xs sm:text-sm text-ink-secondary mt-1">
            Private sanctuary for honest inquiry, gratitude, and monthly life recalibration.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            onClick={handleOpenNewReview}
            className="px-3.5 sm:px-4 py-2.5 rounded-xl border border-accent bg-accent-subtle/70 text-accent-dark font-semibold text-xs tracking-wide hover:bg-accent-subtle transition shadow-card flex items-center space-x-1.5"
          >
            <Sparkles size={15} />
            <span>Conduct Monthly Review</span>
          </button>
          <button
            onClick={handleOpenNewEntry}
            className="px-3.5 sm:px-4 py-2.5 rounded-xl bg-primary text-white font-semibold text-xs tracking-wide hover:bg-primary-dark transition shadow-card flex items-center space-x-2"
          >
            <Plus size={16} className="text-accent" />
            <span>New Journal Entry</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto pb-1 gap-2 border-b border-ink-subtle">
        <button
          onClick={() => setActiveTab("journal")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center space-x-2 ${
            activeTab === "journal"
              ? "bg-primary text-white shadow-card"
              : "text-ink-secondary hover:text-ink-main hover:bg-surface"
          }`}
        >
          <PenTool size={14} />
          <span>Life Journal Entries ({entries.length})</span>
        </button>
        <button
          onClick={() => setActiveTab("reviews")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center space-x-2 ${
            activeTab === "reviews"
              ? "bg-primary text-white shadow-card"
              : "text-ink-secondary hover:text-ink-main hover:bg-surface"
          }`}
        >
          <Sparkles size={14} />
          <span>Monthly Governance Reviews ({reviews.length})</span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* TAB 1: Journal Entries */}
      {/* ========================================================= */}
      {activeTab === "journal" && (
        <div className="space-y-4">
          {/* Controls: Search, Filter */}
          <div className="bg-surface rounded-2xl p-4 border border-ink-subtle shadow-card flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-secondary" />
                <input
                  type="text"
                  placeholder="Search journal entries by title, thoughts, mood..."
                  value={journalSearch}
                  onChange={(e) => setJournalSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-ink-subtle bg-background text-ink-main focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Filter size={14} className="text-ink-secondary flex-shrink-0" />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="p-2 text-xs rounded-xl border border-ink-subtle bg-background text-ink-main focus:outline-none font-medium"
                >
                  {JOURNAL_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {filteredEntries.length === 0 ? (
            <EmptyState
              title="No journal entries found"
              description="Capture your daily observations, reflections on personal freedom and strategic clarity."
              actionLabel="Write First Entry"
              onAction={handleOpenNewEntry}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {filteredEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="bg-surface rounded-2xl p-5 sm:p-6 border border-ink-subtle shadow-card flex flex-col justify-between transition hover:border-accent/40"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3 gap-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-[11px] font-semibold text-accent-dark uppercase tracking-wider">
                          {entry.category.replace(/_/g, " ")}
                        </span>
                        {entry.mood && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent-subtle text-accent-dark border border-accent/20 font-medium">
                            {entry.mood}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center space-x-1">
                        <button
                          type="button"
                          onClick={() => setViewingEntry(entry)}
                          title="Read Entry"
                          className="p-1.5 rounded-lg text-ink-secondary hover:text-primary hover:bg-background transition"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEditEntry(entry)}
                          title="Edit Entry"
                          className="p-1.5 rounded-lg text-ink-secondary hover:text-primary hover:bg-background transition"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingEntry(entry)}
                          title="Delete Entry"
                          className="p-1.5 rounded-lg text-ink-secondary hover:text-status-danger hover:bg-background transition"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    <h3 className="font-serif font-bold text-primary text-xl mb-2 leading-snug">{entry.title}</h3>
                    <p className="text-xs text-ink-main/80 mb-4 leading-relaxed line-clamp-4 font-serif">
                      {entry.content}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-ink-subtle/70 flex items-center justify-between text-xs text-ink-secondary">
                    <span className="flex items-center space-x-1.5 font-mono text-[11px]">
                      <Calendar size={13} />
                      <span>{formatDate(entry.entryDate)}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setViewingEntry(entry)}
                      className="text-[11px] font-semibold text-primary hover:text-accent-dark transition"
                    >
                      Read full reflection →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: Monthly Reviews */}
      {/* ========================================================= */}
      {activeTab === "reviews" && (
        <div className="space-y-6">
          <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-accent/40 shadow-card flex items-start space-x-3.5 sm:space-x-4">
            <HelpCircle size={24} className="text-accent flex-shrink-0 mt-0.5" />
            <div>
              <h2 className="font-serif font-bold text-primary text-base">
                Six Core Governance Questions
              </h2>
              <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
                1. What went well? • 2. What did I accomplish? • 3. What challenged me? • 4. What did I learn? • 5. What should change? • 6. What matters most right now?
              </p>
            </div>
          </div>

          {reviews.length === 0 ? (
            <EmptyState
              title="No monthly reviews recorded yet"
              description="Complete your first end-of-month review to calibrate goals, evaluate metrics, and maintain intentional momentum."
              actionLabel="Start Monthly Review"
              onAction={handleOpenNewReview}
            />
          ) : (
            <div className="space-y-6">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-surface rounded-2xl p-5 sm:p-6 border border-ink-subtle shadow-card space-y-4"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-ink-subtle">
                    <div>
                      <h3 className="font-serif font-bold text-primary text-lg sm:text-xl">
                        Monthly Governance Review • {MONTH_NAMES[rev.periodMonth - 1]} {rev.periodYear}
                      </h3>
                      <p className="text-xs text-ink-secondary mt-0.5">
                        Six intentional answers to calibrate forward direction.
                      </p>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEditReview(rev)}
                        className="p-1.5 rounded-lg text-ink-secondary hover:text-primary hover:bg-background transition"
                        title="Edit Review"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => setDeletingReview(rev)}
                        className="p-1.5 rounded-lg text-ink-secondary hover:text-status-danger hover:bg-background transition"
                        title="Delete Review"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="p-3.5 rounded-xl bg-background border border-ink-subtle/80 space-y-1">
                      <span className="font-bold text-primary uppercase text-[10px] tracking-wider block">
                        1. What went well?
                      </span>
                      <p className="text-ink-main leading-relaxed">{rev.whatWentWell || "—"}</p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-background border border-ink-subtle/80 space-y-1">
                      <span className="font-bold text-primary uppercase text-[10px] tracking-wider block">
                        2. What did I accomplish?
                      </span>
                      <p className="text-ink-main leading-relaxed">{rev.whatAccomplished || "—"}</p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-background border border-ink-subtle/80 space-y-1">
                      <span className="font-bold text-accent-dark uppercase text-[10px] tracking-wider block">
                        3. What challenged me?
                      </span>
                      <p className="text-ink-main leading-relaxed">{rev.whatChallenged || "—"}</p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-background border border-ink-subtle/80 space-y-1">
                      <span className="font-bold text-primary uppercase text-[10px] tracking-wider block">
                        4. What did I learn?
                      </span>
                      <p className="text-ink-main leading-relaxed">{rev.whatLearned || "—"}</p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-background border border-ink-subtle/80 space-y-1">
                      <span className="font-bold text-primary uppercase text-[10px] tracking-wider block">
                        5. What should change?
                      </span>
                      <p className="text-ink-main leading-relaxed">{rev.whatShouldChange || "—"}</p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-background border border-accent/40 space-y-1">
                      <span className="font-bold text-accent-dark uppercase text-[10px] tracking-wider block">
                        6. What matters most right now?
                      </span>
                      <p className="text-ink-main font-semibold leading-relaxed">{rev.whatMattersMost || "—"}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* MODALS & DIALOGS */}
      {/* ========================================================= */}

      {/* JOURNAL ENTRY MODAL */}
      <CreateEditModal
        isOpen={isJournalModalOpen}
        onClose={() => setIsJournalModalOpen(false)}
        title={editingEntry ? "Edit Reflection" : "New Journal Reflection"}
        subtitle="Write freely about mindset, insights, questions, and personal vision."
      >
        <form onSubmit={handleSaveJournalEntry} className="space-y-4">
          <FormField label="Entry Title" required>
            <input
              type="text"
              required
              placeholder="e.g. Breaking through the first client threshold"
              value={journalForm.title}
              onChange={(e) => setJournalForm({ ...journalForm, title: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <FormField label="Category" required>
              <select
                value={journalForm.category}
                onChange={(e) => setJournalForm({ ...journalForm, category: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-bold text-ink-main focus:outline-none"
              >
                {JOURNAL_CATEGORIES.filter((c) => c.id !== "all").map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Date" required>
              <input
                type="date"
                required
                value={journalForm.entryDate}
                onChange={(e) => setJournalForm({ ...journalForm, entryDate: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
              />
            </FormField>

            <FormField label="Emotional State / Mood">
              <input
                type="text"
                placeholder="e.g. Grounded, Focused"
                value={journalForm.mood}
                onChange={(e) => setJournalForm({ ...journalForm, mood: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
              />
            </FormField>
          </div>

          <FormField label="Reflection Body" required>
            <textarea
              rows={6}
              required
              placeholder="What emerged today? Where did you notice resistance? What clarity did you gain?"
              value={journalForm.content}
              onChange={(e) => setJournalForm({ ...journalForm, content: e.target.value })}
              className="w-full p-3 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none font-serif leading-relaxed"
            />
          </FormField>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-ink-subtle">
            <button
              type="button"
              onClick={() => setIsJournalModalOpen(false)}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-ink-secondary hover:text-ink-main transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-dark transition shadow-card"
            >
              {editingEntry ? "Save Reflection" : "Save Entry"}
            </button>
          </div>
        </form>
      </CreateEditModal>

      {/* MONTHLY REVIEW MODAL */}
      <CreateEditModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        title={editingReview ? "Edit Monthly Governance Review" : "Conduct Monthly Review"}
        subtitle="Step back and evaluate the preceding month against your five-year trajectory."
      >
        <form onSubmit={handleSaveReview} className="space-y-4">
          <div className="grid grid-cols-2 gap-3.5">
            <FormField label="Month" required>
              <select
                value={reviewForm.periodMonth}
                onChange={(e) =>
                  setReviewForm({ ...reviewForm, periodMonth: Number(e.target.value) })
                }
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-bold text-ink-main focus:outline-none"
              >
                {MONTH_NAMES.map((m, idx) => (
                  <option key={idx} value={idx + 1}>
                    {m}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Year" required>
              <select
                value={reviewForm.periodYear}
                onChange={(e) =>
                  setReviewForm({ ...reviewForm, periodYear: Number(e.target.value) })
                }
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-bold text-ink-main focus:outline-none"
              >
                <option value={2026}>2026</option>
                <option value={2027}>2027</option>
                <option value={2028}>2028</option>
                <option value={2029}>2029</option>
                <option value={2030}>2030</option>
                <option value={2031}>2031</option>
              </select>
            </FormField>
          </div>

          <FormField label="1. What went well this month?">
            <textarea
              rows={2}
              placeholder="Key wins, momentum points, energizing experiences..."
              value={reviewForm.whatWentWell}
              onChange={(e) => setReviewForm({ ...reviewForm, whatWentWell: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
            />
          </FormField>

          <FormField label="2. What did I actually accomplish?">
            <textarea
              rows={2}
              placeholder="Concrete deliverables finished, proposals sent, clients signed..."
              value={reviewForm.whatAccomplished}
              onChange={(e) => setReviewForm({ ...reviewForm, whatAccomplished: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
            />
          </FormField>

          <FormField label="3. What challenged me or held me back?">
            <textarea
              rows={2}
              placeholder="Frictions, emotional blocks, distractions, bottlenecks..."
              value={reviewForm.whatChallenged}
              onChange={(e) => setReviewForm({ ...reviewForm, whatChallenged: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
            />
          </FormField>

          <FormField label="4. What did I learn?">
            <textarea
              rows={2}
              placeholder="Tactical insights, market lessons, self-knowledge..."
              value={reviewForm.whatLearned}
              onChange={(e) => setReviewForm({ ...reviewForm, whatLearned: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
            />
          </FormField>

          <FormField label="5. What should change going forward?">
            <textarea
              rows={2}
              placeholder="Habits to eliminate, processes to streamline, boundaries to set..."
              value={reviewForm.whatShouldChange}
              onChange={(e) => setReviewForm({ ...reviewForm, whatShouldChange: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
            />
          </FormField>

          <FormField label="6. What matters most right now?">
            <textarea
              rows={2}
              placeholder="The single essential lever for next month's cash and freedom trajectory..."
              value={reviewForm.whatMattersMost}
              onChange={(e) => setReviewForm({ ...reviewForm, whatMattersMost: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none font-semibold text-primary"
            />
          </FormField>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-ink-subtle">
            <button
              type="button"
              onClick={() => setIsReviewModalOpen(false)}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-ink-secondary hover:text-ink-main transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-dark transition shadow-card"
            >
              Save Monthly Review
            </button>
          </div>
        </form>
      </CreateEditModal>

      {/* VIEW JOURNAL ENTRY MODAL */}
      {viewingEntry && (
        <CreateEditModal
          isOpen={!!viewingEntry}
          onClose={() => setViewingEntry(null)}
          title={viewingEntry.title}
          subtitle={`${formatDate(viewingEntry.entryDate)} • ${viewingEntry.category.replace(/_/g, " ")}${
            viewingEntry.mood ? ` • Mood: ${viewingEntry.mood}` : ""
          }`}
        >
          <div className="space-y-4 text-xs">
            <div className="p-4 bg-background rounded-xl border border-ink-subtle font-serif leading-relaxed text-sm text-ink-main whitespace-pre-wrap">
              {viewingEntry.content}
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-ink-subtle">
              <button
                type="button"
                onClick={() => {
                  const e = viewingEntry;
                  setViewingEntry(null);
                  handleEditEntry(e);
                }}
                className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-dark transition"
              >
                Edit Reflection
              </button>
            </div>
          </div>
        </CreateEditModal>
      )}

      {/* CONFIRMATION DIALOGS */}
      <ConfirmationDialog
        isOpen={!!deletingEntry}
        onClose={() => setDeletingEntry(null)}
        onConfirm={handleConfirmDeleteEntry}
        title="Delete Journal Reflection?"
        description={`Are you sure you want to delete "${deletingEntry?.title}"?`}
        confirmLabel="Delete Reflection"
        variant="danger"
      />

      <ConfirmationDialog
        isOpen={!!deletingReview}
        onClose={() => setDeletingReview(null)}
        onConfirm={handleConfirmDeleteReview}
        title="Delete Monthly Review?"
        description={`Are you sure you want to delete the review for ${
          deletingReview ? MONTH_NAMES[deletingReview.periodMonth - 1] : ""
        } ${deletingReview?.periodYear}?`}
        confirmLabel="Delete Review"
        variant="danger"
      />
    </div>
  );
}
