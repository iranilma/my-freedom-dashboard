"use client";

import React, { useState, useEffect } from "react";
import { DataRepository } from "@/services/dataRepository";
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
} from "lucide-react";

const PIPELINE_STAGES: { id: Lead["status"]; label: string }[] = [
  { id: "new_lead", label: "1. New Lead" },
  { id: "researched", label: "2. Researched" },
  { id: "contacted", label: "3. Contacted" },
  { id: "follow_up", label: "4. Follow-up" },
  { id: "discovery_call", label: "5. Discovery Call" },
  { id: "proposal_sent", label: "6. Proposal Sent" },
  { id: "negotiation", label: "7. Negotiation" },
  { id: "won", label: "8. Won" },
  { id: "lost", label: "9. Lost" },
];

export default function BusinessSalesPage() {
  const [activeTab, setActiveTab] = useState<"pipeline" | "clients" | "services">("pipeline");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [services, setServices] = useState<ServicePackage[]>([]);

  // Modals
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServicePackage | null>(null);

  // Lead Form State
  const [businessName, setBusinessName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("United Kingdom");
  const [industry, setIndustry] = useState("");
  const [leadSource, setLeadSource] = useState("Direct Referral");
  const [estimatedValue, setEstimatedValue] = useState<number | "">(1500);
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [leadStatus, setLeadStatus] = useState<Lead["status"]>("new_lead");
  const [notes, setNotes] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");

  // Client Form State
  const [clientName, setClientName] = useState("");
  const [company, setCompany] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [servicesPurchased, setServicesPurchased] = useState("Digital Business System");
  const [contractValue, setContractValue] = useState<number | "">(1500);
  const [clientCurrency, setClientCurrency] = useState<CurrencyCode>("USD");
  const [recurringPackage, setRecurringPackage] = useState("Business Care ($249/mo)");

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setLeads(DataRepository.getLeads());
    setClients(DataRepository.getClients());
    setServices(DataRepository.getServices());
  };

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim()) return;

    const newLead: Lead = {
      id: `lead-${Date.now()}`,
      businessName: businessName.trim(),
      contactName: contactName.trim(),
      email: email.trim(),
      website: "",
      country,
      industry: industry.trim() || "Professional Services",
      leadSource,
      estimatedOpportunityValue: Number(estimatedValue) || 0,
      currency,
      status: leadStatus,
      notes: notes.trim(),
      nextFollowUpDate: followUpDate || new Date().toISOString().split("T")[0],
    };

    DataRepository.addLead(newLead);
    setIsLeadModalOpen(false);
    resetLeadForm();
    refreshData();
  };

  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) return;

    const newClient: Client = {
      id: `cli-${Date.now()}`,
      name: clientName.trim(),
      company: company.trim(),
      email: clientEmail.trim(),
      servicesPurchased,
      contractValue: Number(contractValue) || 0,
      currency: clientCurrency,
      contractStartDate: new Date().toISOString().split("T")[0],
      contractStatus: "active",
      paymentStatus: "current",
      recurringSupportPackage: recurringPackage,
    };

    DataRepository.addClient(newClient);
    setIsClientModalOpen(false);
    resetClientForm();
    refreshData();
  };

  const handleStageChange = (leadId: string, newStage: Lead["status"]) => {
    DataRepository.updateLeadStatus(leadId, newStage);
    refreshData();
  };

  const handleUpdateServicePrice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    DataRepository.updateService(editingService.id, {
      price: editingService.price,
      currency: editingService.currency,
      description: editingService.description,
    });
    setEditingService(null);
    refreshData();
  };

  const resetLeadForm = () => {
    setBusinessName("");
    setContactName("");
    setEmail("");
    setIndustry("");
    setNotes("");
  };

  const resetClientForm = () => {
    setClientName("");
    setCompany("");
    setClientEmail("");
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-accent uppercase tracking-wider mb-1">
            <Briefcase size={15} />
            <span>Module 03 • Business & Sales CRM</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-primary tracking-tight">
            Digital Solutions CRM
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            Lead pipeline, active retainers, and editable solution packages.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsClientModalOpen(true)}
            className="px-4 py-2.5 rounded-xl border border-ink-subtle bg-surface text-ink-main font-semibold text-xs hover:bg-background transition shadow-card"
          >
            + Add Client
          </button>
          <button
            onClick={() => setIsLeadModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-primary text-white font-semibold text-xs tracking-wide hover:bg-primary-dark transition shadow-card flex items-center space-x-2"
          >
            <Plus size={16} className="text-accent" />
            <span>New Lead</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-ink-subtle pb-2">
        <button
          onClick={() => setActiveTab("pipeline")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 ${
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
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 ${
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
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 ${
            activeTab === "services"
              ? "bg-primary text-white shadow-card"
              : "text-ink-secondary hover:text-ink-main hover:bg-surface"
          }`}
        >
          <DollarSign size={14} />
          <span>Service Packages & Pricing ({services.length})</span>
        </button>
      </div>

      {/* TAB 1: Sales Pipeline Board / Table */}
      {activeTab === "pipeline" && (
        <div className="bg-surface rounded-2xl border border-ink-subtle shadow-card overflow-hidden">
          <div className="p-5 border-b border-ink-subtle flex items-center justify-between">
            <h2 className="font-serif font-bold text-primary text-base">
              Active Opportunities & Leads
            </h2>
            <span className="text-xs text-ink-secondary">
              9 Pipeline Stages • Stage progression enabled
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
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
                {leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-background/50 transition">
                    <td className="py-3.5 px-4 font-semibold text-primary">
                      {lead.businessName}
                    </td>
                    <td className="py-3.5 px-4 text-ink-secondary">
                      {lead.contactName || "—"}
                      {lead.email && <div className="text-[10px] text-ink-muted">{lead.email}</div>}
                    </td>
                    <td className="py-3.5 px-4">
                      <span>{lead.country}</span>
                      <div className="text-[10px] text-ink-secondary">{lead.leadSource}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-primary">
                      {formatCurrency(lead.estimatedOpportunityValue, lead.currency)}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={lead.status}
                        onChange={(e) => handleStageChange(lead.id, e.target.value as any)}
                        className={`text-xs p-1.5 rounded-lg border font-medium ${
                          lead.status === "won"
                            ? "bg-status-success/10 text-status-success border-status-success/30 font-bold"
                            : lead.status === "proposal_sent"
                            ? "bg-accent-subtle text-accent-dark border-accent/30 font-bold"
                            : "bg-surface border-ink-subtle text-ink-main"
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
                      {lead.notes && (
                        <span className="text-[11px] text-ink-secondary italic" title={lead.notes}>
                          "{lead.notes.slice(0, 25)}..."
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Clients */}
      {activeTab === "clients" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {clients.map((client) => (
            <div
              key={client.id}
              className="bg-surface rounded-2xl p-6 border border-ink-subtle shadow-card flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-accent-dark uppercase tracking-wider">
                    {client.company}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-status-success/10 text-status-success border border-status-success/20 uppercase">
                    {client.contractStatus}
                  </span>
                </div>
                <h3 className="font-serif font-bold text-primary text-xl mb-1">{client.name}</h3>
                <p className="text-xs text-ink-secondary mb-4">{client.email}</p>

                <div className="p-3.5 rounded-xl bg-background border border-ink-subtle/80 text-xs space-y-1.5 mb-4">
                  <div className="flex justify-between">
                    <span className="text-ink-secondary">Service Package:</span>
                    <span className="font-semibold text-primary">{client.servicesPurchased}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-secondary">Contract Value:</span>
                    <span className="font-bold font-mono text-primary">
                      {formatCurrency(client.contractValue, client.currency)}
                    </span>
                  </div>
                  {client.recurringSupportPackage && (
                    <div className="flex justify-between">
                      <span className="text-ink-secondary">Retainer:</span>
                      <span className="font-semibold text-accent-dark">{client.recurringSupportPackage}</span>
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

      {/* TAB 3: Services & Pricing */}
      {activeTab === "services" && (
        <div>
          <div className="p-4 rounded-xl bg-accent-subtle/60 border border-accent/25 text-xs text-ink-secondary mb-6">
            Prices and currencies are fully dynamic and editable. Never hardcoded in revenue calculations.
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {services.map((srv) => (
              <div
                key={srv.id}
                className="bg-surface rounded-2xl p-6 border border-ink-subtle shadow-card flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-ink-secondary mb-2">
                    <span className="uppercase tracking-wider font-semibold">
                      {srv.packageType === "one_off" ? "Foundation Solution" : "Recurring Care"}
                    </span>
                    <button
                      onClick={() => setEditingService(srv)}
                      className="p-1 rounded hover:bg-background text-accent hover:text-accent-dark"
                    >
                      <Edit2 size={14} />
                    </button>
                  </div>
                  <h3 className="font-serif font-bold text-primary text-lg mb-2">{srv.name}</h3>
                  <div className="text-2xl font-serif font-bold text-primary font-mono mb-3">
                    {formatCurrency(srv.price, srv.currency)}
                    {srv.packageType === "recurring" && <span className="text-xs text-ink-secondary font-sans font-normal"> /mo</span>}
                  </div>
                  <p className="text-xs text-ink-secondary leading-relaxed">{srv.description}</p>
                </div>

                <div className="mt-5 pt-3 border-t border-ink-subtle flex items-center justify-between text-[11px] text-ink-secondary">
                  <span>Status: Active</span>
                  <span className="font-mono text-primary font-semibold">{srv.currency} base</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Edit Service Modal */}
      {editingService && (
        <div className="fixed inset-0 bg-ink-main/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface rounded-2xl border border-ink-subtle max-w-md w-full p-6 shadow-elevated">
            <h3 className="font-serif font-bold text-primary text-lg mb-1">
              Edit Package: {editingService.name}
            </h3>
            <p className="text-xs text-ink-secondary mb-4">Adjust pricing, currency and scope description.</p>

            <form onSubmit={handleUpdateServicePrice} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Price
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editingService.price}
                    onChange={(e) =>
                      setEditingService({ ...editingService, price: Number(e.target.value) })
                    }
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Currency
                  </label>
                  <select
                    value={editingService.currency}
                    onChange={(e) =>
                      setEditingService({ ...editingService, currency: e.target.value as CurrencyCode })
                    }
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main font-bold"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="THB">THB (฿)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editingService.description}
                  onChange={(e) =>
                    setEditingService({ ...editingService, description: e.target.value })
                  }
                  className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-ink-subtle">
                <button
                  type="button"
                  onClick={() => setEditingService(null)}
                  className="px-4 py-2 rounded-xl text-ink-secondary font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark transition shadow-card"
                >
                  Save Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Lead Modal */}
      {isLeadModalOpen && (
        <div className="fixed inset-0 bg-ink-main/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface rounded-2xl border border-ink-subtle max-w-lg w-full p-6 shadow-elevated">
            <h3 className="font-serif font-bold text-primary text-lg mb-1">Create Sales Lead</h3>
            <p className="text-xs text-ink-secondary mb-4">Add opportunity to sales pipeline.</p>

            <form onSubmit={handleCreateLead} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Business Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Acme Studio"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Contact Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Jane Doe"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="jane@acme.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Estimated Opportunity
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={estimatedValue}
                    onChange={(e) => setEstimatedValue(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main font-bold"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="THB">THB (฿)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Stage
                  </label>
                  <select
                    value={leadStatus}
                    onChange={(e) => setLeadStatus(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                  >
                    {PIPELINE_STAGES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Next Follow-up
                  </label>
                  <input
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                  Notes
                </label>
                <textarea
                  rows={2}
                  placeholder="Client objectives, pain points, timeline..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-ink-subtle">
                <button
                  type="button"
                  onClick={() => setIsLeadModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-ink-secondary font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark transition shadow-card"
                >
                  Save Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Client Modal */}
      {isClientModalOpen && (
        <div className="fixed inset-0 bg-ink-main/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface rounded-2xl border border-ink-subtle max-w-lg w-full p-6 shadow-elevated">
            <h3 className="font-serif font-bold text-primary text-lg mb-1">Add Active Client</h3>
            <p className="text-xs text-ink-secondary mb-4">Record new client contract and retainer.</p>

            <form onSubmit={handleCreateClient} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Client Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sarah Jenkins"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Company Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. London Longevity Clinic"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Contract Value
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={contractValue}
                    onChange={(e) => setContractValue(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                    Currency
                  </label>
                  <select
                    value={clientCurrency}
                    onChange={(e) => setClientCurrency(e.target.value as CurrencyCode)}
                    className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main font-bold"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="THB">THB (฿)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                  Service Package Purchased
                </label>
                <input
                  type="text"
                  value={servicesPurchased}
                  onChange={(e) => setServicesPurchased(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-main uppercase tracking-wider mb-1">
                  Recurring Support Package
                </label>
                <input
                  type="text"
                  value={recurringPackage}
                  onChange={(e) => setRecurringPackage(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-ink-subtle bg-background text-ink-main"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-ink-subtle">
                <button
                  type="button"
                  onClick={() => setIsClientModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-ink-secondary font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark transition shadow-card"
                >
                  Add Client
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
