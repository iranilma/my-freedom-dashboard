"use client";

import React, { useState, useEffect } from "react";
import { DataRepository } from "@/services/dataRepository";
import { Goal, Task, SprintMonthPlan, GoalMilestone } from "@/types";
import { formatDate } from "@/lib/utils";
import {
  Target,
  CheckCircle2,
  Clock,
  Plus,
  Calendar,
  AlertTriangle,
  Flame,
  ListTodo,
  Search,
  Filter,
  Edit2,
  Trash2,
  Archive,
  Check,
  ChevronRight,
  TrendingUp,
  Sparkles,
  Layers,
  Flag,
  Circle,
} from "lucide-react";
import { CreateEditModal } from "@/components/ui/CreateEditModal";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";
import { RecordActionMenu } from "@/components/ui/RecordActionMenu";
import { FormField } from "@/components/ui/FormField";
import { EmptyState } from "@/components/ui/EmptyState";

const GOAL_CATEGORIES: Goal["category"][] = [
  "Financial Freedom",
  "Geographical Freedom",
  "Family",
  "Travel",
  "Home & Lifestyle",
  "Personal Development",
  "Wellbeing",
];

const TIMEFRAMES: { id: Goal["timeframe"]; label: string }[] = [
  { id: "long_term_2031", label: "Five-Year Vision (2031)" },
  { id: "annual", label: "Annual Target (2027)" },
  { id: "quarterly", label: "Quarterly Milestone (90-Day)" },
  { id: "monthly", label: "Monthly Focus" },
  { id: "weekly", label: "Weekly Sprint" },
];

export default function GoalsExecutionPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sprintPlans, setSprintPlans] = useState<SprintMonthPlan[]>([]);
  const [activeTab, setActiveTab] = useState<"90day" | "goals" | "tasks">("90day");

  // Filters & Search
  const [goalSearch, setGoalSearch] = useState("");
  const [goalCategoryFilter, setGoalCategoryFilter] = useState<string>("all");
  const [showArchivedGoals, setShowArchivedGoals] = useState(false);

  const [taskSearch, setTaskSearch] = useState("");
  const [taskPriorityFilter, setTaskPriorityFilter] = useState<string>("all");
  const [taskStatusFilter, setTaskStatusFilter] = useState<string>("all");
  const [showArchivedTasks, setShowArchivedTasks] = useState(false);

  // Modals
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [viewingGoal, setViewingGoal] = useState<Goal | null>(null);
  const [deletingGoal, setDeletingGoal] = useState<Goal | null>(null);

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  // Sprint Editing
  const [editingSprintMonth, setEditingSprintMonth] = useState<SprintMonthPlan | null>(null);
  const [sprintForm, setSprintForm] = useState({
    targetRange: "",
    targetAmount: "1500",
    focusDescription: "",
  });
  const [addingMilestoneMonthId, setAddingMilestoneMonthId] = useState<string | null>(null);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState("");

  // Goal Form
  const [goalForm, setGoalForm] = useState({
    title: "",
    description: "",
    category: "Financial Freedom" as Goal["category"],
    timeframe: "annual" as Goal["timeframe"],
    startDate: new Date().toISOString().split("T")[0],
    targetDate: "2027-12-31",
    status: "in_progress" as Goal["status"],
    priority: "high" as Goal["priority"],
    progress: 0,
  });

  // Task Form
  const [taskForm, setTaskForm] = useState({
    title: "",
    project: "Business Growth",
    dueDate: new Date().toISOString().split("T")[0],
    priority: "high" as Task["priority"],
    status: "not_started" as Task["status"],
    notes: "",
  });

  useEffect(() => {
    refreshData();
    const unsubscribe = DataRepository.subscribeToDataChanges(() => {
      refreshData();
    });
    return () => unsubscribe();
  }, [showArchivedGoals, showArchivedTasks]);

  const refreshData = () => {
    setGoals(DataRepository.getGoals(showArchivedGoals));
    setTasks(DataRepository.getTasks(showArchivedTasks));
    setSprintPlans(DataRepository.getSprintPlans());
  };

  // --- Goal Handlers ---
  const handleOpenNewGoal = () => {
    setEditingGoal(null);
    setGoalForm({
      title: "",
      description: "",
      category: "Financial Freedom",
      timeframe: "annual",
      startDate: new Date().toISOString().split("T")[0],
      targetDate: "2027-12-31",
      status: "in_progress",
      priority: "high",
      progress: 0,
    });
    setIsGoalModalOpen(true);
  };

  const handleEditGoal = (goal: Goal) => {
    setEditingGoal(goal);
    setGoalForm({
      title: goal.title,
      description: goal.description || "",
      category: goal.category,
      timeframe: goal.timeframe,
      startDate: goal.startDate || new Date().toISOString().split("T")[0],
      targetDate: goal.targetDate,
      status: goal.status,
      priority: goal.priority,
      progress: goal.progress || 0,
    });
    setIsGoalModalOpen(true);
  };

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalForm.title.trim()) return;

    if (editingGoal) {
      DataRepository.updateGoal(editingGoal.id, {
        title: goalForm.title.trim(),
        description: goalForm.description.trim(),
        category: goalForm.category,
        timeframe: goalForm.timeframe,
        startDate: goalForm.startDate,
        targetDate: goalForm.targetDate,
        status: goalForm.status,
        priority: goalForm.priority,
        progress: Number(goalForm.progress) || 0,
      });
    } else {
      const newGoal: Goal = {
        id: `goal-${Date.now()}`,
        title: goalForm.title.trim(),
        description: goalForm.description.trim(),
        category: goalForm.category,
        timeframe: goalForm.timeframe,
        startDate: goalForm.startDate,
        targetDate: goalForm.targetDate,
        status: goalForm.status,
        priority: goalForm.priority,
        progress: Number(goalForm.progress) || 0,
        isArchived: false,
      };
      DataRepository.addGoal(newGoal);
    }

    setIsGoalModalOpen(false);
    refreshData();
  };

  const handleUpdateProgress = (goalId: string, currentProgress: number, delta: number) => {
    const newProgress = Math.min(100, Math.max(0, currentProgress + delta));
    const newStatus: Goal["status"] =
      newProgress === 100 ? "completed" : newProgress > 0 ? "in_progress" : "not_started";
    DataRepository.updateGoalProgress(goalId, newProgress, newStatus);
    refreshData();
  };

  const handleArchiveGoal = (goal: Goal) => {
    if (goal.isArchived) {
      DataRepository.restoreGoal(goal.id);
    } else {
      DataRepository.archiveGoal(goal.id);
    }
    refreshData();
  };

  const handleConfirmDeleteGoal = () => {
    if (!deletingGoal) return;
    DataRepository.deleteGoal(deletingGoal.id);
    setDeletingGoal(null);
    refreshData();
  };

  // --- Task Handlers ---
  const handleOpenNewTask = () => {
    setEditingTask(null);
    setTaskForm({
      title: "",
      project: "Business Growth",
      dueDate: new Date().toISOString().split("T")[0],
      priority: "high",
      status: "not_started",
      notes: "",
    });
    setIsTaskModalOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setTaskForm({
      title: task.title,
      project: task.project || "Business Growth",
      dueDate: task.dueDate || new Date().toISOString().split("T")[0],
      priority: task.priority,
      status: task.status,
      notes: task.notes || "",
    });
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskForm.title.trim()) return;

    if (editingTask) {
      DataRepository.updateTask(editingTask.id, {
        title: taskForm.title.trim(),
        project: taskForm.project.trim(),
        dueDate: taskForm.dueDate,
        priority: taskForm.priority,
        status: taskForm.status,
        notes: taskForm.notes.trim() || undefined,
      });
    } else {
      const newTask: Task = {
        id: `task-${Date.now()}`,
        title: taskForm.title.trim(),
        project: taskForm.project.trim(),
        dueDate: taskForm.dueDate,
        priority: taskForm.priority,
        status: taskForm.status,
        notes: taskForm.notes.trim() || undefined,
        isArchived: false,
      };
      DataRepository.addTask(newTask);
    }

    setIsTaskModalOpen(false);
    refreshData();
  };

  const handleToggleTaskStatus = (taskId: string, currentStatus: Task["status"]) => {
    const nextStatus = currentStatus === "completed" ? "in_progress" : "completed";
    DataRepository.updateTaskStatus(taskId, nextStatus);
    refreshData();
  };

  const handleArchiveTask = (task: Task) => {
    if (task.isArchived) {
      DataRepository.restoreTask(task.id);
    } else {
      DataRepository.archiveTask(task.id);
    }
    refreshData();
  };

  const handleConfirmDeleteTask = () => {
    if (!deletingTask) return;
    DataRepository.deleteTask(deletingTask.id);
    setDeletingTask(null);
    refreshData();
  };

  // --- Sprint Month Handlers ---
  const handleOpenEditSprint = (sprint: SprintMonthPlan) => {
    setEditingSprintMonth(sprint);
    setSprintForm({
      targetRange: sprint.targetRange,
      targetAmount: String(sprint.targetAmount),
      focusDescription: sprint.focusDescription,
    });
  };

  const handleSaveSprintMonth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSprintMonth) return;

    DataRepository.updateSprintMonth(editingSprintMonth.id, {
      targetRange: sprintForm.targetRange,
      targetAmount: parseFloat(sprintForm.targetAmount) || 0,
      focusDescription: sprintForm.focusDescription.trim(),
    });

    setEditingSprintMonth(null);
    refreshData();
  };

  const handleToggleSprintMilestone = (sprintMonthId: string, milestoneId: string) => {
    DataRepository.toggleSprintMilestone(sprintMonthId, milestoneId);
    refreshData();
  };

  const handleAddMilestone = (sprintMonthId: string) => {
    if (!newMilestoneTitle.trim()) return;
    const newM: GoalMilestone = {
      id: `ms-${Date.now()}`,
      title: newMilestoneTitle.trim(),
      targetDate: new Date().toISOString().split("T")[0],
      isCompleted: false,
    };
    DataRepository.addSprintMilestone(sprintMonthId, newM);
    setNewMilestoneTitle("");
    setAddingMilestoneMonthId(null);
    refreshData();
  };

  const handleDeleteSprintMilestone = (sprintMonthId: string, milestoneId: string) => {
    DataRepository.deleteSprintMilestone(sprintMonthId, milestoneId);
    refreshData();
  };

  // Filtered Goals
  const filteredGoals = goals.filter((g) => {
    const matchesSearch =
      g.title.toLowerCase().includes(goalSearch.toLowerCase()) ||
      g.description?.toLowerCase().includes(goalSearch.toLowerCase());
    const matchesCategory = goalCategoryFilter === "all" || g.category === goalCategoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Filtered Tasks
  const filteredTasks = tasks.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(taskSearch.toLowerCase()) ||
      t.project?.toLowerCase().includes(taskSearch.toLowerCase());
    const matchesPriority = taskPriorityFilter === "all" || t.priority === taskPriorityFilter;
    const matchesStatus = taskStatusFilter === "all" || t.status === taskStatusFilter;
    return matchesSearch && matchesPriority && matchesStatus;
  });

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-accent uppercase tracking-wider mb-1">
            <Target size={15} />
            <span>Module 04 • Goals & Execution</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-primary tracking-tight">
            Vision 2031 & 90-Day Execution
          </h1>
          <p className="text-xs sm:text-sm text-ink-secondary mt-1">
            Bridging five-year aspiration with quarterly collected-cash milestones and daily action.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            onClick={handleOpenNewTask}
            className="px-3.5 sm:px-4 py-2.5 rounded-xl border border-ink-subtle bg-surface text-ink-main font-semibold text-xs hover:bg-background transition shadow-card flex items-center space-x-1.5"
          >
            <ListTodo size={15} className="text-primary" />
            <span>+ New Task</span>
          </button>
          <button
            onClick={handleOpenNewGoal}
            className="px-3.5 sm:px-4 py-2.5 rounded-xl bg-primary text-white font-semibold text-xs tracking-wide hover:bg-primary-dark transition shadow-card flex items-center space-x-2"
          >
            <Plus size={16} className="text-accent" />
            <span>Add Goal</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto pb-1 gap-2 border-b border-ink-subtle">
        <button
          onClick={() => setActiveTab("90day")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center space-x-2 ${
            activeTab === "90day"
              ? "bg-primary text-white shadow-card"
              : "text-ink-secondary hover:text-ink-main hover:bg-surface"
          }`}
        >
          <Flame size={14} className="text-accent" />
          <span>Initial 90-Day Plan (Dec 26 – Feb 27)</span>
        </button>
        <button
          onClick={() => setActiveTab("goals")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center space-x-2 ${
            activeTab === "goals"
              ? "bg-primary text-white shadow-card"
              : "text-ink-secondary hover:text-ink-main hover:bg-surface"
          }`}
        >
          <Target size={14} />
          <span>Strategic Goals Hierarchy ({goals.length})</span>
        </button>
        <button
          onClick={() => setActiveTab("tasks")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center space-x-2 ${
            activeTab === "tasks"
              ? "bg-primary text-white shadow-card"
              : "text-ink-secondary hover:text-ink-main hover:bg-surface"
          }`}
        >
          <ListTodo size={14} />
          <span>Execution Tasks ({tasks.length})</span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* TAB 1: Initial 90-Day Plan */}
      {/* ========================================================= */}
      {activeTab === "90day" && (
        <div className="space-y-6">
          <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-accent/40 shadow-card flex items-start space-x-3.5 sm:space-x-4">
            <Flame size={24} className="text-accent flex-shrink-0 mt-0.5" />
            <div>
              <h2 className="font-serif font-bold text-primary text-base">
                Execution Sprint: 27 November 2026 – 25 February 2027
              </h2>
              <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
                Aggressive focus on cash collection milestones rather than passive projections.
                Click any milestone to toggle completion status. Edit targets or add new deliverables per month.
              </p>
            </div>
          </div>

          {/* Sprint Months Grid (Responsive: 1 col mobile, 2 col iPad/tablet, 3 col desktop) */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {sprintPlans.map((sprint) => (
              <div
                key={sprint.id}
                className="bg-surface rounded-2xl p-5 sm:p-6 border border-ink-subtle shadow-card flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold text-accent-dark uppercase tracking-wider block">
                      {sprint.period}
                    </span>
                    <button
                      onClick={() => handleOpenEditSprint(sprint)}
                      title="Edit Month Targets"
                      className="p-1 rounded-lg text-ink-secondary hover:text-primary hover:bg-background transition"
                    >
                      <Edit2 size={13} />
                    </button>
                  </div>

                  <h3 className="font-serif font-bold text-primary text-xl mb-1.5 leading-snug">
                    Target: {sprint.targetRange}
                  </h3>
                  <p className="text-xs text-ink-secondary mb-4 leading-relaxed">
                    {sprint.focusDescription}
                  </p>

                  {/* Milestones list */}
                  <div className="space-y-2 text-xs">
                    {sprint.milestones.map((m) => (
                      <div
                        key={m.id}
                        className="group flex items-start justify-between p-1.5 rounded-lg hover:bg-background transition"
                      >
                        <button
                          type="button"
                          onClick={() => handleToggleSprintMilestone(sprint.id, m.id)}
                          className="flex items-start space-x-2 text-left flex-1"
                        >
                          {m.isCompleted ? (
                            <CheckCircle2 size={15} className="text-status-success flex-shrink-0 mt-0.5" />
                          ) : (
                            <Clock size={15} className="text-ink-secondary flex-shrink-0 mt-0.5" />
                          )}
                          <span
                            className={`${
                              m.isCompleted ? "line-through text-ink-secondary" : "text-ink-main font-medium"
                            }`}
                          >
                            {m.title}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSprintMilestone(sprint.id, m.id)}
                          title="Remove milestone"
                          className="opacity-0 group-hover:opacity-100 p-1 text-ink-secondary hover:text-status-danger transition"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}

                    {/* Add Milestone Form */}
                    {addingMilestoneMonthId === sprint.id ? (
                      <div className="pt-2 flex items-center space-x-2">
                        <input
                          type="text"
                          placeholder="New milestone title..."
                          value={newMilestoneTitle}
                          onChange={(e) => setNewMilestoneTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleAddMilestone(sprint.id);
                            }
                          }}
                          className="flex-1 p-2 text-xs rounded-xl border border-ink-subtle bg-background text-ink-main focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddMilestone(sprint.id)}
                          className="p-2 rounded-xl bg-primary text-white hover:bg-primary-dark text-xs"
                        >
                          Add
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAddingMilestoneMonthId(null);
                            setNewMilestoneTitle("");
                          }}
                          className="p-2 text-xs text-ink-secondary hover:text-ink-main"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setAddingMilestoneMonthId(sprint.id)}
                        className="text-[11px] font-semibold text-accent-dark hover:text-primary transition pt-1 flex items-center space-x-1"
                      >
                        <Plus size={13} />
                        <span>Add Deliverable Milestone</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-5 pt-3.5 border-t border-ink-subtle text-[11px] text-ink-secondary flex justify-between items-center">
                  <span>Cash Target</span>
                  <span className="font-mono font-bold text-primary text-xs">
                    ${sprint.targetAmount.toLocaleString()} collected
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: Strategic Goals Hierarchy */}
      {/* ========================================================= */}
      {activeTab === "goals" && (
        <div className="space-y-4">
          {/* Controls */}
          <div className="bg-surface rounded-2xl p-4 border border-ink-subtle shadow-card flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-secondary" />
                <input
                  type="text"
                  placeholder="Search goals by title, vision, category..."
                  value={goalSearch}
                  onChange={(e) => setGoalSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-ink-subtle bg-background text-ink-main focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Filter size={14} className="text-ink-secondary flex-shrink-0" />
                <select
                  value={goalCategoryFilter}
                  onChange={(e) => setGoalCategoryFilter(e.target.value)}
                  className="p-2 text-xs rounded-xl border border-ink-subtle bg-background text-ink-main focus:outline-none font-medium"
                >
                  <option value="all">All Categories</option>
                  {GOAL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3">
              <label className="flex items-center space-x-2 text-xs text-ink-secondary cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showArchivedGoals}
                  onChange={(e) => setShowArchivedGoals(e.target.checked)}
                  className="rounded border-ink-subtle text-primary focus:ring-primary"
                />
                <span>Show Archived</span>
              </label>
            </div>
          </div>

          {filteredGoals.length === 0 ? (
            <EmptyState
              title="No strategic goals found"
              description="Define actionable goals bridging 2031 lifestyle vision to current quarterly sprints."
              actionLabel="Add Strategic Goal"
              onAction={handleOpenNewGoal}
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
              {filteredGoals.map((goal) => {
                const isFinished = goal.progress === 100 || goal.status === "completed";
                return (
                  <div
                    key={goal.id}
                    className={`bg-surface rounded-2xl p-5 sm:p-6 border border-ink-subtle shadow-card flex flex-col justify-between transition ${
                      goal.isArchived ? "opacity-60 bg-background/30" : ""
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3 gap-2">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-semibold text-accent-dark uppercase tracking-wider">
                            {goal.category}
                          </span>
                          {goal.isArchived && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-ink-subtle text-ink-secondary uppercase">
                              Archived
                            </span>
                          )}
                        </div>

                        <div className="flex items-center space-x-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              goal.priority === "critical"
                                ? "bg-status-danger/10 text-status-danger border border-status-danger/20"
                                : goal.priority === "high"
                                ? "bg-accent-subtle text-accent-dark border border-accent/30"
                                : "bg-background text-ink-secondary border border-ink-subtle"
                            }`}
                          >
                            {goal.priority}
                          </span>
                          <RecordActionMenu
                            onView={() => setViewingGoal(goal)}
                            onEdit={() => handleEditGoal(goal)}
                            onArchive={() => handleArchiveGoal(goal)}
                            onDelete={() => setDeletingGoal(goal)}
                            isArchived={goal.isArchived}
                          />
                        </div>
                      </div>

                      <h3 className="font-serif font-bold text-primary text-xl mb-1.5 leading-snug">
                        {goal.title}
                      </h3>
                      <p className="text-xs text-ink-secondary mb-4 leading-relaxed">{goal.description}</p>
                    </div>

                    <div>
                      {/* Progress bar with interactive steppers */}
                      <div className="space-y-1.5 mb-4">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-ink-secondary">Progress</span>
                          <div className="flex items-center space-x-2">
                            <button
                              type="button"
                              onClick={() => handleUpdateProgress(goal.id, goal.progress, -10)}
                              className="w-5 h-5 rounded bg-background border border-ink-subtle text-xs flex items-center justify-center hover:bg-ink-subtle transition"
                            >
                              -
                            </button>
                            <span className="font-mono font-bold text-primary text-xs w-9 text-center">
                              {goal.progress}%
                            </span>
                            <button
                              type="button"
                              onClick={() => handleUpdateProgress(goal.id, goal.progress, 10)}
                              className="w-5 h-5 rounded bg-background border border-ink-subtle text-xs flex items-center justify-center hover:bg-ink-subtle transition"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        <div className="w-full bg-background rounded-full h-2 overflow-hidden border border-ink-subtle">
                          <div
                            className={`h-full transition-all duration-300 rounded-full ${
                              isFinished ? "bg-status-success" : "bg-primary"
                            }`}
                            style={{ width: `${goal.progress}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-ink-subtle/70 text-xs text-ink-secondary">
                        <span className="capitalize">{goal.timeframe.replace(/_/g, " ")}</span>
                        <span>Target: {formatDate(goal.targetDate)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 3: Execution Tasks */}
      {/* ========================================================= */}
      {activeTab === "tasks" && (
        <div className="space-y-4">
          {/* Controls */}
          <div className="bg-surface rounded-2xl p-4 border border-ink-subtle shadow-card flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-secondary" />
                <input
                  type="text"
                  placeholder="Search tasks by action, project..."
                  value={taskSearch}
                  onChange={(e) => setTaskSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-ink-subtle bg-background text-ink-main focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Filter size={14} className="text-ink-secondary flex-shrink-0" />
                <select
                  value={taskPriorityFilter}
                  onChange={(e) => setTaskPriorityFilter(e.target.value)}
                  className="p-2 text-xs rounded-xl border border-ink-subtle bg-background text-ink-main focus:outline-none font-medium"
                >
                  <option value="all">All Priorities</option>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>

                <select
                  value={taskStatusFilter}
                  onChange={(e) => setTaskStatusFilter(e.target.value)}
                  className="p-2 text-xs rounded-xl border border-ink-subtle bg-background text-ink-main focus:outline-none font-medium"
                >
                  <option value="all">All Statuses</option>
                  <option value="not_started">Not Started</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3">
              <label className="flex items-center space-x-2 text-xs text-ink-secondary cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showArchivedTasks}
                  onChange={(e) => setShowArchivedTasks(e.target.checked)}
                  className="rounded border-ink-subtle text-primary focus:ring-primary"
                />
                <span>Show Archived</span>
              </label>
            </div>
          </div>

          <div className="bg-surface rounded-2xl border border-ink-subtle shadow-card overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-ink-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-serif font-bold text-primary text-base">Execution Tasks</h2>
                <p className="text-xs text-ink-secondary mt-0.5">
                  Showing {filteredTasks.length} of {tasks.length} tasks • Click checkbox to toggle done
                </p>
              </div>
              <span className="text-[11px] text-ink-secondary bg-background px-2.5 py-1 rounded-lg border border-ink-subtle self-start sm:self-auto">
                {tasks.filter((t) => t.status === "completed" && !t.isArchived).length} Completed
              </span>
            </div>

            {filteredTasks.length === 0 ? (
              <EmptyState
                title="No tasks found"
                description={
                  taskSearch || taskPriorityFilter !== "all" || taskStatusFilter !== "all"
                    ? "Try adjusting your filters or search terms."
                    : "Add priority action items to drive your monthly collected cash target."
                }
                actionLabel="Create Task"
                onAction={handleOpenNewTask}
              />
            ) : (
              <div className="overflow-x-auto -mx-4 sm:mx-0">
                <table className="w-full text-left text-xs min-w-[650px]">
                  <thead className="bg-background/80 text-ink-secondary font-semibold uppercase tracking-wider border-b border-ink-subtle">
                    <tr>
                      <th className="py-3 px-4 w-10">Done</th>
                      <th className="py-3 px-4">Task Description</th>
                      <th className="py-3 px-4">Project / Stream</th>
                      <th className="py-3 px-4">Priority</th>
                      <th className="py-3 px-4">Due Date</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink-subtle/60 text-ink-main">
                    {filteredTasks.map((task) => {
                      const isDone = task.status === "completed";
                      return (
                        <tr
                          key={task.id}
                          className={`hover:bg-background/50 transition ${
                            task.isArchived ? "opacity-60 bg-background/20" : ""
                          }`}
                        >
                          <td className="py-3 px-4">
                            <input
                              type="checkbox"
                              checked={isDone}
                              onChange={() => handleToggleTaskStatus(task.id, task.status)}
                              className="rounded border-ink-subtle text-primary focus:ring-primary cursor-pointer w-4 h-4"
                            />
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`font-semibold ${
                                isDone ? "line-through text-ink-secondary" : "text-primary"
                              }`}
                            >
                              {task.title}
                            </span>
                            {task.notes && (
                              <div className="text-[10px] text-ink-secondary mt-0.5">{task.notes}</div>
                            )}
                          </td>
                          <td className="py-3 px-4 text-ink-secondary">
                            <span className="px-2 py-0.5 rounded bg-background border border-ink-subtle font-medium text-[11px]">
                              {task.project}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                task.priority === "critical"
                                  ? "bg-status-danger/10 text-status-danger border border-status-danger/20"
                                  : task.priority === "high"
                                  ? "bg-accent-subtle text-accent-dark border border-accent/30"
                                  : "bg-background text-ink-secondary border border-ink-subtle"
                              }`}
                            >
                              {task.priority}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px] text-ink-secondary">
                            {formatDate(task.dueDate)}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <RecordActionMenu
                              onEdit={() => handleEditTask(task)}
                              onArchive={() => handleArchiveTask(task)}
                              onDelete={() => setDeletingTask(task)}
                              isArchived={task.isArchived}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODALS & DIALOGS */}
      {/* ========================================================= */}

      {/* GOAL CREATE / EDIT MODAL */}
      <CreateEditModal
        isOpen={isGoalModalOpen}
        onClose={() => setIsGoalModalOpen(false)}
        title={editingGoal ? "Edit Strategic Goal" : "Create Strategic Goal"}
        subtitle="Align long-term vision with measurable milestone delivery."
      >
        <form onSubmit={handleSaveGoal} className="space-y-4">
          <FormField label="Goal Title" required>
            <input
              type="text"
              required
              placeholder="e.g. Reach US$10,000/mo personal net income"
              value={goalForm.title}
              onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <FormField label="Category" required>
              <select
                value={goalForm.category}
                onChange={(e) =>
                  setGoalForm({ ...goalForm, category: e.target.value as Goal["category"] })
                }
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-bold text-ink-main focus:outline-none"
              >
                {GOAL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Timeframe" required>
              <select
                value={goalForm.timeframe}
                onChange={(e) =>
                  setGoalForm({ ...goalForm, timeframe: e.target.value as Goal["timeframe"] })
                }
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-bold text-ink-main focus:outline-none"
              >
                {TIMEFRAMES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <FormField label="Start Date">
              <input
                type="date"
                value={goalForm.startDate}
                onChange={(e) => setGoalForm({ ...goalForm, startDate: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
              />
            </FormField>

            <FormField label="Target Date" required>
              <input
                type="date"
                required
                value={goalForm.targetDate}
                onChange={(e) => setGoalForm({ ...goalForm, targetDate: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
              />
            </FormField>

            <FormField label="Priority" required>
              <select
                value={goalForm.priority}
                onChange={(e) =>
                  setGoalForm({ ...goalForm, priority: e.target.value as Goal["priority"] })
                }
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-bold text-ink-main focus:outline-none"
              >
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <FormField label="Status" required>
              <select
                value={goalForm.status}
                onChange={(e) =>
                  setGoalForm({ ...goalForm, status: e.target.value as Goal["status"] })
                }
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-bold text-ink-main focus:outline-none"
              >
                <option value="not_started">Not Started</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="on_hold">On Hold</option>
              </select>
            </FormField>

            <FormField label="Current Progress (%)">
              <input
                type="number"
                min="0"
                max="100"
                value={goalForm.progress}
                onChange={(e) => setGoalForm({ ...goalForm, progress: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-mono font-bold text-ink-main focus:outline-none"
              />
            </FormField>
          </div>

          <FormField label="Goal Description & Why it Matters">
            <textarea
              rows={3}
              placeholder="Why this milestone is essential to the 2031 lifestyle vision..."
              value={goalForm.description}
              onChange={(e) => setGoalForm({ ...goalForm, description: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
            />
          </FormField>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-ink-subtle">
            <button
              type="button"
              onClick={() => setIsGoalModalOpen(false)}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-ink-secondary hover:text-ink-main transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-dark transition shadow-card"
            >
              {editingGoal ? "Save Goal" : "Create Goal"}
            </button>
          </div>
        </form>
      </CreateEditModal>

      {/* TASK CREATE / EDIT MODAL */}
      <CreateEditModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        title={editingTask ? "Edit Action Task" : "Create New Task"}
        subtitle="Manage daily priorities that drive milestone completion."
      >
        <form onSubmit={handleSaveTask} className="space-y-4">
          <FormField label="Task Title" required>
            <input
              type="text"
              required
              placeholder="e.g. Send proposal to London Clinic"
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <FormField label="Project / Workstream" required>
              <input
                type="text"
                required
                placeholder="Business Growth"
                value={taskForm.project}
                onChange={(e) => setTaskForm({ ...taskForm, project: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
              />
            </FormField>

            <FormField label="Priority" required>
              <select
                value={taskForm.priority}
                onChange={(e) =>
                  setTaskForm({ ...taskForm, priority: e.target.value as Task["priority"] })
                }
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
                value={taskForm.status}
                onChange={(e) =>
                  setTaskForm({ ...taskForm, status: e.target.value as Task["status"] })
                }
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-bold text-ink-main focus:outline-none"
              >
                <option value="not_started">Not Started</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </FormField>
          </div>

          <FormField label="Due Date" required>
            <input
              type="date"
              required
              value={taskForm.dueDate}
              onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
            />
          </FormField>

          <FormField label="Task Notes">
            <textarea
              rows={2}
              placeholder="Next action steps, links, context..."
              value={taskForm.notes}
              onChange={(e) => setTaskForm({ ...taskForm, notes: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
            />
          </FormField>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-ink-subtle">
            <button
              type="button"
              onClick={() => setIsTaskModalOpen(false)}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-ink-secondary hover:text-ink-main transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-dark transition shadow-card"
            >
              {editingTask ? "Save Task" : "Create Task"}
            </button>
          </div>
        </form>
      </CreateEditModal>

      {/* SPRINT MONTH TARGET EDIT MODAL */}
      {editingSprintMonth && (
        <CreateEditModal
          isOpen={!!editingSprintMonth}
          onClose={() => setEditingSprintMonth(null)}
          title={`Edit Sprint: ${editingSprintMonth.monthName}`}
          subtitle="Adjust target range, collected cash target and monthly focus description."
        >
          <form onSubmit={handleSaveSprintMonth} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <FormField label="Target Range Text" required>
                <input
                  type="text"
                  required
                  placeholder="US$1,000 – $1,500"
                  value={sprintForm.targetRange}
                  onChange={(e) => setSprintForm({ ...sprintForm, targetRange: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
                />
              </FormField>

              <FormField label="Cash Collection Target ($)" required>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={sprintForm.targetAmount}
                  onChange={(e) => setSprintForm({ ...sprintForm, targetAmount: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-mono font-bold text-ink-main focus:outline-none"
                />
              </FormField>
            </div>

            <FormField label="Focus Description" required>
              <textarea
                rows={3}
                required
                value={sprintForm.focusDescription}
                onChange={(e) => setSprintForm({ ...sprintForm, focusDescription: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
              />
            </FormField>

            <div className="flex items-center justify-end space-x-3 pt-3 border-t border-ink-subtle">
              <button
                type="button"
                onClick={() => setEditingSprintMonth(null)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-ink-secondary hover:text-ink-main transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-dark transition shadow-card"
              >
                Save Sprint Targets
              </button>
            </div>
          </form>
        </CreateEditModal>
      )}

      {/* CONFIRMATION DIALOGS */}
      <ConfirmationDialog
        isOpen={!!deletingGoal}
        onClose={() => setDeletingGoal(null)}
        onConfirm={handleConfirmDeleteGoal}
        title="Delete Strategic Goal?"
        description={`Are you sure you want to delete "${deletingGoal?.title}"? This permanently removes the goal from your strategic hierarchy.`}
        confirmLabel="Delete Goal"
        variant="danger"
      />

      <ConfirmationDialog
        isOpen={!!deletingTask}
        onClose={() => setDeletingTask(null)}
        onConfirm={handleConfirmDeleteTask}
        title="Delete Task?"
        description={`Are you sure you want to delete "${deletingTask?.title}"?`}
        confirmLabel="Delete Task"
        variant="danger"
      />
    </div>
  );
}
