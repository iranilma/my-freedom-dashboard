export type CurrencyCode = "USD" | "GBP" | "THB";

export interface ExchangeRate {
  id: string;
  fromCurrency: CurrencyCode;
  toCurrency: CurrencyCode;
  rate: number;
  source: "automatic_api" | "manual_entry" | "user_override";
  retrievalDate: string;
}

export interface BusinessTransaction {
  id: string;
  transactionDate: string;
  type: "income" | "expense";
  category: "client_payment" | "service_revenue" | "recurring_revenue" | "software_tools" | "marketing" | "contractor" | "operating_expense" | "other";
  description: string;
  clientId?: string;
  clientName?: string;
  originalAmount: number;
  originalCurrency: CurrencyCode;
  exchangeRateApplied: number;
  convertedUsdAmount: number;
  exchangeRateSource: string;
  exchangeRateRetrievalDate: string;
  isVoided?: boolean;
  notes?: string;
}

export interface PersonalTransaction {
  id: string;
  transactionDate: string;
  type: "income" | "expense" | "savings_deposit";
  category: "living_costs" | "housing" | "food" | "travel" | "health" | "personal_development" | "transfer_from_business" | "direct_income" | "other";
  description: string;
  originalAmount: number;
  originalCurrency: CurrencyCode;
  exchangeRateApplied: number;
  convertedUsdAmount: number;
  exchangeRateSource: string;
  exchangeRateRetrievalDate: string;
  isInternalTransfer?: boolean;
  transferId?: string;
  isVoided?: boolean;
  notes?: string;
}

export interface InternalTransfer {
  id: string;
  transferDate: string;
  sourceEnvironment: "business";
  destinationEnvironment: "personal";
  originalAmount: number;
  originalCurrency: CurrencyCode;
  exchangeRateApplied: number;
  convertedUsdAmount: number;
  notes?: string;
  isCancelled?: boolean;
}

export interface Lead {
  id: string;
  businessName: string;
  contactName: string;
  email: string;
  website: string;
  country: string;
  industry: string;
  leadSource: string;
  estimatedOpportunityValue: number;
  currency: CurrencyCode;
  status: "new_lead" | "researched" | "contacted" | "follow_up" | "discovery_call" | "proposal_sent" | "negotiation" | "won" | "lost";
  notes: string;
  nextFollowUpDate: string;
  isArchived?: boolean;
}

export interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
  country?: string;
  servicesPurchased: string;
  contractValue: number;
  currency: CurrencyCode;
  contractStartDate: string;
  contractEndDate?: string;
  contractStatus: "active" | "paused" | "completed" | "cancelled";
  paymentStatus: "current" | "pending" | "overdue";
  recurringSupportPackage?: string;
  retainerAmount?: number;
  retainerCurrency?: CurrencyCode;
  billingFrequency?: "monthly" | "quarterly" | "annual";
  notes?: string;
  isArchived?: boolean;
}

export interface Proposal {
  id: string;
  leadId?: string;
  clientName: string;
  title: string;
  value: number;
  currency: CurrencyCode;
  sentDate: string;
  validUntil: string;
  status: "draft" | "sent" | "accepted" | "rejected";
}

export interface ServicePackage {
  id: string;
  name: string;
  packageType: "one_off" | "recurring";
  price: number;
  currency: CurrencyCode;
  description: string;
  isActive: boolean;
}

export interface GoalMilestone {
  id: string;
  title: string;
  targetDate: string;
  isCompleted: boolean;
  targetValue?: string;
  completionDate?: string;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  timeframe: "long_term_2031" | "annual" | "quarterly" | "monthly" | "weekly";
  category: "Financial Freedom" | "Geographical Freedom" | "Family" | "Travel" | "Home & Lifestyle" | "Personal Development" | "Wellbeing";
  startDate: string;
  targetDate: string;
  status: "not_started" | "in_progress" | "completed" | "on_hold";
  progress: number; // 0-100
  priority: "low" | "medium" | "high" | "critical";
  milestones?: GoalMilestone[];
  isArchived?: boolean;
}

export interface SprintMonthPlan {
  id: string;
  monthName: string;
  period: string; // e.g. "Month 1 • December 2026"
  targetRange: string; // e.g. "US$1,000 – $1,500"
  targetAmount: number; // 1500
  focusDescription: string;
  milestones: GoalMilestone[];
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  notes?: string;
  project?: string;
  relatedModule?: string;
  dueDate: string;
  priority: "low" | "medium" | "high" | "critical";
  status: "not_started" | "in_progress" | "completed" | "on_hold";
  completionDate?: string;
  isArchived?: boolean;
}

export interface Destination {
  id: string;
  country: string;
  city: string;
  title?: string;
  description?: string;
  travelPurpose?: string;
  priority: "low" | "medium" | "high" | "critical";
  estimatedTravelBudget: number;
  actualCost: number;
  amountSaved: number;
  currency: CurrencyCode;
  plannedTravelDate: string;
  plannedReturnDate?: string;
  status: "wishlist" | "planned" | "booked" | "completed";
  notes?: string;
  isArchived?: boolean;
}

export interface HomeOption {
  id: string;
  city: string;
  country: string;
  climatePreference: string;
  lifestyleDescription: string;
  estimatedMonthlyLivingCost: number;
  currency: CurrencyCode;
  preferredEnvironment: string;
  housingPreferences?: string;
  internetInfrastructure?: string;
  comparisonStatus: "top_choice" | "exploring" | "archived";
  notes?: string;
  isArchived?: boolean;
}

export interface JournalEntry {
  id: string;
  entryDate: string;
  title: string;
  content: string;
  category: string;
  mood?: string;
  tags?: string[];
}

export interface LifeReview {
  id: string;
  periodMonth: number;
  periodYear: number;
  whatWentWell: string;
  whatAccomplished: string;
  whatChallenged: string;
  whatLearned: string;
  whatShouldChange: string;
  whatMattersMost: string;
  isDraft?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserPreferences {
  fullName: string;
  email: string;
  reportingCurrency: CurrencyCode;
  supportedCurrencies: CurrencyCode[];
  fxPreference: string;
  timezone: string;
  dateFormat: string;
  theme: string;
  financialCategories: string[];
}
