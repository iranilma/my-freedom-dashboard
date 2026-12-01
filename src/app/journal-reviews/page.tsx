"use client";

import React, { useState, useEffect, useMemo } from "react";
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
  AlertCircle,
  Archive,
  ChevronDown,
} from "lucide-react";
import { CreateEditModal } from "@/components/ui/CreateEditModal";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";
import { RecordActionMenu } from "@/components/ui/RecordActionMenu";
import { FormField } from "@/components/ui/FormField";
import { EmptyState } from "@/components/ui/EmptyState";
import { FormattedText } from "@/components/ui/FormattedText";
import { RichTextArea } from "@/components/ui/RichTextArea";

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

type ReviewCompletionStatus = "completed" | "draft" | "not_started";

function getReviewStatus(rev?: LifeReview): ReviewCompletionStatus {
  if (!rev) return "not_started";
  const answers = [
    rev.whatWentWell,
    rev.whatAccomplished,
    rev.whatChallenged,
    rev.whatLearned,
    rev.whatShouldChange,
    rev.whatMattersMost,
  ];
  const filledCount = answers.filter((a) => a && a.trim().length > 0).length;
  if (rev.isDraft || filledCount < 6) {
    return filledCount === 0 ? "not_started" : "draft";
  }
  return "completed";
}

function formatPeriodKey(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

function parsePeriodKey(key: string): { year: number; month: number } {
  const [y, m] = key.split("-").map(Number);
  return { year: y || 2026, month: m || 11 };
}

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
  const [deletingReview, setDeletingReview] = useState<LifeReview | null>(null);

  // Monthly Review Archive State
  const [selectedPeriodKey, setSelectedPeriodKey] = useState<string>("");
  const [isSavingReview, setIsSavingReview] = useState(false);
  const [reviewSaveError, setReviewSaveError] = useState<string | null>(null);
  const [reviewSaveSuccess, setReviewSaveSuccess] = useState<string | null>(null);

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
    isDraft: false,
  });

  useEffect(() => {
    refreshData();
    DataRepository.syncLifeReviewsFromSupabase().then((res) => {
      if (res.synced) {
        refreshData();
      }
    });
    const unsubscribe = DataRepository.subscribeToDataChanges(() => {
      refreshData();
    });
    return () => unsubscribe();
  }, []);

  const refreshData = () => {
    setEntries(DataRepository.getJournalEntries());
    const loadedReviews = DataRepository.getLifeReviews();
    setReviews(loadedReviews);
  };

  // Build chronological (newest-first) archive options spanning existing reviews + active/recent months (2026–2031)
  const archivePeriods = useMemo(() => {
    const periodMap = new Map<
      string,
      {
        key: string;
        month: number;
        year: number;
        review?: LifeReview;
        status: ReviewCompletionStatus;
      }
    >();

    // 1. Add all existing reviews (preserves any historical or future period)
    for (const rev of reviews) {
      const key = formatPeriodKey(rev.periodYear, rev.periodMonth);
      periodMap.set(key, {
        key,
        month: rev.periodMonth,
        year: rev.periodYear,
        review: rev,
        status: getReviewStatus(rev),
      });
    }

    // 2. Ensure months from Nov 2026 up to current month (or at least current month) are available in archive
    const now = new Date();
    const currentYear = Math.max(2026, Math.min(2031, now.getFullYear()));
    const currentMonth = now.getFullYear() >= 2026 && now.getFullYear() <= 2031 ? now.getMonth() + 1 : 12;

    const startScore = 2026 * 12 + 11; // Nov 2026
    const endScore = Math.max(startScore, currentYear * 12 + currentMonth);

    for (let score = startScore; score <= endScore; score++) {
      const y = Math.floor((score - 1) / 12);
      const m = ((score - 1) % 12) + 1;
      const key = formatPeriodKey(y, m);
      if (!periodMap.has(key)) {
        periodMap.set(key, {
          key,
          month: m,
          year: y,
          review: undefined,
          status: "not_started",
        });
      }
    }

    // Sort newest first
    return Array.from(periodMap.values()).sort(
      (a, b) => b.year * 12 + b.month - (a.year * 12 + a.month)
    );
  }, [reviews]);

  // Auto-select most recent completed or active review on load
  useEffect(() => {
    if (selectedPeriodKey && archivePeriods.some((p) => p.key === selectedPeriodKey)) {
      return;
    }
    const mostRecentActive =
      archivePeriods.find((p) => p.status === "completed") ||
      archivePeriods.find((p) => p.status === "draft") ||
      archivePeriods[0];

    if (mostRecentActive) {
      setSelectedPeriodKey(mostRecentActive.key);
    }
  }, [archivePeriods, selectedPeriodKey]);

  const selectedArchiveEntry = useMemo(() => {
    return archivePeriods.find((p) => p.key === selectedPeriodKey) || archivePeriods[0];
  }, [archivePeriods, selectedPeriodKey]);

  const archiveCounts = useMemo(() => {
    let completed = 0;
    let draft = 0;
    for (const rev of reviews) {
      const st = getReviewStatus(rev);
      if (st === "completed") completed++;
      else if (st === "draft") draft++;
    }
    return { completed, draft };
  }, [reviews]);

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
  const handleOpenNewReview = (prefillMonth?: number, prefillYear?: number) => {
    const now = new Date();
    const targetMonth = prefillMonth ?? now.getMonth() + 1;
    const targetYear = prefillYear ?? Math.max(2026, now.getFullYear());
    const existing = reviews.find(
      (r) => r.periodMonth === targetMonth && r.periodYear === targetYear
    );

    setReviewSaveError(null);
    if (existing) {
      handleEditReview(existing);
      return;
    }

    setEditingReview(null);
    setReviewForm({
      periodMonth: targetMonth,
      periodYear: targetYear,
      whatWentWell: "",
      whatAccomplished: "",
      whatChallenged: "",
      whatLearned: "",
      whatShouldChange: "",
      whatMattersMost: "",
      isDraft: false,
    });
    setIsReviewModalOpen(true);
  };

  const handleEditReview = (rev: LifeReview) => {
    setReviewSaveError(null);
    setEditingReview(rev);
    setReviewForm({
      periodMonth: rev.periodMonth,
      periodYear: rev.periodYear,
      whatWentWell: rev.whatWentWell || "",
      whatAccomplished: rev.whatAccomplished || "",
      whatChallenged: rev.whatChallenged || "",
      whatLearned: rev.whatLearned || "",
      whatShouldChange: rev.whatShouldChange || "",
      whatMattersMost: rev.whatMattersMost || "",
      isDraft: Boolean(rev.isDraft),
    });
    setIsReviewModalOpen(true);
  };

  const handleSaveReview = async (e: React.FormEvent, saveAsDraft = false) => {
    e.preventDefault();
    setIsSavingReview(true);
    setReviewSaveError(null);
    setReviewSaveSuccess(null);

    try {
      const existingForPeriod = reviews.find(
        (r) =>
          r.periodMonth === Number(reviewForm.periodMonth) &&
          r.periodYear === Number(reviewForm.periodYear)
      );

      const reviewToSave: LifeReview = {
        id:
          editingReview?.id ||
          existingForPeriod?.id ||
          `rev-${reviewForm.periodMonth}-${reviewForm.periodYear}`,
        periodMonth: Number(reviewForm.periodMonth),
        periodYear: Number(reviewForm.periodYear),
        whatWentWell: reviewForm.whatWentWell.trimEnd(),
        whatAccomplished: reviewForm.whatAccomplished.trimEnd(),
        whatChallenged: reviewForm.whatChallenged.trimEnd(),
        whatLearned: reviewForm.whatLearned.trimEnd(),
        whatShouldChange: reviewForm.whatShouldChange.trimEnd(),
        whatMattersMost: reviewForm.whatMattersMost.trimEnd(),
        isDraft: saveAsDraft,
        createdAt: editingReview?.createdAt || existingForPeriod?.createdAt,
      };

      const result = await DataRepository.saveLifeReviewToSupabase(reviewToSave);
      if (result.error) {
        setReviewSaveError(`Saved locally, but cloud sync reported: ${result.error}`);
      } else {
        setReviewSaveSuccess(
          `${MONTH_NAMES[reviewToSave.periodMonth - 1]} ${reviewToSave.periodYear} review ${
            saveAsDraft ? "saved as draft" : "saved"
          }.`
        );
        setTimeout(() => setReviewSaveSuccess(null), 4500);
      }

      setSelectedPeriodKey(
        formatPeriodKey(reviewToSave.periodYear, reviewToSave.periodMonth)
      );
      setActiveTab("reviews");
      setIsReviewModalOpen(false);
      refreshData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to save monthly review.";
      setReviewSaveError(message);
    } finally {
      setIsSavingReview(false);
    }
  };

  const handleConfirmDeleteReview = async () => {
    if (!deletingReview) return;
    await DataRepository.deleteLifeReviewFromSupabase(deletingReview);
    setDeletingReview(null);
    setSelectedPeriodKey("");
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
            onClick={() => handleOpenNewReview()}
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
      {/* TAB 2: Monthly Reviews Archive */}
      {/* ========================================================= */}
      {activeTab === "reviews" && (
        <div className="space-y-6">
          {/* Save Success / Error Banner */}
          {reviewSaveSuccess && (
            <div className="p-3.5 rounded-xl bg-status-success/10 border border-status-success/30 text-status-success text-xs font-semibold flex items-center space-x-2">
              <CheckCircle2 size={16} />
              <span>{reviewSaveSuccess}</span>
            </div>
          )}
          {reviewSaveError && (
            <div className="p-3.5 rounded-xl bg-status-danger/10 border border-status-danger/30 text-status-danger text-xs font-semibold flex items-center space-x-2">
              <AlertCircle size={16} />
              <span>{reviewSaveError}</span>
            </div>
          )}

          {/* Archive Controls Bar */}
          <div className="bg-surface rounded-2xl p-4 sm:p-5 border border-ink-subtle shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start space-x-3">
              <div className="p-2.5 rounded-xl bg-accent-subtle/70 text-accent-dark flex-shrink-0">
                <Archive size={18} />
              </div>
              <div>
                <h2 className="font-serif font-bold text-primary text-base">
                  Monthly Governance Archive
                </h2>
                <p className="text-xs text-ink-secondary mt-0.5">
                  {archiveCounts.completed} Completed • {archiveCounts.draft} Draft{archiveCounts.draft === 1 ? "" : "s"} • Select any period to inspect or edit without clutter.
                </p>
              </div>
            </div>

            {/* Month / Year Dropdown Selector */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <label htmlFor="review-archive-select" className="text-[11px] font-bold uppercase tracking-wider text-ink-secondary whitespace-nowrap">
                Review Period:
              </label>
              <div className="relative min-w-[260px]">
                <select
                  id="review-archive-select"
                  value={selectedArchiveEntry?.key || ""}
                  onChange={(e) => setSelectedPeriodKey(e.target.value)}
                  className="w-full appearance-none pl-3.5 pr-9 py-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-bold text-primary focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                >
                  {archivePeriods.map((period) => {
                    const statusLabel =
                      period.status === "completed"
                        ? "Completed"
                        : period.status === "draft"
                        ? "Draft"
                        : "Not started";
                    return (
                      <option key={period.key} value={period.key}>
                        {MONTH_NAMES[period.month - 1]} {period.year} — {statusLabel}
                      </option>
                    );
                  })}
                </select>
                <ChevronDown
                  size={15}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-secondary pointer-events-none"
                />
              </div>
            </div>
          </div>

          {/* Selected Month Review View (Only 1 review displayed at a time) */}
          {selectedArchiveEntry && selectedArchiveEntry.review ? (
            <div className="bg-surface rounded-2xl p-5 sm:p-6 border border-ink-subtle shadow-card space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-ink-subtle">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-serif font-bold text-primary text-lg sm:text-xl">
                      Monthly Governance Review • {MONTH_NAMES[selectedArchiveEntry.month - 1]} {selectedArchiveEntry.year}
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                        selectedArchiveEntry.status === "completed"
                          ? "bg-status-success/10 text-status-success border-status-success/25"
                          : "bg-status-warning/10 text-status-warning border-status-warning/25"
                      }`}
                    >
                      {selectedArchiveEntry.status === "completed" ? "Completed" : "Draft"}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-ink-secondary">
                    <span>Six intentional answers to calibrate forward direction.</span>
                    {selectedArchiveEntry.review.updatedAt && (
                      <span className="inline-flex items-center space-x-1 font-mono text-[11px] text-ink-secondary">
                        <Clock size={12} />
                        <span>Last updated {formatDate(selectedArchiveEntry.review.updatedAt)}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-2 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => handleEditReview(selectedArchiveEntry.review!)}
                    className="px-3.5 py-2 rounded-xl border border-ink-subtle bg-background text-primary hover:bg-primary hover:text-white text-xs font-semibold transition flex items-center space-x-1.5"
                    title="Edit Review"
                  >
                    <Edit2 size={14} />
                    <span>Edit Review</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingReview(selectedArchiveEntry.review!)}
                    className="p-2 rounded-xl border border-ink-subtle text-ink-secondary hover:text-status-danger hover:bg-background transition"
                    title="Delete Review"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              {/* Six Governance Questions in Dedicated Cards (2-col desktop, 1-col mobile) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 text-xs">
                <div className="p-4 sm:p-5 rounded-xl bg-background border border-ink-subtle/80 space-y-2">
                  <span className="font-bold text-primary uppercase text-[11px] tracking-wider block pb-1.5 border-b border-ink-subtle/60">
                    1. What went well?
                  </span>
                  <FormattedText content={selectedArchiveEntry.review.whatWentWell} />
                </div>

                <div className="p-4 sm:p-5 rounded-xl bg-background border border-ink-subtle/80 space-y-2">
                  <span className="font-bold text-primary uppercase text-[11px] tracking-wider block pb-1.5 border-b border-ink-subtle/60">
                    2. What did I accomplish?
                  </span>
                  <FormattedText content={selectedArchiveEntry.review.whatAccomplished} />
                </div>

                <div className="p-4 sm:p-5 rounded-xl bg-background border border-ink-subtle/80 space-y-2">
                  <span className="font-bold text-accent-dark uppercase text-[11px] tracking-wider block pb-1.5 border-b border-ink-subtle/60">
                    3. What challenged me?
                  </span>
                  <FormattedText content={selectedArchiveEntry.review.whatChallenged} />
                </div>

                <div className="p-4 sm:p-5 rounded-xl bg-background border border-ink-subtle/80 space-y-2">
                  <span className="font-bold text-primary uppercase text-[11px] tracking-wider block pb-1.5 border-b border-ink-subtle/60">
                    4. What did I learn?
                  </span>
                  <FormattedText content={selectedArchiveEntry.review.whatLearned} />
                </div>

                <div className="p-4 sm:p-5 rounded-xl bg-background border border-ink-subtle/80 space-y-2">
                  <span className="font-bold text-primary uppercase text-[11px] tracking-wider block pb-1.5 border-b border-ink-subtle/60">
                    5. What should change?
                  </span>
                  <FormattedText content={selectedArchiveEntry.review.whatShouldChange} />
                </div>

                <div className="p-4 sm:p-5 rounded-xl bg-background border border-accent/40 space-y-2">
                  <span className="font-bold text-accent-dark uppercase text-[11px] tracking-wider block pb-1.5 border-b border-accent/25">
                    6. What matters most right now?
                  </span>
                  <FormattedText content={selectedArchiveEntry.review.whatMattersMost} />
                </div>
              </div>
            </div>
          ) : (
            <EmptyState
              title={`No review recorded for ${
                selectedArchiveEntry
                  ? `${MONTH_NAMES[selectedArchiveEntry.month - 1]} ${selectedArchiveEntry.year}`
                  : "this period"
              }`}
              description="Evaluate your six core governance questions for this month to preserve your strategic trajectory."
              actionLabel={
                selectedArchiveEntry
                  ? `Start ${MONTH_NAMES[selectedArchiveEntry.month - 1]} ${selectedArchiveEntry.year} Review`
                  : "Start Monthly Review"
              }
              onAction={() =>
                selectedArchiveEntry
                  ? handleOpenNewReview(selectedArchiveEntry.month, selectedArchiveEntry.year)
                  : handleOpenNewReview()
              }
            />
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
        title={
          editingReview
            ? `Edit Monthly Governance Review • ${MONTH_NAMES[editingReview.periodMonth - 1]} ${editingReview.periodYear}`
            : "Conduct Monthly Review"
        }
        subtitle="Step back and evaluate the preceding month against your five-year trajectory. Supports paragraphs, headings, bold text, and bullet/numbered lists."
        maxWidth="4xl"
      >
        <form onSubmit={(e) => handleSaveReview(e, false)} className="space-y-4">
          {reviewSaveError && (
            <div className="p-3 rounded-xl bg-status-danger/10 border border-status-danger/30 text-status-danger text-xs font-semibold flex items-center space-x-2">
              <AlertCircle size={15} />
              <span>{reviewSaveError}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3.5">
            <FormField label="Month" required>
              <select
                value={reviewForm.periodMonth}
                disabled={Boolean(editingReview)}
                onChange={(e) =>
                  setReviewForm({ ...reviewForm, periodMonth: Number(e.target.value) })
                }
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-bold text-ink-main focus:outline-none disabled:opacity-60"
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
                disabled={Boolean(editingReview)}
                onChange={(e) =>
                  setReviewForm({ ...reviewForm, periodYear: Number(e.target.value) })
                }
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-bold text-ink-main focus:outline-none disabled:opacity-60"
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

          {!editingReview &&
            (() => {
              const existingMatch = reviews.find(
                (r) =>
                  r.periodMonth === Number(reviewForm.periodMonth) &&
                  r.periodYear === Number(reviewForm.periodYear)
              );
              if (!existingMatch) return null;
              return (
                <div className="p-3 rounded-xl bg-accent-subtle/80 border border-accent/40 text-xs text-primary flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span>
                    A review for{" "}
                    <strong>
                      {MONTH_NAMES[existingMatch.periodMonth - 1]} {existingMatch.periodYear}
                    </strong>{" "}
                    already exists. Duplicate reviews are prevented.
                  </span>
                  <button
                    type="button"
                    onClick={() => handleEditReview(existingMatch)}
                    className="px-3 py-1.5 rounded-lg bg-primary text-white text-[11px] font-bold hover:bg-primary-dark transition self-start sm:self-auto whitespace-nowrap"
                  >
                    Load Existing Review
                  </button>
                </div>
              );
            })()}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="1. What went well this month?">
              <RichTextArea
                rows={5}
                placeholder="Key wins, momentum points, energizing experiences..."
                value={reviewForm.whatWentWell}
                onChange={(val) => setReviewForm({ ...reviewForm, whatWentWell: val })}
              />
            </FormField>

            <FormField label="2. What did I actually accomplish?">
              <RichTextArea
                rows={5}
                placeholder="Concrete deliverables finished, proposals sent, clients signed..."
                value={reviewForm.whatAccomplished}
                onChange={(val) => setReviewForm({ ...reviewForm, whatAccomplished: val })}
              />
            </FormField>

            <FormField label="3. What challenged me or held me back?">
              <RichTextArea
                rows={5}
                placeholder="Frictions, emotional blocks, distractions, bottlenecks..."
                value={reviewForm.whatChallenged}
                onChange={(val) => setReviewForm({ ...reviewForm, whatChallenged: val })}
              />
            </FormField>

            <FormField label="4. What did I learn?">
              <RichTextArea
                rows={5}
                placeholder="Tactical insights, market lessons, self-knowledge..."
                value={reviewForm.whatLearned}
                onChange={(val) => setReviewForm({ ...reviewForm, whatLearned: val })}
              />
            </FormField>

            <FormField label="5. What should change going forward?">
              <RichTextArea
                rows={5}
                placeholder="Habits to eliminate, processes to streamline, boundaries to set..."
                value={reviewForm.whatShouldChange}
                onChange={(val) => setReviewForm({ ...reviewForm, whatShouldChange: val })}
              />
            </FormField>

            <FormField label="6. What matters most right now?">
              <RichTextArea
                rows={5}
                placeholder="The single essential lever for next month's cash and freedom trajectory..."
                value={reviewForm.whatMattersMost}
                onChange={(val) => setReviewForm({ ...reviewForm, whatMattersMost: val })}
              />
            </FormField>
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-ink-subtle">
            <button
              type="button"
              disabled={isSavingReview}
              onClick={(e) => handleSaveReview(e, true)}
              className="px-4 py-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main text-xs font-semibold hover:bg-accent-subtle/40 transition disabled:opacity-50"
            >
              Save as Draft
            </button>

            <div className="flex items-center justify-end space-x-3">
              <button
                type="button"
                disabled={isSavingReview}
                onClick={() => setIsReviewModalOpen(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-ink-secondary hover:text-ink-main transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingReview}
                className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-dark transition shadow-card disabled:opacity-50"
              >
                {isSavingReview ? "Saving..." : "Save Monthly Review"}
              </button>
            </div>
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
