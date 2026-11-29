"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DataRepository } from "@/services/dataRepository";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  Compass,
  TrendingUp,
  DollarSign,
  Briefcase,
  Users,
  Target,
  Plane,
  ArrowRight,
  Clock,
  Sparkles,
  ChevronRight,
  Plus,
  ArrowUpRight,
  ListTodo,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export default function CommandCenterPage() {
  const [summary, setSummary] = useState(DataRepository.getFinancialSummary());
  const [clients, setClients] = useState(DataRepository.getClients());
  const [leads, setLeads] = useState(DataRepository.getLeads());
  const [tasks, setTasks] = useState(DataRepository.getTasks());
  const [goals, setGoals] = useState(DataRepository.getGoals());
  const [destinations, setDestinations] = useState(DataRepository.getDestinations());

  const refreshAll = () => {
    setSummary(DataRepository.getFinancialSummary());
    setClients(DataRepository.getClients());
    setLeads(DataRepository.getLeads());
    setTasks(DataRepository.getTasks());
    setGoals(DataRepository.getGoals());
    setDestinations(DataRepository.getDestinations());
  };

  useEffect(() => {
    refreshAll();
    const unsubscribe = DataRepository.subscribeToDataChanges(() => {
      refreshAll();
    });
    return () => unsubscribe();
  }, []);

  const openLeads = leads.filter((l) => l.status !== "won" && l.status !== "lost" && !l.isArchived);
  const activeClients = clients.filter((c) => c.contractStatus === "active" && !c.isArchived);
  const tasksDueSoon = tasks.filter((t) => t.status !== "completed" && !t.isArchived).slice(0, 4);

  // Dynamic Chart data reflecting actual business performance
  const revenueChartData = [
    { name: "Sep", Revenue: 0, Profit: 0 },
    { name: "Oct", Revenue: 950, Profit: 800 },
    { name: "Nov (Current)", Revenue: summary.businessRevenue, Profit: summary.businessProfit },
    { name: "Dec (Target)", Revenue: 1500, Profit: 1200 },
  ];

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Welcome Banner with Quick Navigation */}
      <div className="bg-surface rounded-2xl p-6 md:p-8 border border-ink-subtle shadow-card flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-accent mb-2">
            <Sparkles size={15} />
            <span>Command Center • Vision 2031</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-primary tracking-tight leading-snug">
            Welcome to your command center.
          </h1>
          <p className="text-xs sm:text-sm text-ink-secondary mt-2 leading-relaxed">
            Measuring measurable progress towards financial, geographical, and lifestyle freedom.
            Target: <span className="font-bold text-primary">US$10,000 monthly personal net income</span> by December 2027.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 relative z-10">
          <Link
            href="/financial-freedom/business"
            className="px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-dark transition shadow-card text-center flex items-center justify-center space-x-2"
          >
            <span>Business Finance</span>
            <ArrowRight size={14} className="text-accent" />
          </Link>
          <Link
            href="/goals-execution"
            className="px-4 py-2.5 rounded-xl bg-accent-subtle border border-accent/30 text-accent-dark text-xs font-semibold hover:bg-accent/20 transition text-center"
          >
            View 90-Day Plan
          </Link>
        </div>
      </div>

      {/* KPI Cards Row (Responsive: 1 col mobile, 2 col iPad/tablet, 4 col desktop) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        {/* Personal Net Income Card */}
        <div className="bg-surface rounded-2xl p-5 border border-accent/40 shadow-card bg-gradient-to-br from-surface to-accent-subtle/30 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-accent-dark mb-1">
              <span>Personal Net Income</span>
              <DollarSign size={16} />
            </div>
            <div className="text-2xl sm:text-3xl font-serif font-bold text-primary truncate tracking-tight">
              {formatCurrency(summary.personalNetIncome, "USD")}
            </div>
          </div>
          <div className="mt-3">
            <div className="flex justify-between text-[11px] font-semibold text-ink-secondary mb-1">
              <span>Goal: US$10,000/mo</span>
              <span>{summary.targetProgressPercent}%</span>
            </div>
            <div className="w-full bg-background rounded-full h-2 overflow-hidden border border-ink-subtle/60">
              <div
                className="bg-accent h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(5, summary.targetProgressPercent))}%` }}
              />
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-accent/20 flex items-center justify-between text-[11px]">
            <span className="text-ink-secondary">Owner Cashflow</span>
            <Link
              href="/financial-freedom/personal"
              className="font-semibold text-accent-dark hover:text-primary transition flex items-center space-x-1"
            >
              <span>Manage Personal →</span>
            </Link>
          </div>
        </div>

        {/* Business Revenue */}
        <div className="bg-surface rounded-2xl p-5 border border-ink-subtle shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-1">
              <span>Business Revenue</span>
              <TrendingUp size={16} className="text-status-success" />
            </div>
            <div className="text-2xl sm:text-3xl font-serif font-bold text-primary truncate tracking-tight">
              {formatCurrency(summary.businessRevenue, "USD")}
            </div>
          </div>
          <div className="text-xs text-ink-secondary mt-3 flex items-center justify-between pt-2 border-t border-ink-subtle/50">
            <span>Net Profit:</span>
            <span className="font-bold text-primary">{formatCurrency(summary.businessProfit, "USD")}</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px]">
            <span className="text-ink-secondary">Retained & Liquid</span>
            <Link
              href="/financial-freedom/business"
              className="font-semibold text-primary hover:text-accent-dark transition flex items-center space-x-1"
            >
              <span>Edit Transactions →</span>
            </Link>
          </div>
        </div>

        {/* Personal Living Costs */}
        <div className="bg-surface rounded-2xl p-5 border border-ink-subtle shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-1">
              <span>Personal Expenses</span>
              <DollarSign size={16} className="text-status-danger" />
            </div>
            <div className="text-2xl sm:text-3xl font-serif font-bold text-ink-main truncate tracking-tight">
              {formatCurrency(summary.personalExpenses, "USD")}
            </div>
          </div>
          <div className="text-xs text-ink-secondary mt-3 flex items-center justify-between pt-2 border-t border-ink-subtle/50">
            <span>Savings Reserved:</span>
            <span className="font-bold text-accent-dark">{formatCurrency(summary.personalSavings, "USD")}</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px]">
            <span className="text-ink-secondary">Cost of Living</span>
            <Link
              href="/financial-freedom/personal"
              className="font-semibold text-primary hover:text-accent-dark transition flex items-center space-x-1"
            >
              <span>Add / Edit Expenses →</span>
            </Link>
          </div>
        </div>

        {/* Pipeline & Clients */}
        <div className="bg-surface rounded-2xl p-5 border border-ink-subtle shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-1">
              <span>Active Business Clients</span>
              <Users size={16} className="text-primary" />
            </div>
            <div className="text-2xl sm:text-3xl font-serif font-bold text-primary tracking-tight">
              {activeClients.length}
            </div>
          </div>
          <div className="text-xs text-ink-secondary mt-3 flex items-center justify-between pt-2 border-t border-ink-subtle/50">
            <span>Open Pipeline Leads:</span>
            <span className="font-bold text-primary">{openLeads.length}</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px]">
            <span className="text-ink-secondary">CRM & Deals</span>
            <Link
              href="/business-sales"
              className="font-semibold text-primary hover:text-accent-dark transition flex items-center space-x-1"
            >
              <span>Manage Pipeline →</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Action Navigation Bar */}
      <div className="bg-surface rounded-2xl p-4 border border-ink-subtle shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span className="text-xs font-semibold text-primary uppercase tracking-wider">
          Quick Actions:
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/financial-freedom/business"
            className="px-3 py-1.5 rounded-xl bg-background border border-ink-subtle text-xs font-medium text-ink-main hover:bg-surface hover:text-primary transition flex items-center space-x-1.5"
          >
            <Plus size={13} className="text-accent" />
            <span>+ Business Revenue / Expense</span>
          </Link>
          <Link
            href="/financial-freedom/personal"
            className="px-3 py-1.5 rounded-xl bg-background border border-ink-subtle text-xs font-medium text-ink-main hover:bg-surface hover:text-primary transition flex items-center space-x-1.5"
          >
            <Plus size={13} className="text-accent" />
            <span>+ Personal Transfer</span>
          </Link>
          <Link
            href="/business-sales"
            className="px-3 py-1.5 rounded-xl bg-background border border-ink-subtle text-xs font-medium text-ink-main hover:bg-surface hover:text-primary transition flex items-center space-x-1.5"
          >
            <Plus size={13} className="text-accent" />
            <span>+ New Lead</span>
          </Link>
          <Link
            href="/goals-execution"
            className="px-3 py-1.5 rounded-xl bg-background border border-ink-subtle text-xs font-medium text-ink-main hover:bg-surface hover:text-primary transition flex items-center space-x-1.5"
          >
            <Plus size={13} className="text-accent" />
            <span>+ Action Task</span>
          </Link>
        </div>
      </div>

      {/* Charts & Goals Grid (Responsive: 1 col mobile/iPad portrait, 3 col desktop) */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Revenue Performance Chart */}
        <div className="xl:col-span-2 bg-surface rounded-2xl border border-ink-subtle p-5 sm:p-6 shadow-card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-serif font-bold text-primary text-lg">
                Revenue & Profit Trend
              </h2>
              <p className="text-xs text-ink-secondary">
                Tracked against monthly targets in reporting currency (USD)
              </p>
            </div>
            <span className="text-[11px] font-mono font-medium text-ink-secondary bg-background px-2.5 py-1 rounded-lg border border-ink-subtle">
              Q4 2026
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E6DE" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#898B84" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#898B84" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#E4E6DE",
                    borderRadius: "12px",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="Revenue" fill="#263B36" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Profit" fill="#B69A63" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Goals & 90-Day Execution */}
        <div className="bg-surface rounded-2xl border border-ink-subtle p-5 sm:p-6 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif font-bold text-primary text-lg">Key Milestones</h2>
              <Link href="/goals-execution" className="text-xs font-semibold text-accent hover:underline">
                View All
              </Link>
            </div>
            <div className="space-y-3.5">
              {goals.slice(0, 3).map((goal) => (
                <div key={goal.id} className="p-3.5 rounded-xl bg-background border border-ink-subtle/80">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-primary line-clamp-1">{goal.title}</span>
                    <span className="text-[11px] font-mono font-semibold text-accent-dark">
                      {goal.progress}%
                    </span>
                  </div>
                  <div className="w-full bg-surface rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-primary h-full rounded-full transition-all duration-300"
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-ink-secondary mt-1.5 block">
                    Target: {formatDate(goal.targetDate)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-ink-subtle/70">
            <Link
              href="/travel-experiences"
              className="flex items-center justify-between text-xs font-medium text-ink-secondary hover:text-primary transition"
            >
              <div className="flex items-center space-x-2">
                <Plane size={15} className="text-accent" />
                <span>Next Trip: Brazil (Florianópolis)</span>
              </div>
              <ChevronRight size={14} />
            </Link>
          </div>
        </div>
      </div>

      {/* Tasks & Pipeline Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Due Tasks */}
        <div className="bg-surface rounded-2xl border border-ink-subtle p-5 sm:p-6 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Clock size={16} className="text-primary" />
              <h2 className="font-serif font-bold text-primary text-base">Actions Due Soon</h2>
            </div>
            <Link href="/goals-execution" className="text-xs font-semibold text-accent hover:underline">
              Manage Tasks
            </Link>
          </div>

          {tasksDueSoon.length === 0 ? (
            <p className="text-xs text-ink-secondary py-4">No open tasks right now.</p>
          ) : (
            <div className="divide-y divide-ink-subtle/60">
              {tasksDueSoon.map((task) => (
                <div key={task.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-medium text-ink-main">{task.title}</p>
                    <span className="text-[10px] text-ink-secondary">
                      Due: {formatDate(task.dueDate)} • {task.project}
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                      task.priority === "critical"
                        ? "bg-status-danger/10 text-status-danger"
                        : "bg-background text-ink-secondary"
                    }`}
                  >
                    {task.priority}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Active Sales Opportunities */}
        <div className="bg-surface rounded-2xl border border-ink-subtle p-5 sm:p-6 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Briefcase size={16} className="text-primary" />
              <h2 className="font-serif font-bold text-primary text-base">Sales Pipeline Highlights</h2>
            </div>
            <Link href="/business-sales" className="text-xs font-semibold text-accent hover:underline">
              Open CRM
            </Link>
          </div>

          <div className="divide-y divide-ink-subtle/60">
            {leads.slice(0, 3).map((lead) => (
              <div key={lead.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-medium text-ink-main">{lead.businessName}</p>
                  <span className="text-[10px] text-ink-secondary">
                    {lead.contactName} • {lead.country}
                  </span>
                </div>
                <div className="text-right">
                  <span className="font-mono font-bold text-primary block">
                    {formatCurrency(lead.estimatedOpportunityValue, lead.currency)}
                  </span>
                  <span className="text-[10px] capitalize text-accent-dark font-medium">
                    {lead.status.replace(/_/g, " ")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
