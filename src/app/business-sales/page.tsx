"use client";

import React, { useState, useEffect } from "react";
import { DataRepository } from "@/services/dataRepository";
import { fxEngine } from "@/services/currencyEngine";
import { Lead, Client, ServicePackage, CurrencyCode } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  Briefcase,
  Users,
  Layers,
  Plus,
  ArrowRight,
  CheckCircle2,
  Clock,
  Sparkles,
  Edit2,
  PhoneCall,
  FileText,
  DollarSign,
  Search,
  Filter,
  Eye,
  Trash2,
  Archive,
  RefreshCw,
  Building,
  Mail,
  Globe,
  Calendar,
  UserCheck,
} from "lucide-react";
import { CreateEditModal } from "@/components/ui/CreateEditModal";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";
import { RecordActionMenu } from "@/components/ui/RecordActionMenu";
import { FormField } from "@/components/ui/FormField";
import { EmptyState } from "@/components/ui/EmptyState";

const PIPELINE_STAGES: { id: Lead["status"]; label: string; color: string }[] = [
  { id: "new_lead", label: "1. New Lead", color: "bg-surface border-ink-subtle text-ink-main" },
  { id: "researched", label: "2. Researched", color: "bg-primary-subtle text-primary border-primary/20" },
  { id: "contacted", label: "3. Contacted", color: "bg-blue-50 text-blue-800 border-blue-200" },
  { id: "follow_up", label: "4. Follow-up", color: "bg-amber-50 text-amber-800 border-amber-200" },
  { id: "discovery_call", label: "5. Discovery Call", color: "bg-purple-50 text-purple-800 border-purple-200" },
  { id: "proposal_sent", label: "6. Proposal Sent", color: "bg-accent-subtle text-accent-dark border-accent/30 font-bold" },
  { id: "negotiation", label: "7. Negotiation", color: "bg-indigo-50 text-indigo-800 border-indigo-200" },
  { id: "won", label: "8. Won", color: "bg-status-success/15 text-status-success border-status-success/30 font-bold" },
  { id: "lost", label: "9. Lost", color: "bg-ink-subtle/50 text-ink-muted border-ink-subtle" },
];

export default function BusinessSalesPage() {
  const [activeTab, setActiveTab] = useState<"pipeline" | "clients" | "services">("pipeline");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [services, setServices] = useState<ServicePackage[]>([]);

  // Search & Filter
  const [leadSearch, setLeadSearch] = useState("");
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [showArchivedLeads, setShowArchivedLeads] = useState(false);

  const [clientSearch, setClientSearch] = useState("");
  const [clientStatusFilter, setClientStatusFilter] = useState<string>("all");
  const [showArchivedClients, setShowArchivedClients] = useState(false);

  // Modals & Dialogs
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [viewingLead, setViewingLead] = useState<Lead | null>(null);
  const [deletingLead, setDeletingLead] = useState<Lead | null>(null);

  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [viewingClient, setViewingClient] = useState<Client | null>(null);
  const [deletingClient, setDeletingClient] = useState<Client | null>(null);

  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServicePackage | null>(null);
  const [deletingService, setDeletingService] = useState<ServicePackage | null>(null);

  // Lead Form
  const [leadForm, setLeadForm] = useState({
    businessName: "",
    contactName: "",
    email: "",
    website: "",
    country: "United Kingdom",
    industry: "Professional Services",
    leadSource: "Direct Referral",
    estimatedValue: "1500",
    currency: "USD" as CurrencyCode,
    status: "new_lead" as Lead["status"],
    notes: "",
    nextFollowUpDate: new Date().toISOString().split("T")[0],
  });

  // Client Form
  const [clientForm, setClientForm] = useState({
    name: "",
    company: "",
    email: "",
    country: "United Kingdom",
    servicesPurchased: "Digital Business System",
    contractValue: "1500",
    currency: "USD" as CurrencyCode,
    contractStartDate: new Date().toISOString().split("T")[0],
    contractEndDate: "",
    contractStatus: "active" as Client["contractStatus"],
    paymentStatus: "current" as Client["paymentStatus"],
    recurringSupportPackage: "Business Care ($249/mo)",
    retainerAmount: "249",
    retainerCurrency: "USD" as CurrencyCode,
    billingFrequency: "monthly" as Client["billingFrequency"],
    notes: "",
  });

  // Service Form
  const [serviceForm, setServiceForm] = useState({
    name: "",
    packageType: "one_off" as ServicePackage["packageType"],
    price: "1500",
    currency: "USD" as CurrencyCode,
    description: "",
    isActive: true,
  });

  useEffect(() => {
    refreshData();
    const unsubscribe = DataRepository.subscribeToDataChanges(() => {
      refreshData();
    });
    return () => unsubscribe();
  }, [showArchivedLeads, showArchivedClients]);

  const refreshData = () => {
    setLeads(DataRepository.getLeads(showArchivedLeads));
    setClients(DataRepository.getClients(showArchivedClients));
    setServices(DataRepository.getServices());
  };

  // --- Lead Handlers ---
  const handleOpenNewLead = () => {
    setEditingLead(null);
    setLeadForm({
      businessName: "",
      contactName: "",
      email: "",
      website: "",
      country: "United Kingdom",
      industry: "Professional Services",
      leadSource: "Direct Referral",
      estimatedValue: "1500",
      currency: "USD",
      status: "new_lead",
      notes: "",
      nextFollowUpDate: new Date().toISOString().split("T")[0],
    });
    setIsLeadModalOpen(true);
  };

  const handleEditLead = (lead: Lead) => {
    setEditingLead(lead);
    setLeadForm({
      businessName: lead.businessName,
      contactName: lead.contactName || "",
      email: lead.email || "",
      website: lead.website || "",
      country: lead.country || "United Kingdom",
      industry: lead.industry || "",
      leadSource: lead.leadSource || "Direct Referral",
      estimatedValue: String(lead.estimatedOpportunityValue),
      currency: lead.currency,
      status: lead.status,
      notes: lead.notes || "",
      nextFollowUpDate: lead.nextFollowUpDate || "",
    });
    setIsLeadModalOpen(true);
  };

  const handleSaveLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadForm.businessName.trim()) return;

    if (editingLead) {
      DataRepository.updateLead(editingLead.id, {
        businessName: leadForm.businessName.trim(),
        contactName: leadForm.contactName.trim(),
        email: leadForm.email.trim(),
        website: leadForm.website.trim(),
        country: leadForm.country,
        industry: leadForm.industry.trim() || "Professional Services",
        leadSource: leadForm.leadSource,
        estimatedOpportunityValue: parseFloat(leadForm.estimatedValue) || 0,
        currency: leadForm.currency,
        status: leadForm.status,
        notes: leadForm.notes.trim(),
        nextFollowUpDate: leadForm.nextFollowUpDate,
      });
    } else {
      const newLead: Lead = {
        id: `lead-${Date.now()}`,
        businessName: leadForm.businessName.trim(),
        contactName: leadForm.contactName.trim(),
        email: leadForm.email.trim(),
        website: leadForm.website.trim(),
        country: leadForm.country,
        industry: leadForm.industry.trim() || "Professional Services",
        leadSource: leadForm.leadSource,
        estimatedOpportunityValue: parseFloat(leadForm.estimatedValue) || 0,
        currency: leadForm.currency,
        status: leadForm.status,
        notes: leadForm.notes.trim(),
        nextFollowUpDate: leadForm.nextFollowUpDate,
        isArchived: false,
      };
      DataRepository.addLead(newLead);
    }

    setIsLeadModalOpen(false);
    refreshData();
  };

  const handleStageChange = (leadId: string, newStage: Lead["status"]) => {
    DataRepository.updateLeadStatus(leadId, newStage);
    refreshData();
  };

  const handleArchiveLead = (lead: Lead) => {
    if (lead.isArchived) {
      DataRepository.restoreLead(lead.id);
    } else {
      DataRepository.archiveLead(lead.id);
    }
    refreshData();
  };

  const handleConfirmDeleteLead = () => {
    if (!deletingLead) return;
    DataRepository.deleteLead(deletingLead.id);
    setDeletingLead(null);
    refreshData();
  };

  const handleConvertLeadToClient = (lead: Lead) => {
    setEditingClient(null);
    setClientForm({
      name: lead.contactName || lead.businessName,
      company: lead.businessName,
      email: lead.email || "",
      country: lead.country || "United Kingdom",
      servicesPurchased: "Digital Business System",
      contractValue: String(lead.estimatedOpportunityValue || 1500),
      currency: lead.currency || "USD",
      contractStartDate: new Date().toISOString().split("T")[0],
      contractEndDate: "",
      contractStatus: "active",
      paymentStatus: "current",
      recurringSupportPackage: "Business Care ($249/mo)",
      retainerAmount: "249",
      retainerCurrency: lead.currency || "USD",
      billingFrequency: "monthly",
      notes: `Converted from lead: ${lead.notes || ""}`,
    });
    // Update lead to won if not already
    if (lead.status !== "won") {
      DataRepository.updateLeadStatus(lead.id, "won");
    }
    setIsClientModalOpen(true);
  };

  // --- Client Handlers ---
  const handleOpenNewClient = () => {
    setEditingClient(null);
    setClientForm({
      name: "",
      company: "",
      email: "",
      country: "United Kingdom",
      servicesPurchased: "Digital Business System",
      contractValue: "1500",
      currency: "USD",
      contractStartDate: new Date().toISOString().split("T")[0],
      contractEndDate: "",
      contractStatus: "active",
      paymentStatus: "current",
      recurringSupportPackage: "Business Care ($249/mo)",
      retainerAmount: "249",
      retainerCurrency: "USD",
      billingFrequency: "monthly",
      notes: "",
    });
    setIsClientModalOpen(true);
  };

  const handleEditClient = (client: Client) => {
    setEditingClient(client);
    setClientForm({
      name: client.name,
      company: client.company,
      email: client.email,
      country: client.country || "United Kingdom",
      servicesPurchased: client.servicesPurchased,
      contractValue: String(client.contractValue),
      currency: client.currency,
      contractStartDate: client.contractStartDate,
      contractEndDate: client.contractEndDate || "",
      contractStatus: client.contractStatus,
      paymentStatus: client.paymentStatus,
      recurringSupportPackage: client.recurringSupportPackage || "",
      retainerAmount: client.retainerAmount ? String(client.retainerAmount) : "",
      retainerCurrency: client.retainerCurrency || client.currency || "USD",
      billingFrequency: client.billingFrequency || "monthly",
      notes: client.notes || "",
    });
    setIsClientModalOpen(true);
  };

  const handleSaveClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientForm.name.trim() || !clientForm.company.trim()) return;

    if (editingClient) {
      DataRepository.updateClient(editingClient.id, {
        name: clientForm.name.trim(),
        company: clientForm.company.trim(),
        email: clientForm.email.trim(),
        country: clientForm.country,
        servicesPurchased: clientForm.servicesPurchased,
        contractValue: parseFloat(clientForm.contractValue) || 0,
        currency: clientForm.currency,
        contractStartDate: clientForm.contractStartDate,
        contractEndDate: clientForm.contractEndDate || undefined,
        contractStatus: clientForm.contractStatus,
        paymentStatus: clientForm.paymentStatus,
        recurringSupportPackage: clientForm.recurringSupportPackage || undefined,
        retainerAmount: clientForm.retainerAmount ? parseFloat(clientForm.retainerAmount) : undefined,
        retainerCurrency: clientForm.retainerCurrency,
        billingFrequency: clientForm.billingFrequency,
        notes: clientForm.notes.trim() || undefined,
      });
    } else {
      const newClient: Client = {
        id: `cli-${Date.now()}`,
        name: clientForm.name.trim(),
        company: clientForm.company.trim(),
        email: clientForm.email.trim(),
        country: clientForm.country,
        servicesPurchased: clientForm.servicesPurchased,
        contractValue: parseFloat(clientForm.contractValue) || 0,
        currency: clientForm.currency,
        contractStartDate: clientForm.contractStartDate,
        contractEndDate: clientForm.contractEndDate || undefined,
        contractStatus: clientForm.contractStatus,
        paymentStatus: clientForm.paymentStatus,
        recurringSupportPackage: clientForm.recurringSupportPackage || undefined,
        retainerAmount: clientForm.retainerAmount ? parseFloat(clientForm.retainerAmount) : undefined,
        retainerCurrency: clientForm.retainerCurrency,
        billingFrequency: clientForm.billingFrequency,
        notes: clientForm.notes.trim() || undefined,
        isArchived: false,
      };
      DataRepository.addClient(newClient);
    }

    setIsClientModalOpen(false);
    refreshData();
  };

  const handleArchiveClient = (client: Client) => {
    if (client.isArchived) {
      DataRepository.restoreClient(client.id);
    } else {
      DataRepository.archiveClient(client.id);
    }
    refreshData();
  };

  const handleConfirmDeleteClient = () => {
    if (!deletingClient) return;
    DataRepository.deleteClient(deletingClient.id);
    setDeletingClient(null);
    refreshData();
  };

  // --- Service Handlers ---
  const handleOpenNewService = () => {
    setEditingService(null);
    setServiceForm({
      name: "",
      packageType: "one_off",
      price: "1500",
      currency: "USD",
      description: "",
      isActive: true,
    });
    setIsServiceModalOpen(true);
  };

  const handleEditService = (service: ServicePackage) => {
    setEditingService(service);
    setServiceForm({
      name: service.name,
      packageType: service.packageType,
      price: String(service.price),
      currency: service.currency,
      description: service.description,
      isActive: service.isActive,
    });
    setIsServiceModalOpen(true);
  };

  const handleSaveService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceForm.name.trim()) return;

    if (editingService) {
      DataRepository.updateService(editingService.id, {
        name: serviceForm.name.trim(),
        packageType: serviceForm.packageType,
        price: parseFloat(serviceForm.price) || 0,
        currency: serviceForm.currency,
        description: serviceForm.description.trim(),
        isActive: serviceForm.isActive,
      });
    } else {
      const newService: ServicePackage = {
        id: `svc-${Date.now()}`,
        name: serviceForm.name.trim(),
        packageType: serviceForm.packageType,
        price: parseFloat(serviceForm.price) || 0,
        currency: serviceForm.currency,
        description: serviceForm.description.trim(),
        isActive: serviceForm.isActive,
      };
      DataRepository.addService(newService);
    }

    setIsServiceModalOpen(false);
    refreshData();
  };

  const handleConfirmDeleteService = () => {
    if (!deletingService) return;
    DataRepository.deleteService(deletingService.id);
    setDeletingService(null);
    refreshData();
  };

  // Filtered Leads
  const filteredLeads = leads.filter((lead) => {
    const matchesSearch =
      lead.businessName.toLowerCase().includes(leadSearch.toLowerCase()) ||
      lead.contactName?.toLowerCase().includes(leadSearch.toLowerCase()) ||
      lead.industry?.toLowerCase().includes(leadSearch.toLowerCase()) ||
      lead.country?.toLowerCase().includes(leadSearch.toLowerCase());
    const matchesStage = stageFilter === "all" || lead.status === stageFilter;
    return matchesSearch && matchesStage;
  });

  // Filtered Clients
  const filteredClients = clients.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(clientSearch.toLowerCase()) ||
      c.company.toLowerCase().includes(clientSearch.toLowerCase()) ||
      c.servicesPurchased.toLowerCase().includes(clientSearch.toLowerCase());
    const matchesStatus = clientStatusFilter === "all" || c.contractStatus === clientStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // Multi-Currency Pipeline & Retainers Valuation
  const pipelineValuation = fxEngine.calculatePipelineValuation(leads);
  const retainerValuation = fxEngine.calculateMonthlyRetainersValuation(clients);
  const activeClientsCount = clients.filter((c) => c.contractStatus === "active" && !c.isArchived).length;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-accent uppercase tracking-wider mb-1">
            <Briefcase size={15} />
            <span>Module 03 • Business & Sales CRM</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-primary tracking-tight">
            Digital Solutions CRM
          </h1>
          <p className="text-xs sm:text-sm text-ink-secondary mt-1">
            Lead pipeline, active retainers, client contracts, and dynamic solution packages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            onClick={handleOpenNewClient}
            className="px-3.5 sm:px-4 py-2.5 rounded-xl border border-ink-subtle bg-surface text-ink-main font-semibold text-xs hover:bg-background transition shadow-card flex items-center space-x-1.5"
          >
            <Users size={15} className="text-primary" />
            <span>+ Add Client</span>
          </button>
          <button
            onClick={handleOpenNewLead}
            className="px-3.5 sm:px-4 py-2.5 rounded-xl bg-primary text-white font-semibold text-xs tracking-wide hover:bg-primary-dark transition shadow-card flex items-center space-x-2"
          >
            <Plus size={16} className="text-accent" />
            <span>New Lead</span>
          </button>
        </div>
      </div>

      {/* Overview Metric Cards (Responsive: 1 col mobile, 2 col tablet/iPad, 4 col desktop) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        {/* Card 1: Pipeline Value (Consolidated USD Equiv + Multi-currency Breakdown) */}
        <div className="bg-surface rounded-2xl p-5 border border-ink-subtle shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-ink-secondary uppercase tracking-wider mb-1">
              <span>Pipeline Value</span>
              <DollarSign size={16} className="text-accent" />
            </div>
            <div className="my-1.5">
              <div className="text-2xl sm:text-3xl font-serif font-bold text-primary tracking-tight">
                {formatCurrency(pipelineValuation.consolidatedUsd, "USD")}
              </div>
              <div className="text-[11px] font-medium text-ink-secondary mt-0.5">
                Pipeline Forecast (USD Equiv.) • {pipelineValuation.totalOpportunityCount} leads
              </div>
            </div>

            {/* Currency Breakdown */}
            <div className="flex flex-wrap gap-1.5 my-2.5">
              {pipelineValuation.breakdown.GBP > 0 && (
                <span className="px-2 py-0.5 rounded-md bg-background border border-ink-subtle text-[11px] font-semibold text-primary">
                  GBP: £{pipelineValuation.breakdown.GBP.toLocaleString()}
                </span>
              )}
              {pipelineValuation.breakdown.THB > 0 && (
                <span className="px-2 py-0.5 rounded-md bg-background border border-ink-subtle text-[11px] font-semibold text-primary">
                  THB: ฿{pipelineValuation.breakdown.THB.toLocaleString()}
                </span>
              )}
              {pipelineValuation.breakdown.USD > 0 && (
                <span className="px-2 py-0.5 rounded-md bg-background border border-ink-subtle text-[11px] font-semibold text-primary">
                  USD: ${pipelineValuation.breakdown.USD.toLocaleString()}
                </span>
              )}
            </div>
          </div>
          <div className="text-[10px] text-ink-secondary pt-2 border-t border-ink-subtle/50 flex flex-col gap-0.5">
            <span>Rates: £1 = $1.285 • ฿1 = $0.029 (Verified Nov 2026)</span>
            <span className="text-[9px] text-ink-muted">Unrealized opportunities — non-revenue</span>
          </div>
        </div>

        {/* Card 2: Active Clients */}
        <div className="bg-surface rounded-2xl p-5 border border-ink-subtle shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-ink-secondary uppercase tracking-wider mb-1">
              <span>Active Clients</span>
              <Users size={16} className="text-primary" />
            </div>
            <div className="my-1.5">
              <div className="text-2xl sm:text-3xl font-serif font-bold text-primary tracking-tight">
                {activeClientsCount}
              </div>
              <div className="text-xs text-ink-secondary mt-0.5">
                {clients.filter((c) => c.isArchived).length > 0
                  ? `+ ${clients.filter((c) => c.isArchived).length} archived`
                  : "Retainers & implementation"}
              </div>
            </div>
          </div>
          <div className="text-[11px] text-status-success font-medium pt-2 border-t border-ink-subtle/50">
            100% current on payments
          </div>
        </div>

        {/* Card 3: Monthly Retainers (Consolidated USD Equiv + Breakdown) */}
        <div className="bg-surface rounded-2xl p-5 border border-ink-subtle shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-ink-secondary uppercase tracking-wider mb-1">
              <span>Monthly Retainers (MRR)</span>
              <Clock size={16} className="text-accent" />
            </div>
            <div className="my-1.5">
              <div className="text-2xl sm:text-3xl font-serif font-bold text-primary tracking-tight">
                {formatCurrency(retainerValuation.consolidatedUsdMonthly, "USD")}
                <span className="text-xs font-sans font-normal text-ink-secondary ml-1">/ mo</span>
              </div>
              <div className="text-[11px] font-medium text-ink-secondary mt-0.5">
                Monthly Recurring Revenue • {retainerValuation.activeRetainerCount} active
              </div>
            </div>

            {/* Retainer Currency Breakdown */}
            <div className="flex flex-wrap gap-1.5 my-2.5">
              {retainerValuation.breakdown.GBP > 0 && (
                <span className="px-2 py-0.5 rounded-md bg-background border border-ink-subtle text-[11px] font-semibold text-primary">
                  GBP: £{retainerValuation.breakdown.GBP.toLocaleString()}/mo
                </span>
              )}
              {retainerValuation.breakdown.USD > 0 && (
                <span className="px-2 py-0.5 rounded-md bg-background border border-ink-subtle text-[11px] font-semibold text-primary">
                  USD: ${retainerValuation.breakdown.USD.toLocaleString()}/mo
                </span>
              )}
              {retainerValuation.breakdown.THB > 0 && (
                <span className="px-2 py-0.5 rounded-md bg-background border border-ink-subtle text-[11px] font-semibold text-primary">
                  THB: ฿{retainerValuation.breakdown.THB.toLocaleString()}/mo
                </span>
              )}
            </div>
          </div>
          <div className="text-[10px] text-ink-secondary pt-2 border-t border-ink-subtle/50">
            Normalized monthly • Rates: £1 = $1.285 • ฿1 = $0.029
          </div>
        </div>

        {/* Card 4: Active Packages */}
        <div className="bg-surface rounded-2xl p-5 border border-ink-subtle shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-ink-secondary uppercase tracking-wider mb-1">
              <span>Active Packages</span>
              <Sparkles size={16} className="text-accent" />
            </div>
            <div className="my-1.5">
              <div className="text-2xl sm:text-3xl font-serif font-bold text-primary tracking-tight">
                {services.filter((s) => s.isActive).length}
              </div>
              <div className="text-xs text-ink-secondary mt-0.5">High-ticket solutions & retainers</div>
            </div>
          </div>
          <div className="text-[11px] text-primary font-medium pt-2 border-t border-ink-subtle/50">
            UK & International targeting
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto pb-1 gap-2 border-b border-ink-subtle">
        <button
          onClick={() => setActiveTab("pipeline")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center space-x-2 ${
            activeTab === "pipeline"
              ? "bg-primary text-white shadow-card"
              : "text-ink-secondary hover:text-ink-main hover:bg-surface"
          }`}
        >
          <Layers size={14} />
          <span>Sales Pipeline ({leads.length})</span>
        </button>
        <button
          onClick={() => setActiveTab("clients")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center space-x-2 ${
            activeTab === "clients"
              ? "bg-primary text-white shadow-card"
              : "text-ink-secondary hover:text-ink-main hover:bg-surface"
          }`}
        >
          <Users size={14} />
          <span>Clients & Retainers ({clients.length})</span>
        </button>
        <button
          onClick={() => setActiveTab("services")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center space-x-2 ${
            activeTab === "services"
              ? "bg-primary text-white shadow-card"
              : "text-ink-secondary hover:text-ink-main hover:bg-surface"
          }`}
        >
          <DollarSign size={14} />
          <span>Service Packages & Pricing ({services.length})</span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* TAB 1: Sales Pipeline Board / Table */}
      {/* ========================================================= */}
      {activeTab === "pipeline" && (
        <div className="space-y-4">
          {/* Controls: Search, Filter, Archive Toggle */}
          <div className="bg-surface rounded-2xl p-4 border border-ink-subtle shadow-card flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-secondary" />
                <input
                  type="text"
                  placeholder="Search leads by business, contact, country, industry..."
                  value={leadSearch}
                  onChange={(e) => setLeadSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-ink-subtle bg-background text-ink-main focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Filter size={14} className="text-ink-secondary flex-shrink-0" />
                <select
                  value={stageFilter}
                  onChange={(e) => setStageFilter(e.target.value)}
                  className="p-2 text-xs rounded-xl border border-ink-subtle bg-background text-ink-main focus:outline-none font-medium"
                >
                  <option value="all">All Stages</option>
                  {PIPELINE_STAGES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3">
              <label className="flex items-center space-x-2 text-xs text-ink-secondary cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showArchivedLeads}
                  onChange={(e) => setShowArchivedLeads(e.target.checked)}
                  className="rounded border-ink-subtle text-primary focus:ring-primary"
                />
                <span>Show Archived</span>
              </label>
            </div>
          </div>

          {/* Table Container */}
          <div className="bg-surface rounded-2xl border border-ink-subtle shadow-card overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-ink-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-serif font-bold text-primary text-base">Active Opportunities & Leads</h2>
                <p className="text-xs text-ink-secondary mt-0.5">
                  Showing {filteredLeads.length} of {leads.length} records • Click stage to advance pipeline
                </p>
              </div>
              <span className="text-[11px] text-ink-secondary bg-background px-2.5 py-1 rounded-lg border border-ink-subtle self-start sm:self-auto">
                9 Stage Funnel
              </span>
            </div>

            {filteredLeads.length === 0 ? (
              <EmptyState
                title="No leads found"
                description={
                  leadSearch || stageFilter !== "all"
                    ? "Try adjusting your search query or filter selection."
                    : "Start filling your sales pipeline with targeted high-value clients."
                }
                actionLabel="Create First Lead"
                onAction={handleOpenNewLead}
              />
            ) : (
              <div className="overflow-x-auto -mx-4 sm:mx-0">
                <table className="w-full text-left text-xs min-w-[760px]">
                  <thead className="bg-background/80 text-ink-secondary font-semibold uppercase tracking-wider border-b border-ink-subtle">
                    <tr>
                      <th className="py-3 px-4">Business</th>
                      <th className="py-3 px-4">Contact</th>
                      <th className="py-3 px-4">Country & Source</th>
                      <th className="py-3 px-4">Estimated Value</th>
                      <th className="py-3 px-4">Current Stage</th>
                      <th className="py-3 px-4">Next Follow-Up</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink-subtle/60 text-ink-main">
                    {filteredLeads.map((lead) => {
                      const stageObj = PIPELINE_STAGES.find((s) => s.id === lead.status);
                      return (
                        <tr
                          key={lead.id}
                          className={`hover:bg-background/50 transition ${
                            lead.isArchived ? "opacity-60 bg-background/20" : ""
                          }`}
                        >
                          <td className="py-3.5 px-4 font-semibold text-primary">
                            <div className="flex items-center space-x-1.5">
                              <span>{lead.businessName}</span>
                              {lead.isArchived && (
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-ink-subtle text-ink-secondary uppercase">
                                  Archived
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-ink-secondary font-normal">{lead.industry}</div>
                          </td>
                          <td className="py-3.5 px-4 text-ink-secondary">
                            <div className="font-medium text-ink-main">{lead.contactName || "—"}</div>
                            {lead.email && <div className="text-[10px] text-ink-muted">{lead.email}</div>}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-medium">{lead.country}</span>
                            <div className="text-[10px] text-ink-secondary">{lead.leadSource}</div>
                          </td>
                          <td className="py-3.5 px-4 font-mono font-bold text-primary">
                            {formatCurrency(lead.estimatedOpportunityValue, lead.currency)}
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              value={lead.status}
                              onChange={(e) => handleStageChange(lead.id, e.target.value as Lead["status"])}
                              className={`text-xs p-1.5 rounded-lg border font-medium cursor-pointer ${
                                stageObj ? stageObj.color : "bg-surface border-ink-subtle text-ink-main"
                              }`}
                            >
                              {PIPELINE_STAGES.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.label}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-[11px] text-ink-secondary">
                            {lead.nextFollowUpDate || "—"}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end space-x-1">
                              {lead.status === "won" && (
                                <button
                                  onClick={() => handleConvertLeadToClient(lead)}
                                  title="Convert to Client"
                                  className="p-1.5 rounded-lg text-status-success hover:bg-status-success/10 transition"
                                >
                                  <UserCheck size={16} />
                                </button>
                              )}
                              <RecordActionMenu
                                onView={() => setViewingLead(lead)}
                                onEdit={() => handleEditLead(lead)}
                                onArchive={() => handleArchiveLead(lead)}
                                onDelete={() => setDeletingLead(lead)}
                                isArchived={lead.isArchived}
                              />
                            </div>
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
      {/* TAB 2: Clients & Retainers */}
      {/* ========================================================= */}
      {activeTab === "clients" && (
        <div className="space-y-4">
          {/* Controls */}
          <div className="bg-surface rounded-2xl p-4 border border-ink-subtle shadow-card flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-secondary" />
                <input
                  type="text"
                  placeholder="Search clients by name, company, service package..."
                  value={clientSearch}
                  onChange={(e) => setClientSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-ink-subtle bg-background text-ink-main focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Filter size={14} className="text-ink-secondary flex-shrink-0" />
                <select
                  value={clientStatusFilter}
                  onChange={(e) => setClientStatusFilter(e.target.value)}
                  className="p-2 text-xs rounded-xl border border-ink-subtle bg-background text-ink-main focus:outline-none font-medium"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="paused">Paused</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3">
              <label className="flex items-center space-x-2 text-xs text-ink-secondary cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showArchivedClients}
                  onChange={(e) => setShowArchivedClients(e.target.checked)}
                  className="rounded border-ink-subtle text-primary focus:ring-primary"
                />
                <span>Show Archived</span>
              </label>
            </div>
          </div>

          {filteredClients.length === 0 ? (
            <EmptyState
              title="No clients found"
              description={
                clientSearch || clientStatusFilter !== "all"
                  ? "Try adjusting your search query or filter selection."
                  : "Add your first client contract or recurring retainer."
              }
              actionLabel="Add Client"
              onAction={handleOpenNewClient}
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
              {filteredClients.map((client) => (
                <div
                  key={client.id}
                  className={`bg-surface rounded-2xl p-5 sm:p-6 border border-ink-subtle shadow-card flex flex-col justify-between transition ${
                    client.isArchived ? "opacity-60 bg-background/30" : ""
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-semibold text-accent-dark uppercase tracking-wider">
                          {client.company}
                        </span>
                        {client.isArchived && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-ink-subtle text-ink-secondary uppercase">
                            Archived
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            client.contractStatus === "active"
                              ? "bg-status-success/10 text-status-success border border-status-success/20"
                              : client.contractStatus === "completed"
                              ? "bg-blue-50 text-blue-700 border border-blue-200"
                              : "bg-background text-ink-secondary border border-ink-subtle"
                          }`}
                        >
                          {client.contractStatus}
                        </span>
                        <RecordActionMenu
                          onView={() => setViewingClient(client)}
                          onEdit={() => handleEditClient(client)}
                          onArchive={() => handleArchiveClient(client)}
                          onDelete={() => setDeletingClient(client)}
                          isArchived={client.isArchived}
                        />
                      </div>
                    </div>

                    <h3 className="font-serif font-bold text-primary text-xl mb-1">{client.name}</h3>
                    <p className="text-xs text-ink-secondary mb-4 flex items-center space-x-1.5">
                      <Mail size={13} className="text-ink-secondary flex-shrink-0" />
                      <span>{client.email}</span>
                      {client.country && <span className="text-ink-muted">• {client.country}</span>}
                    </p>

                    <div className="p-3.5 rounded-xl bg-background border border-ink-subtle/80 text-xs space-y-2 mb-4">
                      <div className="flex justify-between items-center">
                        <span className="text-ink-secondary">Service Package:</span>
                        <span className="font-semibold text-primary">{client.servicesPurchased}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-ink-secondary">Contract Value:</span>
                        <span className="font-bold font-mono text-primary text-sm">
                          {formatCurrency(client.contractValue, client.currency)}
                        </span>
                      </div>
                      {(client.recurringSupportPackage || (client.retainerAmount && client.retainerAmount > 0)) && (
                        <div className="flex justify-between items-center">
                          <span className="text-ink-secondary">Monthly Retainer:</span>
                          <span className="font-semibold text-accent-dark">
                            {client.retainerAmount
                              ? `${formatCurrency(client.retainerAmount, client.retainerCurrency || client.currency || "USD")}/${client.billingFrequency === "annual" ? "yr" : client.billingFrequency === "quarterly" ? "qtr" : "mo"}`
                              : client.recurringSupportPackage}
                          </span>
                        </div>
                      )}
                      {client.notes && (
                        <div className="pt-2 border-t border-ink-subtle/60 text-[11px] text-ink-secondary italic">
                          "{client.notes}"
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-ink-subtle/70 text-xs text-ink-secondary">
                    <span>Start: {formatDate(client.contractStartDate)}</span>
                    <span className="font-semibold capitalize text-status-success">
                      Payment: {client.paymentStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 3: Services & Pricing */}
      {/* ========================================================= */}
      {activeTab === "services" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-ink-secondary">
              Offer packages tailored for high-ticket systems and monthly business care retainers.
            </p>
            <button
              onClick={handleOpenNewService}
              className="px-3.5 py-2 rounded-xl bg-primary text-white font-semibold text-xs tracking-wide hover:bg-primary-dark transition shadow-card flex items-center space-x-1.5"
            >
              <Plus size={15} className="text-accent" />
              <span>Add Package</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {services.map((pkg) => (
              <div
                key={pkg.id}
                className="bg-surface rounded-2xl p-5 sm:p-6 border border-ink-subtle shadow-card flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        pkg.packageType === "recurring"
                          ? "bg-accent-subtle text-accent-dark border border-accent/30"
                          : "bg-primary-subtle text-primary border border-primary/20"
                      }`}
                    >
                      {pkg.packageType === "recurring" ? "Monthly Retainer" : "One-Off System"}
                    </span>
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => handleEditService(pkg)}
                        title="Edit Package"
                        className="p-1.5 rounded-lg text-ink-secondary hover:text-primary hover:bg-background transition"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        onClick={() => setDeletingService(pkg)}
                        title="Delete Package"
                        className="p-1.5 rounded-lg text-ink-secondary hover:text-status-danger hover:bg-background transition"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-serif font-bold text-primary text-xl mb-1">{pkg.name}</h3>
                  <p className="text-xs text-ink-secondary mb-4 leading-relaxed">{pkg.description}</p>
                </div>

                <div className="pt-4 border-t border-ink-subtle flex items-baseline justify-between">
                  <span className="text-xs text-ink-secondary font-medium">Standard Investment:</span>
                  <div className="text-right">
                    <span className="text-2xl font-serif font-bold text-primary">
                      {formatCurrency(pkg.price, pkg.currency)}
                    </span>
                    {pkg.packageType === "recurring" && (
                      <span className="text-xs text-ink-secondary ml-1">/ month</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODALS & DIALOGS */}
      {/* ========================================================= */}

      {/* LEAD CREATE / EDIT MODAL */}
      <CreateEditModal
        isOpen={isLeadModalOpen}
        onClose={() => setIsLeadModalOpen(false)}
        title={editingLead ? "Edit Sales Opportunity" : "Create New Lead"}
        subtitle="Manage lead qualifications, pipeline progression and follow-up timeline."
      >
        <form onSubmit={handleSaveLead} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <FormField label="Business / Company Name" required>
              <input
                type="text"
                required
                placeholder="e.g. London Longevity Clinic"
                value={leadForm.businessName}
                onChange={(e) => setLeadForm({ ...leadForm, businessName: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </FormField>

            <FormField label="Contact Person Name">
              <input
                type="text"
                placeholder="e.g. Dr. Arthur Pendelton"
                value={leadForm.contactName}
                onChange={(e) => setLeadForm({ ...leadForm, contactName: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <FormField label="Contact Email">
              <input
                type="email"
                placeholder="name@company.com"
                value={leadForm.email}
                onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </FormField>

            <FormField label="Website or Profile">
              <input
                type="text"
                placeholder="https://company.co.uk"
                value={leadForm.website}
                onChange={(e) => setLeadForm({ ...leadForm, website: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <FormField label="Country / Market">
              <select
                value={leadForm.country}
                onChange={(e) => setLeadForm({ ...leadForm, country: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
              >
                <option value="United Kingdom">United Kingdom</option>
                <option value="United States">United States</option>
                <option value="Brazil">Brazil</option>
                <option value="Thailand">Thailand</option>
                <option value="Portugal">Portugal</option>
                <option value="International">International</option>
              </select>
            </FormField>

            <FormField label="Industry">
              <input
                type="text"
                placeholder="e.g. Healthcare / Aesthetics"
                value={leadForm.industry}
                onChange={(e) => setLeadForm({ ...leadForm, industry: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
              />
            </FormField>

            <FormField label="Lead Source">
              <select
                value={leadForm.leadSource}
                onChange={(e) => setLeadForm({ ...leadForm, leadSource: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
              >
                <option value="Direct Referral">Direct Referral</option>
                <option value="Cold Outreach">Cold Outreach</option>
                <option value="LinkedIn">LinkedIn</option>
                <option value="Inbound Website">Inbound Website</option>
                <option value="Networking">Networking</option>
                <option value="Previous Client">Previous Client</option>
              </select>
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <FormField label="Opportunity Value" required>
              <input
                type="number"
                step="0.01"
                required
                value={leadForm.estimatedValue}
                onChange={(e) => setLeadForm({ ...leadForm, estimatedValue: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-mono font-bold text-ink-main focus:outline-none"
              />
            </FormField>

            <FormField label="Currency" required>
              <select
                value={leadForm.currency}
                onChange={(e) => setLeadForm({ ...leadForm, currency: e.target.value as CurrencyCode })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-bold text-ink-main focus:outline-none"
              >
                <option value="USD">USD ($)</option>
                <option value="GBP">GBP (£)</option>
                <option value="THB">THB (฿)</option>
              </select>
            </FormField>

            <FormField label="Pipeline Stage" required>
              <select
                value={leadForm.status}
                onChange={(e) => setLeadForm({ ...leadForm, status: e.target.value as Lead["status"] })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-bold text-ink-main focus:outline-none"
              >
                {PIPELINE_STAGES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <FormField label="Next Follow-Up Date">
              <input
                type="date"
                value={leadForm.nextFollowUpDate}
                onChange={(e) => setLeadForm({ ...leadForm, nextFollowUpDate: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
              />
            </FormField>

            <FormField label="Strategic Notes">
              <input
                type="text"
                placeholder="Key requirements, budget signals, next steps..."
                value={leadForm.notes}
                onChange={(e) => setLeadForm({ ...leadForm, notes: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
              />
            </FormField>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-ink-subtle">
            <button
              type="button"
              onClick={() => setIsLeadModalOpen(false)}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-ink-secondary hover:text-ink-main transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-dark transition shadow-card"
            >
              {editingLead ? "Save Changes" : "Create Lead"}
            </button>
          </div>
        </form>
      </CreateEditModal>

      {/* CLIENT CREATE / EDIT MODAL */}
      <CreateEditModal
        isOpen={isClientModalOpen}
        onClose={() => setIsClientModalOpen(false)}
        title={editingClient ? "Edit Client Contract" : "Add New Client"}
        subtitle="Manage client deliverables, contract terms, retainer value and status."
      >
        <form onSubmit={handleSaveClient} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <FormField label="Primary Contact Name" required>
              <input
                type="text"
                required
                placeholder="e.g. Arthur Pendelton"
                value={clientForm.name}
                onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
              />
            </FormField>

            <FormField label="Company / Entity Name" required>
              <input
                type="text"
                required
                placeholder="e.g. London Longevity Clinic"
                value={clientForm.company}
                onChange={(e) => setClientForm({ ...clientForm, company: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <FormField label="Client Email">
              <input
                type="email"
                placeholder="client@clinic.com"
                value={clientForm.email}
                onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
              />
            </FormField>

            <FormField label="Country / Base">
              <input
                type="text"
                placeholder="United Kingdom"
                value={clientForm.country}
                onChange={(e) => setClientForm({ ...clientForm, country: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <FormField label="Service Package" required>
              <input
                type="text"
                required
                placeholder="Digital Business System"
                value={clientForm.servicesPurchased}
                onChange={(e) => setClientForm({ ...clientForm, servicesPurchased: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
              />
            </FormField>

            <FormField label="Contract Value" required>
              <input
                type="number"
                step="0.01"
                required
                value={clientForm.contractValue}
                onChange={(e) => setClientForm({ ...clientForm, contractValue: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-mono font-bold text-ink-main focus:outline-none"
              />
            </FormField>

            <FormField label="Currency" required>
              <select
                value={clientForm.currency}
                onChange={(e) => setClientForm({ ...clientForm, currency: e.target.value as CurrencyCode })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-bold text-ink-main focus:outline-none"
              >
                <option value="USD">USD ($)</option>
                <option value="GBP">GBP (£)</option>
                <option value="THB">THB (฿)</option>
              </select>
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <FormField label="Contract Start Date" required>
              <input
                type="date"
                required
                value={clientForm.contractStartDate}
                onChange={(e) => setClientForm({ ...clientForm, contractStartDate: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
              />
            </FormField>

            <FormField label="Contract Status" required>
              <select
                value={clientForm.contractStatus}
                onChange={(e) => setClientForm({ ...clientForm, contractStatus: e.target.value as Client["contractStatus"] })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-bold text-ink-main focus:outline-none"
              >
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="paused">Paused</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </FormField>

            <FormField label="Payment Status" required>
              <select
                value={clientForm.paymentStatus}
                onChange={(e) => setClientForm({ ...clientForm, paymentStatus: e.target.value as Client["paymentStatus"] })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-bold text-ink-main focus:outline-none"
              >
                <option value="current">Current</option>
                <option value="pending">Pending</option>
                <option value="overdue">Overdue</option>
              </select>
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <FormField label="Monthly Retainer Package Name">
              <input
                type="text"
                placeholder="Business Care (£200/mo) or Care Retainer (฿8,500/mo)"
                value={clientForm.recurringSupportPackage}
                onChange={(e) => setClientForm({ ...clientForm, recurringSupportPackage: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
              />
            </FormField>

            <FormField label="Retainer Amount">
              <input
                type="number"
                step="0.01"
                placeholder="200"
                value={clientForm.retainerAmount}
                onChange={(e) => setClientForm({ ...clientForm, retainerAmount: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-mono text-ink-main focus:outline-none"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <FormField label="Retainer Currency">
              <select
                value={clientForm.retainerCurrency}
                onChange={(e) => setClientForm({ ...clientForm, retainerCurrency: e.target.value as CurrencyCode })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none font-medium"
              >
                <option value="USD">USD ($ - US Dollar)</option>
                <option value="GBP">GBP (£ - British Pound)</option>
                <option value="THB">THB (฿ - Thai Baht)</option>
              </select>
            </FormField>

            <FormField label="Billing Frequency">
              <select
                value={clientForm.billingFrequency}
                onChange={(e) => setClientForm({ ...clientForm, billingFrequency: e.target.value as Client["billingFrequency"] })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none font-medium"
              >
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly (/3)</option>
                <option value="annual">Annual (/12)</option>
              </select>
            </FormField>
          </div>

          <FormField label="Client Notes">
            <textarea
              rows={2}
              placeholder="Scope details, hosting login, custom requests..."
              value={clientForm.notes}
              onChange={(e) => setClientForm({ ...clientForm, notes: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
            />
          </FormField>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-ink-subtle">
            <button
              type="button"
              onClick={() => setIsClientModalOpen(false)}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-ink-secondary hover:text-ink-main transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-dark transition shadow-card"
            >
              {editingClient ? "Save Changes" : "Add Client"}
            </button>
          </div>
        </form>
      </CreateEditModal>

      {/* SERVICE PACKAGE CREATE / EDIT MODAL */}
      <CreateEditModal
        isOpen={isServiceModalOpen}
        onClose={() => setIsServiceModalOpen(false)}
        title={editingService ? "Edit Service Package" : "Add Service Package"}
        subtitle="Configure standardized pricing, inclusions and retainer packaging."
      >
        <form onSubmit={handleSaveService} className="space-y-4">
          <FormField label="Package Name" required>
            <input
              type="text"
              required
              placeholder="e.g. VIP Concierge Automation"
              value={serviceForm.name}
              onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <FormField label="Type" required>
              <select
                value={serviceForm.packageType}
                onChange={(e) =>
                  setServiceForm({
                    ...serviceForm,
                    packageType: e.target.value as ServicePackage["packageType"],
                  })
                }
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-bold text-ink-main focus:outline-none"
              >
                <option value="one_off">One-Off System</option>
                <option value="recurring">Recurring Retainer</option>
              </select>
            </FormField>

            <FormField label="Target Price" required>
              <input
                type="number"
                step="0.01"
                required
                value={serviceForm.price}
                onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-mono font-bold text-ink-main focus:outline-none"
              />
            </FormField>

            <FormField label="Currency" required>
              <select
                value={serviceForm.currency}
                onChange={(e) =>
                  setServiceForm({ ...serviceForm, currency: e.target.value as CurrencyCode })
                }
                className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs font-bold text-ink-main focus:outline-none"
              >
                <option value="USD">USD ($)</option>
                <option value="GBP">GBP (£)</option>
                <option value="THB">THB (฿)</option>
              </select>
            </FormField>
          </div>

          <FormField label="Scope & Inclusions Description" required>
            <textarea
              rows={3}
              required
              placeholder="Detailed description of what is built, deliverables, tech stack..."
              value={serviceForm.description}
              onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-xs text-ink-main focus:outline-none"
            />
          </FormField>

          <div className="flex items-center space-x-2 pt-1">
            <input
              type="checkbox"
              id="isActiveService"
              checked={serviceForm.isActive}
              onChange={(e) => setServiceForm({ ...serviceForm, isActive: e.target.checked })}
              className="rounded border-ink-subtle text-primary focus:ring-primary"
            />
            <label htmlFor="isActiveService" className="text-xs text-ink-main font-semibold cursor-pointer">
              Active in catalog and sales proposals
            </label>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-ink-subtle">
            <button
              type="button"
              onClick={() => setIsServiceModalOpen(false)}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-ink-secondary hover:text-ink-main transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-dark transition shadow-card"
            >
              {editingService ? "Save Package" : "Create Package"}
            </button>
          </div>
        </form>
      </CreateEditModal>

      {/* VIEW LEAD DETAILS MODAL */}
      {viewingLead && (
        <CreateEditModal
          isOpen={!!viewingLead}
          onClose={() => setViewingLead(null)}
          title={viewingLead.businessName}
          subtitle={`Lead Opportunity Details • ${viewingLead.country}`}
        >
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-3.5 bg-background rounded-xl border border-ink-subtle">
              <div>
                <span className="text-ink-secondary block mb-0.5">Contact Person:</span>
                <span className="font-semibold text-primary">{viewingLead.contactName || "None"}</span>
              </div>
              <div>
                <span className="text-ink-secondary block mb-0.5">Email Address:</span>
                <span className="font-semibold text-primary">{viewingLead.email || "None"}</span>
              </div>
              <div>
                <span className="text-ink-secondary block mb-0.5">Estimated Opportunity:</span>
                <span className="font-bold font-mono text-primary text-sm">
                  {formatCurrency(viewingLead.estimatedOpportunityValue, viewingLead.currency)}
                </span>
              </div>
              <div>
                <span className="text-ink-secondary block mb-0.5">Pipeline Stage:</span>
                <span className="font-semibold uppercase text-accent-dark">
                  {viewingLead.status.replace(/_/g, " ")}
                </span>
              </div>
            </div>

            <div className="p-3.5 bg-background rounded-xl border border-ink-subtle space-y-2">
              <div className="flex justify-between">
                <span className="text-ink-secondary">Industry:</span>
                <span className="font-medium text-ink-main">{viewingLead.industry}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">Lead Source:</span>
                <span className="font-medium text-ink-main">{viewingLead.leadSource}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">Next Follow-Up:</span>
                <span className="font-medium font-mono text-ink-main">{viewingLead.nextFollowUpDate || "—"}</span>
              </div>
            </div>

            {viewingLead.notes && (
              <div className="p-3 bg-surface rounded-xl border border-ink-subtle">
                <span className="text-ink-secondary block mb-1 font-semibold uppercase text-[10px]">
                  Opportunity Notes:
                </span>
                <p className="text-ink-main italic leading-relaxed">"{viewingLead.notes}"</p>
              </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-ink-subtle">
              {viewingLead.status === "won" ? (
                <button
                  type="button"
                  onClick={() => {
                    const l = viewingLead;
                    setViewingLead(null);
                    handleConvertLeadToClient(l);
                  }}
                  className="px-4 py-2 rounded-xl bg-status-success text-white text-xs font-bold hover:bg-emerald-700 transition"
                >
                  Convert to Client
                </button>
              ) : (
                <span />
              )}
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    const l = viewingLead;
                    setViewingLead(null);
                    handleEditLead(l);
                  }}
                  className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-dark transition"
                >
                  Edit Lead
                </button>
              </div>
            </div>
          </div>
        </CreateEditModal>
      )}

      {/* VIEW CLIENT DETAILS MODAL */}
      {viewingClient && (
        <CreateEditModal
          isOpen={!!viewingClient}
          onClose={() => setViewingClient(null)}
          title={viewingClient.name}
          subtitle={`${viewingClient.company} • Client Contract File`}
        >
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-3.5 bg-background rounded-xl border border-ink-subtle">
              <div>
                <span className="text-ink-secondary block mb-0.5">Company:</span>
                <span className="font-semibold text-primary">{viewingClient.company}</span>
              </div>
              <div>
                <span className="text-ink-secondary block mb-0.5">Email:</span>
                <span className="font-semibold text-primary">{viewingClient.email}</span>
              </div>
              <div>
                <span className="text-ink-secondary block mb-0.5">Contract Value:</span>
                <span className="font-bold font-mono text-primary text-sm">
                  {formatCurrency(viewingClient.contractValue, viewingClient.currency)}
                </span>
              </div>
              <div>
                <span className="text-ink-secondary block mb-0.5">Contract Status:</span>
                <span className="font-bold uppercase text-status-success">
                  {viewingClient.contractStatus}
                </span>
              </div>
            </div>

            <div className="p-3.5 bg-background rounded-xl border border-ink-subtle space-y-2">
              <div className="flex justify-between">
                <span className="text-ink-secondary">Service Package:</span>
                <span className="font-medium text-ink-main">{viewingClient.servicesPurchased}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">Start Date:</span>
                <span className="font-mono text-ink-main">{formatDate(viewingClient.contractStartDate)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">Payment Status:</span>
                <span className="font-semibold capitalize text-status-success">{viewingClient.paymentStatus}</span>
              </div>
              {viewingClient.recurringSupportPackage && (
                <div className="flex justify-between">
                  <span className="text-ink-secondary">Recurring Retainer:</span>
                  <span className="font-bold text-accent-dark">{viewingClient.recurringSupportPackage}</span>
                </div>
              )}
            </div>

            {viewingClient.notes && (
              <div className="p-3 bg-surface rounded-xl border border-ink-subtle">
                <span className="text-ink-secondary block mb-1 font-semibold uppercase text-[10px]">
                  Account Notes:
                </span>
                <p className="text-ink-main italic leading-relaxed">"{viewingClient.notes}"</p>
              </div>
            )}

            <div className="flex justify-end pt-3 border-t border-ink-subtle">
              <button
                type="button"
                onClick={() => {
                  const c = viewingClient;
                  setViewingClient(null);
                  handleEditClient(c);
                }}
                className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-dark transition"
              >
                Edit Client
              </button>
            </div>
          </div>
        </CreateEditModal>
      )}

      {/* CONFIRMATION DIALOGS */}
      <ConfirmationDialog
        isOpen={!!deletingLead}
        onClose={() => setDeletingLead(null)}
        onConfirm={handleConfirmDeleteLead}
        title="Delete Lead Record?"
        description={`Are you sure you want to delete ${deletingLead?.businessName}? This permanently removes the opportunity from your sales pipeline.`}
        confirmLabel="Delete Lead"
        variant="danger"
      />

      <ConfirmationDialog
        isOpen={!!deletingClient}
        onClose={() => setDeletingClient(null)}
        onConfirm={handleConfirmDeleteClient}
        title="Delete Client Record?"
        description={`Are you sure you want to delete ${deletingClient?.company}? This will remove the client and their associated contract records.`}
        confirmLabel="Delete Client"
        variant="danger"
      />

      <ConfirmationDialog
        isOpen={!!deletingService}
        onClose={() => setDeletingService(null)}
        onConfirm={handleConfirmDeleteService}
        title="Delete Service Package?"
        description={`Are you sure you want to remove "${deletingService?.name}" from your service catalog?`}
        confirmLabel="Delete Package"
        variant="danger"
      />
    </div>
  );
}
