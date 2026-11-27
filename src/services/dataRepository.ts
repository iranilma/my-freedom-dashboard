import {
  BusinessTransaction,
  PersonalTransaction,
  InternalTransfer,
  Lead,
  Client,
  Goal,
  Task,
  Destination,
  HomeOption,
  JournalEntry,
  LifeReview,
  ServicePackage,
  Proposal,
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

const STORAGE_KEY = "my_freedom_dashboard_state_v1";

interface DashboardStore {
  services: ServicePackage[];
  goals: Goal[];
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
}

function getStoredData(): DashboardStore {
  if (typeof window === "undefined") {
    return {
      services: INITIAL_SERVICES,
      goals: INITIAL_GOALS,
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
    };
  }

  const existing = localStorage.getItem(STORAGE_KEY);
  if (!existing) {
    const initial: DashboardStore = {
      services: INITIAL_SERVICES,
      goals: INITIAL_GOALS,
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
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }

  try {
    return JSON.parse(existing);
  } catch {
    return {
      services: INITIAL_SERVICES,
      goals: INITIAL_GOALS,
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
    };
  }
}

function saveStoredData(store: DashboardStore) {
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  }
}

export const DataRepository = {
  // Financial metrics
  getFinancialSummary() {
    const store = getStoredData();

    // Business calculations
    const bizIncome = store.businessTransactions
      .filter((t) => t.type === "income")
      .reduce((acc, t) => acc + t.convertedUsdAmount, 0);

    const bizExpenses = store.businessTransactions
      .filter((t) => t.type === "expense")
      .reduce((acc, t) => acc + t.convertedUsdAmount, 0);

    const bizProfit = bizIncome - bizExpenses;

    // Personal calculations:
    // Personal income includes direct personal income PLUS transfers from business.
    // Double counting rule: Consolidated financial view does not add bizIncome + personal transfer.
    const personalIncome = store.personalTransactions
      .filter((t) => t.type === "income")
      .reduce((acc, t) => acc + t.convertedUsdAmount, 0);

    const personalExpenses = store.personalTransactions
      .filter((t) => t.type === "expense")
      .reduce((acc, t) => acc + t.convertedUsdAmount, 0);

    const personalSavings = store.personalTransactions
      .filter((t) => t.type === "savings_deposit")
      .reduce((acc, t) => acc + t.convertedUsdAmount, 0);

    const personalNetIncome = personalIncome - personalExpenses;

    const totalTransferredToPersonal = store.transfers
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

  // Business Transactions
  getBusinessTransactions(): BusinessTransaction[] {
    return getStoredData().businessTransactions;
  },
  addBusinessTransaction(tx: BusinessTransaction) {
    const store = getStoredData();
    store.businessTransactions.unshift(tx);
    saveStoredData(store);
  },

  // Personal Transactions
  getPersonalTransactions(): PersonalTransaction[] {
    return getStoredData().personalTransactions;
  },
  addPersonalTransaction(tx: PersonalTransaction) {
    const store = getStoredData();
    store.personalTransactions.unshift(tx);
    saveStoredData(store);
  },

  // Transfers
  getTransfers(): InternalTransfer[] {
    return getStoredData().transfers;
  },
  recordTransfer(transfer: InternalTransfer) {
    const store = getStoredData();
    store.transfers.unshift(transfer);

    // Also automatically create the personal transaction corresponding to this transfer
    const personalTx: PersonalTransaction = {
      id: `ptx-trf-${Date.now()}`,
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
    };
    store.personalTransactions.unshift(personalTx);

    saveStoredData(store);
  },

  // Leads
  getLeads(): Lead[] {
    return getStoredData().leads;
  },
  addLead(lead: Lead) {
    const store = getStoredData();
    store.leads.unshift(lead);
    saveStoredData(store);
  },
  updateLeadStatus(leadId: string, status: Lead["status"]) {
    const store = getStoredData();
    const lead = store.leads.find((l) => l.id === leadId);
    if (lead) {
      lead.status = status;
      saveStoredData(store);
    }
  },

  // Clients
  getClients(): Client[] {
    return getStoredData().clients;
  },
  addClient(client: Client) {
    const store = getStoredData();
    store.clients.unshift(client);
    saveStoredData(store);
  },

  // Services
  getServices(): ServicePackage[] {
    return getStoredData().services;
  },
  updateService(serviceId: string, updates: Partial<ServicePackage>) {
    const store = getStoredData();
    const index = store.services.findIndex((s) => s.id === serviceId);
    if (index !== -1) {
      store.services[index] = { ...store.services[index], ...updates };
      saveStoredData(store);
    }
  },

  // Goals
  getGoals(): Goal[] {
    return getStoredData().goals;
  },
  addGoal(goal: Goal) {
    const store = getStoredData();
    store.goals.unshift(goal);
    saveStoredData(store);
  },
  updateGoalProgress(goalId: string, progress: number, status?: Goal["status"]) {
    const store = getStoredData();
    const goal = store.goals.find((g) => g.id === goalId);
    if (goal) {
      goal.progress = progress;
      if (status) goal.status = status;
      saveStoredData(store);
    }
  },

  // Tasks
  getTasks(): Task[] {
    return getStoredData().tasks;
  },
  addTask(task: Task) {
    const store = getStoredData();
    store.tasks.unshift(task);
    saveStoredData(store);
  },
  updateTaskStatus(taskId: string, status: Task["status"]) {
    const store = getStoredData();
    const task = store.tasks.find((t) => t.id === taskId);
    if (task) {
      task.status = status;
      if (status === "completed") {
        task.completionDate = new Date().toISOString().split("T")[0];
      }
      saveStoredData(store);
    }
  },

  // Travel Destinations
  getDestinations(): Destination[] {
    return getStoredData().destinations;
  },
  addDestination(destination: Destination) {
    const store = getStoredData();
    store.destinations.unshift(destination);
    saveStoredData(store);
  },

  // Home Options
  getHomeOptions(): HomeOption[] {
    return getStoredData().homeOptions;
  },
  addHomeOption(home: HomeOption) {
    const store = getStoredData();
    store.homeOptions.unshift(home);
    saveStoredData(store);
  },

  // Journal
  getJournalEntries(): JournalEntry[] {
    return getStoredData().journalEntries;
  },
  addJournalEntry(entry: JournalEntry) {
    const store = getStoredData();
    store.journalEntries.unshift(entry);
    saveStoredData(store);
  },

  // Life Reviews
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
};
