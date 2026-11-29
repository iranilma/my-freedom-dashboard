import {
  BusinessTransaction,
  PersonalTransaction,
  InternalTransfer,
  Lead,
  Client,
  Goal,
  GoalMilestone,
  SprintMonthPlan,
  Task,
  Destination,
  HomeOption,
  JournalEntry,
  LifeReview,
  ServicePackage,
  Proposal,
  UserPreferences,
} from "@/types";
import {
  INITIAL_SERVICES,
  INITIAL_GOALS,
  INITIAL_LEADS,
  INITIAL_CLIENTS,
  INITIAL_TASKS,
  INITIAL_DESTINATIONS,
  INITIAL_HOME_OPTIONS,
  INITIAL_JOURNAL_ENTRIES,
  INITIAL_BUSINESS_TRANSACTIONS,
  INITIAL_PERSONAL_TRANSACTIONS,
  INITIAL_TRANSFERS,
} from "./mockData";
import { supabase, isDemoMode } from "@/lib/supabase";

const STORAGE_KEY = "my_freedom_dashboard_state_v2";

export const INITIAL_90_DAY_PLAN: SprintMonthPlan[] = [
  {
    id: "sprint-month-1",
    monthName: "December 2026",
    period: "Month 1 • December 2026",
    targetRange: "US$1,000 – $1,500",
    targetAmount: 1500,
    focusDescription: "Close 1-2 Digital Foundation packages or 1 Digital Business System. Secure initial recurring retainers.",
    milestones: [
      { id: "m-dec-1", title: "Launch refined sales positioning", targetDate: "2026-12-05", isCompleted: true },
      { id: "m-dec-2", title: "Send 5 targeted custom proposals", targetDate: "2026-12-15", isCompleted: false },
      { id: "m-dec-3", title: "Sign first recurring Care client", targetDate: "2026-12-28", isCompleted: false },
    ],
  },
  {
    id: "sprint-month-2",
    monthName: "January 2027",
    period: "Month 2 • January 2027",
    targetRange: "US$1,500 – $2,500",
    targetAmount: 2500,
    focusDescription: "Scale inbound referrals and deliver flawless client implementations. Maintain 100% retainer retention.",
    milestones: [
      { id: "m-jan-1", title: "Acquire 2 new growth system clients", targetDate: "2027-01-15", isCompleted: false },
      { id: "m-jan-2", title: "Expand recurring base to $500/mo", targetDate: "2027-01-25", isCompleted: false },
      { id: "m-jan-3", title: "Lock in Brazil flight dates", targetDate: "2027-01-30", isCompleted: false },
    ],
  },
  {
    id: "sprint-month-3",
    monthName: "February 2027",
    period: "Month 3 • February 2027",
    targetRange: "US$2,500 – $3,500",
    targetAmount: 3500,
    focusDescription: "Consolidate predictable monthly cashflow. Establish operational cadence for location-independent freedom.",
    milestones: [
      { id: "m-feb-1", title: "Cross $3,000 monthly cash collected", targetDate: "2027-02-15", isCompleted: false },
      { id: "m-feb-2", title: "Conduct 90-Day Strategic Review", targetDate: "2027-02-22", isCompleted: false },
      { id: "m-feb-3", title: "Review run rate for $10k/mo path", targetDate: "2027-02-28", isCompleted: false },
    ],
  },
];

export const INITIAL_PREFERENCES: UserPreferences = {
  fullName: "Dashboard Owner",
  email: "owner@freedom2031.app",
  reportingCurrency: "USD",
  supportedCurrencies: ["USD", "GBP", "THB"],
  fxPreference: "automatic_with_fallback",
  timezone: "UTC",
  dateFormat: "YYYY-MM-DD",
  theme: "warm_ivory",
  financialCategories: [
    "client_payment",
    "service_revenue",
    "recurring_revenue",
    "software_tools",
    "operating_expense",
    "living_costs",
    "housing",
    "food",
    "travel",
    "health",
  ],
};

interface DashboardStore {
  services: ServicePackage[];
  goals: Goal[];
  sprintPlans: SprintMonthPlan[];
  leads: Lead[];
  clients: Client[];
  proposals: Proposal[];
  tasks: Task[];
  destinations: Destination[];
  homeOptions: HomeOption[];
  journalEntries: JournalEntry[];
  lifeReviews: LifeReview[];
  businessTransactions: BusinessTransaction[];
  personalTransactions: PersonalTransaction[];
  transfers: InternalTransfer[];
  preferences: UserPreferences;
}

type Listener = () => void;
const listeners: Set<Listener> = new Set();

export function subscribeToDataChanges(callback: Listener): () => void {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function notifyDataChanged() {
  if (typeof window !== "undefined") {
    listeners.forEach((l) => {
      try {
        l();
      } catch (err) {
        console.error("Data change listener error:", err);
      }
    });
  }
}

function getStoredData(): DashboardStore {
  if (typeof window === "undefined") {
    return {
      services: INITIAL_SERVICES,
      goals: INITIAL_GOALS,
      sprintPlans: INITIAL_90_DAY_PLAN,
      leads: INITIAL_LEADS,
      clients: INITIAL_CLIENTS,
      proposals: [],
      tasks: INITIAL_TASKS,
      destinations: INITIAL_DESTINATIONS,
      homeOptions: INITIAL_HOME_OPTIONS,
      journalEntries: INITIAL_JOURNAL_ENTRIES,
      lifeReviews: [],
      businessTransactions: INITIAL_BUSINESS_TRANSACTIONS,
      personalTransactions: INITIAL_PERSONAL_TRANSACTIONS,
      transfers: INITIAL_TRANSFERS,
      preferences: INITIAL_PREFERENCES,
    };
  }

  const existing = localStorage.getItem(STORAGE_KEY);
  if (!existing) {
    const initial: DashboardStore = {
      services: INITIAL_SERVICES,
      goals: INITIAL_GOALS,
      sprintPlans: INITIAL_90_DAY_PLAN,
      leads: INITIAL_LEADS,
      clients: INITIAL_CLIENTS,
      proposals: [],
      tasks: INITIAL_TASKS,
      destinations: INITIAL_DESTINATIONS,
      homeOptions: INITIAL_HOME_OPTIONS,
      journalEntries: INITIAL_JOURNAL_ENTRIES,
      lifeReviews: [],
      businessTransactions: INITIAL_BUSINESS_TRANSACTIONS,
      personalTransactions: INITIAL_PERSONAL_TRANSACTIONS,
      transfers: INITIAL_TRANSFERS,
      preferences: INITIAL_PREFERENCES,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }

  try {
    const parsed = JSON.parse(existing);
    if (!parsed.sprintPlans) parsed.sprintPlans = INITIAL_90_DAY_PLAN;
    if (!parsed.preferences) parsed.preferences = INITIAL_PREFERENCES;
    return parsed;
  } catch {
    return {
      services: INITIAL_SERVICES,
      goals: INITIAL_GOALS,
      sprintPlans: INITIAL_90_DAY_PLAN,
      leads: INITIAL_LEADS,
      clients: INITIAL_CLIENTS,
      proposals: [],
      tasks: INITIAL_TASKS,
      destinations: INITIAL_DESTINATIONS,
      homeOptions: INITIAL_HOME_OPTIONS,
      journalEntries: INITIAL_JOURNAL_ENTRIES,
      lifeReviews: [],
      businessTransactions: INITIAL_BUSINESS_TRANSACTIONS,
      personalTransactions: INITIAL_PERSONAL_TRANSACTIONS,
      transfers: INITIAL_TRANSFERS,
      preferences: INITIAL_PREFERENCES,
    };
  }
}

function saveStoredData(store: DashboardStore) {
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    notifyDataChanged();
  }
}

export const DataRepository = {
  subscribeToDataChanges(callback: () => void): () => void {
    return subscribeToDataChanges(callback);
  },
  // Financial metrics
  getFinancialSummary() {
    const store = getStoredData();

    // Business calculations excluding voided transactions
    const bizIncome = store.businessTransactions
      .filter((t) => t.type === "income" && !t.isVoided)
      .reduce((acc, t) => acc + t.convertedUsdAmount, 0);

    const bizExpenses = store.businessTransactions
      .filter((t) => t.type === "expense" && !t.isVoided)
      .reduce((acc, t) => acc + t.convertedUsdAmount, 0);

    const bizProfit = bizIncome - bizExpenses;

    // Personal calculations: excluding voided transactions
    // Double counting rule: Consolidated financial view does not add bizIncome + personal transfer.
    const personalIncome = store.personalTransactions
      .filter((t) => t.type === "income" && !t.isVoided)
      .reduce((acc, t) => acc + t.convertedUsdAmount, 0);

    const personalExpenses = store.personalTransactions
      .filter((t) => t.type === "expense" && !t.isVoided)
      .reduce((acc, t) => acc + t.convertedUsdAmount, 0);

    const personalSavings = store.personalTransactions
      .filter((t) => t.type === "savings_deposit" && !t.isVoided)
      .reduce((acc, t) => acc + t.convertedUsdAmount, 0);

    const personalNetIncome = personalIncome - personalExpenses;

    const totalTransferredToPersonal = store.transfers
      .filter((t) => !t.isCancelled)
      .reduce((acc, t) => acc + t.convertedUsdAmount, 0);

    return {
      businessRevenue: Number(bizIncome.toFixed(2)),
      businessExpenses: Number(bizExpenses.toFixed(2)),
      businessProfit: Number(bizProfit.toFixed(2)),
      personalIncome: Number(personalIncome.toFixed(2)),
      personalExpenses: Number(personalExpenses.toFixed(2)),
      personalSavings: Number(personalSavings.toFixed(2)),
      personalNetIncome: Number(personalNetIncome.toFixed(2)),
      totalTransferredToPersonal: Number(totalTransferredToPersonal.toFixed(2)),
      monthlyNetIncomeTarget: 10000.0,
      targetProgressPercent: Math.min(100, Math.max(0, Math.round((personalNetIncome / 10000) * 100))),
    };
  },

  // ==========================================
  // BUSINESS TRANSACTIONS (CRUD)
  // ==========================================
  getBusinessTransactions(includeVoided: boolean = true): BusinessTransaction[] {
    const txs = getStoredData().businessTransactions;
    return includeVoided ? txs : txs.filter((t) => !t.isVoided);
  },
  addBusinessTransaction(tx: BusinessTransaction) {
    const store = getStoredData();
    store.businessTransactions.unshift(tx);
    saveStoredData(store);
  },
  updateBusinessTransaction(id: string, updates: Partial<BusinessTransaction>) {
    const store = getStoredData();
    const index = store.businessTransactions.findIndex((t) => t.id === id);
    if (index !== -1) {
      store.businessTransactions[index] = { ...store.businessTransactions[index], ...updates };
      saveStoredData(store);
    }
  },
  voidBusinessTransaction(id: string) {
    const store = getStoredData();
    const tx = store.businessTransactions.find((t) => t.id === id);
    if (tx) {
      tx.isVoided = true;
      saveStoredData(store);
    }
  },
  deleteBusinessTransaction(id: string) {
    const store = getStoredData();
    store.businessTransactions = store.businessTransactions.filter((t) => t.id !== id);
    saveStoredData(store);
  },

  // ==========================================
  // PERSONAL TRANSACTIONS (CRUD)
  // ==========================================
  getPersonalTransactions(includeVoided: boolean = true): PersonalTransaction[] {
    const txs = getStoredData().personalTransactions;
    return includeVoided ? txs : txs.filter((t) => !t.isVoided);
  },
  addPersonalTransaction(tx: PersonalTransaction) {
    const store = getStoredData();
    store.personalTransactions.unshift(tx);
    saveStoredData(store);
  },
  updatePersonalTransaction(id: string, updates: Partial<PersonalTransaction>) {
    const store = getStoredData();
    const index = store.personalTransactions.findIndex((t) => t.id === id);
    if (index !== -1) {
      store.personalTransactions[index] = { ...store.personalTransactions[index], ...updates };
      saveStoredData(store);
    }
  },
  voidPersonalTransaction(id: string) {
    const store = getStoredData();
    const tx = store.personalTransactions.find((t) => t.id === id);
    if (tx) {
      tx.isVoided = true;
      saveStoredData(store);
    }
  },
  deletePersonalTransaction(id: string) {
    const store = getStoredData();
    store.personalTransactions = store.personalTransactions.filter((t) => t.id !== id);
    saveStoredData(store);
  },

  // ==========================================
  // INTERNAL TRANSFERS (ATOMIC BUSINESS <-> PERSONAL)
  // ==========================================
  getTransfers(includeCancelled: boolean = true): InternalTransfer[] {
    const trfs = getStoredData().transfers;
    return includeCancelled ? trfs : trfs.filter((t) => !t.isCancelled);
  },
  recordTransfer(transfer: InternalTransfer) {
    const store = getStoredData();
    store.transfers.unshift(transfer);

    // Atomically create matching personal transaction
    const personalTx: PersonalTransaction = {
      id: `ptx-trf-${transfer.id}`,
      transactionDate: transfer.transferDate,
      type: "income",
      category: "transfer_from_business",
      description: `Owner Draw / Transfer from Business (${transfer.notes || "Funds distribution"})`,
      originalAmount: transfer.originalAmount,
      originalCurrency: transfer.originalCurrency,
      exchangeRateApplied: transfer.exchangeRateApplied,
      convertedUsdAmount: transfer.convertedUsdAmount,
      exchangeRateSource: "internal_transfer",
      exchangeRateRetrievalDate: new Date().toISOString(),
      isInternalTransfer: true,
      transferId: transfer.id,
      isVoided: false,
    };
    store.personalTransactions.unshift(personalTx);
    saveStoredData(store);
  },
  updateTransfer(id: string, updates: Partial<InternalTransfer>) {
    const store = getStoredData();
    const index = store.transfers.findIndex((t) => t.id === id);
    if (index !== -1) {
      const oldTransfer = store.transfers[index];
      const updatedTransfer = { ...oldTransfer, ...updates };
      store.transfers[index] = updatedTransfer;

      // Synchronize associated personal transaction
      const ptxIndex = store.personalTransactions.findIndex(
        (t) => t.transferId === id || t.id === `ptx-trf-${id}`
      );
      if (ptxIndex !== -1) {
        store.personalTransactions[ptxIndex] = {
          ...store.personalTransactions[ptxIndex],
          transactionDate: updatedTransfer.transferDate,
          originalAmount: updatedTransfer.originalAmount,
          originalCurrency: updatedTransfer.originalCurrency,
          exchangeRateApplied: updatedTransfer.exchangeRateApplied,
          convertedUsdAmount: updatedTransfer.convertedUsdAmount,
          description: `Owner Draw / Transfer from Business (${updatedTransfer.notes || "Funds distribution"})`,
        };
      }
      saveStoredData(store);
    }
  },
  cancelTransfer(id: string) {
    const store = getStoredData();
    const trf = store.transfers.find((t) => t.id === id);
    if (trf) {
      trf.isCancelled = true;
      // Mark linked personal transaction as voided
      const ptx = store.personalTransactions.find(
        (t) => t.transferId === id || t.id === `ptx-trf-${id}`
      );
      if (ptx) {
        ptx.isVoided = true;
      }
      saveStoredData(store);
    }
  },
  deleteTransfer(id: string) {
    const store = getStoredData();
    store.transfers = store.transfers.filter((t) => t.id !== id);
    store.personalTransactions = store.personalTransactions.filter(
      (t) => t.transferId !== id && t.id !== `ptx-trf-${id}`
    );
    saveStoredData(store);
  },

  // ==========================================
  // LEADS & PIPELINE (CRUD)
  // ==========================================
  getLeads(includeArchived: boolean = false): Lead[] {
    const leads = getStoredData().leads;
    return includeArchived ? leads : leads.filter((l) => !l.isArchived);
  },
  addLead(lead: Lead) {
    const store = getStoredData();
    store.leads.unshift(lead);
    saveStoredData(store);
  },
  updateLead(id: string, updates: Partial<Lead>) {
    const store = getStoredData();
    const index = store.leads.findIndex((l) => l.id === id);
    if (index !== -1) {
      store.leads[index] = { ...store.leads[index], ...updates };
      saveStoredData(store);
    }
  },
  updateLeadStatus(leadId: string, status: Lead["status"]) {
    this.updateLead(leadId, { status });
  },
  archiveLead(id: string) {
    this.updateLead(id, { isArchived: true });
  },
  restoreLead(id: string) {
    this.updateLead(id, { isArchived: false });
  },
  deleteLead(id: string) {
    const store = getStoredData();
    store.leads = store.leads.filter((l) => l.id !== id);
    saveStoredData(store);
  },

  // ==========================================
  // CLIENTS & RETAINERS (CRUD)
  // ==========================================
  getClients(includeArchived: boolean = false): Client[] {
    const clients = getStoredData().clients;
    return includeArchived ? clients : clients.filter((c) => !c.isArchived);
  },
  addClient(client: Client) {
    const store = getStoredData();
    store.clients.unshift(client);
    saveStoredData(store);
  },
  updateClient(id: string, updates: Partial<Client>) {
    const store = getStoredData();
    const index = store.clients.findIndex((c) => c.id === id);
    if (index !== -1) {
      store.clients[index] = { ...store.clients[index], ...updates };
      saveStoredData(store);
    }
  },
  archiveClient(id: string) {
    this.updateClient(id, { isArchived: true });
  },
  restoreClient(id: string) {
    this.updateClient(id, { isArchived: false });
  },
  deleteClient(id: string) {
    const store = getStoredData();
    store.clients = store.clients.filter((c) => c.id !== id);
    saveStoredData(store);
  },

  // ==========================================
  // SERVICES & PRICING PACKAGES (CRUD)
  // ==========================================
  getServices(): ServicePackage[] {
    return getStoredData().services;
  },
  addService(pkg: ServicePackage) {
    const store = getStoredData();
    store.services.push(pkg);
    saveStoredData(store);
  },
  updateService(serviceId: string, updates: Partial<ServicePackage>) {
    const store = getStoredData();
    const index = store.services.findIndex((s) => s.id === serviceId);
    if (index !== -1) {
      store.services[index] = { ...store.services[index], ...updates };
      saveStoredData(store);
    }
  },
  deleteService(serviceId: string) {
    const store = getStoredData();
    store.services = store.services.filter((s) => s.id !== serviceId);
    saveStoredData(store);
  },

  // ==========================================
  // STRATEGIC GOALS & MILESTONES (CRUD)
  // ==========================================
  getGoals(includeArchived: boolean = false): Goal[] {
    const goals = getStoredData().goals;
    return includeArchived ? goals : goals.filter((g) => !g.isArchived);
  },
  addGoal(goal: Goal) {
    const store = getStoredData();
    store.goals.unshift(goal);
    saveStoredData(store);
  },
  updateGoal(id: string, updates: Partial<Goal>) {
    const store = getStoredData();
    const index = store.goals.findIndex((g) => g.id === id);
    if (index !== -1) {
      store.goals[index] = { ...store.goals[index], ...updates };
      saveStoredData(store);
    }
  },
  updateGoalProgress(goalId: string, progress: number, status?: Goal["status"]) {
    const updates: Partial<Goal> = { progress };
    if (status) updates.status = status;
    this.updateGoal(goalId, updates);
  },
  archiveGoal(id: string) {
    this.updateGoal(id, { isArchived: true });
  },
  restoreGoal(id: string) {
    this.updateGoal(id, { isArchived: false });
  },
  deleteGoal(id: string) {
    const store = getStoredData();
    store.goals = store.goals.filter((g) => g.id !== id);
    saveStoredData(store);
  },

  // ==========================================
  // 90-DAY INITIAL SPRINT PLANS (CRUD)
  // ==========================================
  getSprintPlans(): SprintMonthPlan[] {
    return getStoredData().sprintPlans;
  },
  updateSprintMonth(id: string, updates: Partial<SprintMonthPlan>) {
    const store = getStoredData();
    const index = store.sprintPlans.findIndex((p) => p.id === id);
    if (index !== -1) {
      store.sprintPlans[index] = { ...store.sprintPlans[index], ...updates };
      saveStoredData(store);
    }
  },
  toggleSprintMilestone(sprintMonthId: string, milestoneId: string) {
    const store = getStoredData();
    const month = store.sprintPlans.find((p) => p.id === sprintMonthId);
    if (month) {
      const ms = month.milestones.find((m) => m.id === milestoneId);
      if (ms) {
        ms.isCompleted = !ms.isCompleted;
        saveStoredData(store);
      }
    }
  },
  addSprintMilestone(sprintMonthId: string, milestone: GoalMilestone) {
    const store = getStoredData();
    const month = store.sprintPlans.find((p) => p.id === sprintMonthId);
    if (month) {
      month.milestones.push(milestone);
      saveStoredData(store);
    }
  },
  deleteSprintMilestone(sprintMonthId: string, milestoneId: string) {
    const store = getStoredData();
    const month = store.sprintPlans.find((p) => p.id === sprintMonthId);
    if (month) {
      month.milestones = month.milestones.filter((m) => m.id !== milestoneId);
      saveStoredData(store);
    }
  },

  // ==========================================
  // TASKS (CRUD)
  // ==========================================
  getTasks(includeArchived: boolean = false): Task[] {
    const tasks = getStoredData().tasks;
    return includeArchived ? tasks : tasks.filter((t) => !t.isArchived);
  },
  addTask(task: Task) {
    const store = getStoredData();
    store.tasks.unshift(task);
    saveStoredData(store);
  },
  updateTask(id: string, updates: Partial<Task>) {
    const store = getStoredData();
    const index = store.tasks.findIndex((t) => t.id === id);
    if (index !== -1) {
      store.tasks[index] = { ...store.tasks[index], ...updates };
      saveStoredData(store);
    }
  },
  updateTaskStatus(taskId: string, status: Task["status"]) {
    const updates: Partial<Task> = { status };
    if (status === "completed") {
      updates.completionDate = new Date().toISOString().split("T")[0];
    }
    this.updateTask(taskId, updates);
  },
  archiveTask(id: string) {
    this.updateTask(id, { isArchived: true });
  },
  restoreTask(id: string) {
    this.updateTask(id, { isArchived: false });
  },
  deleteTask(id: string) {
    const store = getStoredData();
    store.tasks = store.tasks.filter((t) => t.id !== id);
    saveStoredData(store);
  },

  // ==========================================
  // TRAVEL & EXPERIENCES (CRUD)
  // ==========================================
  getDestinations(includeArchived: boolean = false): Destination[] {
    const dests = getStoredData().destinations;
    return includeArchived ? dests : dests.filter((d) => !d.isArchived);
  },
  addDestination(destination: Destination) {
    const store = getStoredData();
    store.destinations.unshift(destination);
    saveStoredData(store);
  },
  updateDestination(id: string, updates: Partial<Destination>) {
    const store = getStoredData();
    const index = store.destinations.findIndex((d) => d.id === id);
    if (index !== -1) {
      store.destinations[index] = { ...store.destinations[index], ...updates };
      saveStoredData(store);
    }
  },
  archiveDestination(id: string) {
    this.updateDestination(id, { isArchived: true });
  },
  restoreDestination(id: string) {
    this.updateDestination(id, { isArchived: false });
  },
  deleteDestination(id: string) {
    const store = getStoredData();
    store.destinations = store.destinations.filter((d) => d.id !== id);
    saveStoredData(store);
  },

  // ==========================================
  // HOME & LIFESTYLE (CRUD)
  // ==========================================
  getHomeOptions(includeArchived: boolean = false): HomeOption[] {
    const homes = getStoredData().homeOptions;
    return includeArchived ? homes : homes.filter((h) => !h.isArchived);
  },
  addHomeOption(home: HomeOption) {
    const store = getStoredData();
    store.homeOptions.unshift(home);
    saveStoredData(store);
  },
  updateHomeOption(id: string, updates: Partial<HomeOption>) {
    const store = getStoredData();
    const index = store.homeOptions.findIndex((h) => h.id === id);
    if (index !== -1) {
      store.homeOptions[index] = { ...store.homeOptions[index], ...updates };
      saveStoredData(store);
    }
  },
  archiveHomeOption(id: string) {
    this.updateHomeOption(id, { isArchived: true });
  },
  restoreHomeOption(id: string) {
    this.updateHomeOption(id, { isArchived: false });
  },
  deleteHomeOption(id: string) {
    const store = getStoredData();
    store.homeOptions = store.homeOptions.filter((h) => h.id !== id);
    saveStoredData(store);
  },

  // ==========================================
  // JOURNAL ENTRIES (CRUD)
  // ==========================================
  getJournalEntries(): JournalEntry[] {
    return getStoredData().journalEntries;
  },
  addJournalEntry(entry: JournalEntry) {
    const store = getStoredData();
    store.journalEntries.unshift(entry);
    saveStoredData(store);
  },
  updateJournalEntry(id: string, updates: Partial<JournalEntry>) {
    const store = getStoredData();
    const index = store.journalEntries.findIndex((j) => j.id === id);
    if (index !== -1) {
      store.journalEntries[index] = { ...store.journalEntries[index], ...updates };
      saveStoredData(store);
    }
  },
  deleteJournalEntry(id: string) {
    const store = getStoredData();
    store.journalEntries = store.journalEntries.filter((j) => j.id !== id);
    saveStoredData(store);
  },

  // ==========================================
  // LIFE REVIEWS (CRUD)
  // ==========================================
  getLifeReviews(): LifeReview[] {
    return getStoredData().lifeReviews;
  },
  saveLifeReview(review: LifeReview) {
    const store = getStoredData();
    const existingIndex = store.lifeReviews.findIndex(
      (r) => r.periodMonth === review.periodMonth && r.periodYear === review.periodYear
    );
    if (existingIndex >= 0) {
      store.lifeReviews[existingIndex] = review;
    } else {
      store.lifeReviews.unshift(review);
    }
    saveStoredData(store);
  },
  deleteLifeReview(id: string) {
    const store = getStoredData();
    store.lifeReviews = store.lifeReviews.filter((r) => r.id !== id);
    saveStoredData(store);
  },

  // ==========================================
  // USER PREFERENCES & SETTINGS (CRUD)
  // ==========================================
  getUserPreferences(): UserPreferences {
    return getStoredData().preferences;
  },
  updateUserPreferences(updates: Partial<UserPreferences>) {
    const store = getStoredData();
    store.preferences = { ...store.preferences, ...updates };
    saveStoredData(store);
  },
};
