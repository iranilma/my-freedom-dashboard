"use client";

import React, { useState, useEffect } from "react";
import { DataRepository } from "@/services/dataRepository";
import { Goal, Task } from "@/types";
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
} from "lucide-react";

export default function GoalsExecutionPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeTab, setActiveTab] = useState<"goals" | "90day" | "tasks">("90day");

  // Modals
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

  // Goal Form
  const [goalTitle, setGoalTitle] = useState("");
  const [goalCategory, setGoalCategory] = useState<Goal["category"]>("Financial Freedom");
  const [goalTimeframe, setGoalTimeframe] = useState<Goal["timeframe"]>("annual");
  const [goalTargetDate, setGoalTargetDate] = useState("2027-12-31");
  const [goalDescription, setGoalDescription] = useState("");

  // Task Form
  const [taskTitle, setTaskTitle] = useState("");
  const [taskProject, setTaskProject] = useState("Business Growth");
  const [taskDueDate, setTaskDueDate] = useState(new Date().toISOString().split("T")[0]);
  const [taskPriority, setTaskPriority] = useState<Task["priority"]>("high");

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setGoals(DataRepository.getGoals());
    setTasks(DataRepository.getTasks());
  };

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;

    const newGoal: Goal = {
      id: `goal-${Date.now()}`,
      title: goalTitle.trim(),
      description: goalDescription.trim(),
      timeframe: goalTimeframe,
      category: goalCategory,
      startDate: new Date().toISOString().split("T")[0],
      targetDate: goalTargetDate,
      status: "in_progress",
      progress: 0,
      priority: "high",
    };

    DataRepository.addGoal(newGoal);
    setIsGoalModalOpen(false);
    setGoalTitle("");
    setGoalDescription("");
    refreshData();
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: taskTitle.trim(),
      project: taskProject.trim(),
      dueDate: taskDueDate,
      priority: taskPriority,
      status: "not_started",
    };

    DataRepository.addTask(newTask);
    setIsTaskModalOpen(false);
    setTaskTitle("");
    refreshData();
  };

  const handleToggleTaskStatus = (taskId: string, currentStatus: Task["status"]) => {
    const nextStatus = currentStatus === "completed" ? "in_progress" : "completed";
    DataRepository.updateTaskStatus(taskId, nextStatus);
    refreshData();
  };

  const handleUpdateProgress = (goalId: string, currentProgress: number, delta: number) => {
    const newProgress = Math.min(100, Math.max(0, currentProgress + delta));
    DataRepository.updateGoalProgress(goalId, newProgress);
    refreshData();
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-accent uppercase tracking-wider mb-1">
            <Target size={15} />
            <span>Module 04 • Goals & Execution</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-primary tracking-tight">
            Vision 2031 & 90-Day Execution
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            Bridging five-year aspiration with quarterly collected-cash milestones and daily action.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsTaskModalOpen(true)}
            className="px-4 py-2.5 rounded-xl border border-ink-subtle bg-surface text-ink-main font-semibold text-xs hover:bg-background transition shadow-card"
          >
            + New Task
          </button>
          <button
            onClick={() => setIsGoalModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-primary text-white font-semibold text-xs tracking-wide hover:bg-primary-dark transition shadow-card flex items-center space-x-2"
          >
            <Plus size={16} className="text-accent" />
            <span>Add Goal</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-ink-subtle pb-2">
        <button
          onClick={() => setActiveTab("90day")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 ${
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
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 ${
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
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 ${
            activeTab === "tasks"
              ? "bg-primary text-white shadow-card"
              : "text-ink-secondary hover:text-ink-main hover:bg-surface"
          }`}
        >
          <ListTodo size={14} />
          <span>Execution Tasks ({tasks.length})</span>
        </button>
      </div>

      {/* TAB 1: Initial 90-Day Plan */}
      {activeTab === "90day" && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-surface border border-accent/40 shadow-card flex items-start space-x-4">
            <Flame size={24} className="text-accent flex-shrink-0 mt-0.5" />
            <div>
              <h2 className="font-serif font-bold text-primary text-base">
                Execution Sprint: 27 November 2026 – 25 February 2027
              </h2>
              <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
                Aggressive focus on cash collection milestones rather than passive projections.
                Every action must directly serve client acquisition and monthly recurring care.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Dec 2026 */}
            <div className="bg-surface rounded-2xl p-6 border border-ink-subtle shadow-card flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-bold text-accent-dark uppercase tracking-wider block mb-1">
                  Month 1 • December 2026
                </span>
                <h3 className="font-serif font-bold text-primary text-xl mb-2">
                  Target: US$1,000 – $1,500
                </h3>
                <p className="text-xs text-ink-secondary mb-4">
                  Close 1-2 Digital Foundation packages or 1 Digital Business System. Secure initial recurring retainers.
                </p>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center space-x-2 text-ink-main">
                    <CheckCircle2 size={14} className="text-status-success" />
                    <span>Launch refined sales positioning</span>
                  </div>
                  <div className="flex items-center space-x-2 text-ink-main">
                    <Clock size={14} className="text-ink-secondary" />
                    <span>Send 5 targeted custom proposals</span>
                  </div>
                  <div className="flex items-center space-x-2 text-ink-main">
                    <Clock size={14} className="text-ink-secondary" />
                    <span>Sign first recurring Care client</span>
                  </div>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-ink-subtle text-[11px] text-ink-secondary flex justify-between">
                <span>Cash Target</span>
                <span className="font-mono font-bold text-primary">$1,500 collected</span>
              </div>
            </div>

            {/* Jan 2027 */}
            <div className="bg-surface rounded-2xl p-6 border border-ink-subtle shadow-card flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-bold text-accent-dark uppercase tracking-wider block mb-1">
                  Month 2 • January 2027
                </span>
                <h3 className="font-serif font-bold text-primary text-xl mb-2">
                  Target: US$1,500 – $2,500
                </h3>
                <p className="text-xs text-ink-secondary mb-4">
                  Scale inbound referrals and deliver flawless client implementations. Maintain 100% retainer retention.
                </p>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center space-x-2 text-ink-main">
                    <Clock size={14} className="text-ink-secondary" />
                    <span>Acquire 2 new growth system clients</span>
                  </div>
                  <div className="flex items-center space-x-2 text-ink-main">
                    <Clock size={14} className="text-ink-secondary" />
                    <span>Expand recurring base to $500/mo</span>
                  </div>
                  <div className="flex items-center space-x-2 text-ink-main">
                    <Clock size={14} className="text-ink-secondary" />
                    <span>Lock in Brazil flight dates</span>
                  </div>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-ink-subtle text-[11px] text-ink-secondary flex justify-between">
                <span>Cash Target</span>
                <span className="font-mono font-bold text-primary">$2,500 collected</span>
              </div>
            </div>

            {/* Feb 2027 */}
            <div className="bg-surface rounded-2xl p-6 border border-ink-subtle shadow-card flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-bold text-accent-dark uppercase tracking-wider block mb-1">
                  Month 3 • February 2027
                </span>
                <h3 className="font-serif font-bold text-primary text-xl mb-2">
                  Target: US$2,500 – $3,500
                </h3>
                <p className="text-xs text-ink-secondary mb-4">
                  Consolidate predictable monthly cashflow. Establish operational cadence for location-independent freedom.
                </p>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center space-x-2 text-ink-main">
                    <Clock size={14} className="text-ink-secondary" />
                    <span>Cross $3,000 monthly cash collected</span>
                  </div>
                  <div className="flex items-center space-x-2 text-ink-main">
                    <Clock size={14} className="text-ink-secondary" />
                    <span>Conduct 90-Day Strategic Review</span>
                  </div>
                  <div className="flex items-center space-x-2 text-ink-main">
                    <Clock size={14} className="text-ink-secondary" />
                    <span>Review run rate for $10k/mo path</span>
                  </div>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-ink-subtle text-[11px] text-ink-secondary flex justify-between">
                <span>Cash Target</span>
                <span className="font-mono font-bold text-primary">$3,500 collected</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Strategic Goals */}
      {activeTab === "goals" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {goals.map((goal) => (
            <div
              key={goal.id}
              className="bg-surface rounded-2xl p-6 border border-ink-subtle shadow-card flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-accent-subtle text-accent-dark uppercase">
                    {goal.category}
                  </span>
                  <span className="text-[11px] font-mono text-ink-secondary uppercase">
                    {goal.timeframe.replace(/_/g, " ")}
                  </span>
                </div>
                <h3 className="font-serif font-bold text-primary text-lg mb-2">{goal.title}</h3>
                <p className="text-xs text-ink-secondary mb-4 leading-relaxed">{goal.description}</p>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-ink-main">Progress</span>
                    <span className="font-mono text-primary">{goal.progress}%</span>
                  </div>
                  <div className="w-full bg-background rounded-full h-2.5 overflow-hidden border border-ink-subtle">
                    <div
                      className="bg-primary h-full rounded-full transition-all duration-300"
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>
                </div>

                {/* Milestones if present */}
                {goal.milestones && (
                  <div className="space-y-1.5 p-3 rounded-xl bg-background border border-ink-subtle/70 text-xs mb-4">
                    <span className="text-[10px] font-semibold text-ink-secondary uppercase tracking-wider block">
                      Milestones:
                    </span>
                    {goal.milestones.map((m) => (
                      <div key={m.id} className="flex items-center justify-between text-[11px]">
                        <span className="text-ink-main">{m.title}</span>
                        <span className="text-ink-secondary font-mono">{m.targetDate}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-ink-subtle text-xs">
                <span className="text-ink-secondary">Target: {goal.targetDate}</span>
                <div className="flex items-center space-x-1.5">
                  <button
                    onClick={() => handleUpdateProgress(goal.id, goal.progress, -5)}
                    className="px-2 py-0.5 rounded bg-background hover:bg-ink-subtle text-ink-main font-bold"
                  >
                    -5%
                  </button>
                  <button
                    onClick={() => handleUpdateProgress(goal.id, goal.progress, 5)}
                    className="px-2 py-0.5 rounded bg-primary text-white hover:bg-primary-dark font-bold"
                  >
                    +5%
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: Tasks */}
      {activeTab === "tasks" && (
        <div className="bg-surface rounded-2xl border border-ink-subtle shadow-card overflow-hidden">
          <div className="p-5 border-b border-ink-subtle flex items-center justify-between">
            <h2 className="font-serif font-bold text-primary text-base">All Execution Tasks</h2>
            <span className="text-xs text-ink-secondary">{tasks.length} total tasks</span>
          </div>

          <div className="divide-y divide-ink-subtle/60">
            {tasks.map((task) => {
              const isCompleted = task.status === "completed";
              return (
                <div
                  key={task.id}
                  className={`p-4 flex items-center justify-between gap-4 transition ${
                    isCompleted ? "bg-background/40" : "hover:bg-background/20"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => handleToggleTaskStatus(task.id, task.status)}
                      className={`w-5 h-5 rounded-md border flex items-center justify-center transition ${
                        isCompleted
                          ? "bg-primary border-primary text-white"
                          : "border-ink-secondary hover:border-primary"
                      }`}
                    >
                      {isCompleted && <CheckCircle2 size={14} />}
                    </button>
                    <div>
                      <p
                        className={`text-xs font-semibold ${
                          isCompleted ? "line-through text-ink-secondary" : "text-ink-main"
                        }`}
                      >
                        {task.title}
                      </p>
                      <span className="text-[10px] text-ink-secondary">
                        {task.project} • Due: {formatDate(task.dueDate)}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      task.priority === "critical"
                        ? "bg-status-danger/10 text-status-danger"
                        : task.priority === "high"
                        ? "bg-accent-subtle text-accent-dark"
                        : "bg-background text-ink-secondary"
                    }`}
                  >
                    {task.priority}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Goal Modal */}
      {isGoalModalOpen && (
        <div className="fixed inset-0 bg-ink-main/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface rounded-2xl border border-ink-subtle max-w-lg w-full p-6 shadow-elevated">
            <h3 className="font-serif font-bold text-primary text-lg mb-1">Create Strategic Goal</h3>
            <p className="text-xs text-ink-secondary mb-4">Set long-term or annual milestone.</p>

            <form onSubmit={handleCreateGoal} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                  Goal Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Reach $10,000 monthly personal net income"
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <select
                    value={goalCategory}
                    onChange={(e) => setGoalCategory(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                  >
                    <option value="Financial Freedom">Financial Freedom</option>
                    <option value="Geographical Freedom">Geographical Freedom</option>
                    <option value="Family">Family</option>
                    <option value="Travel">Travel</option>
                    <option value="Home & Lifestyle">Home & Lifestyle</option>
                    <option value="Personal Development">Personal Development</option>
                    <option value="Wellbeing">Wellbeing</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Timeframe
                  </label>
                  <select
                    value={goalTimeframe}
                    onChange={(e) => setGoalTimeframe(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                  >
                    <option value="long_term_2031">Long-term (2026–2031)</option>
                    <option value="annual">Annual</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                  Target Date
                </label>
                <input
                  type="date"
                  required
                  value={goalTargetDate}
                  onChange={(e) => setGoalTargetDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Define measurable conditions of success..."
                  value={goalDescription}
                  onChange={(e) => setGoalDescription(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-ink-subtle">
                <button
                  type="button"
                  onClick={() => setIsGoalModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-ink-secondary font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark transition shadow-card"
                >
                  Create Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Task Modal */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 bg-ink-main/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface rounded-2xl border border-ink-subtle max-w-md w-full p-6 shadow-elevated">
            <h3 className="font-serif font-bold text-primary text-lg mb-1">Add Task</h3>
            <p className="text-xs text-ink-secondary mb-4">Record immediate actionable next step.</p>

            <form onSubmit={handleCreateTask} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                  Task Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Finalize proposal terms for client"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Project
                  </label>
                  <input
                    type="text"
                    value={taskProject}
                    onChange={(e) => setTaskProject(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Priority
                  </label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main font-bold"
                  >
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                  Due Date
                </label>
                <input
                  type="date"
                  required
                  value={taskDueDate}
                  onChange={(e) => setTaskDueDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-ink-subtle">
                <button
                  type="button"
                  onClick={() => setIsTaskModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-ink-secondary font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark transition shadow-card"
                >
                  Save Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
