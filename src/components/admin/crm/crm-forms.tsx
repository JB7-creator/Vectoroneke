"use client";

import * as React from "react";
import { Loader2, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  saveCompanyAction,
  saveContactAction,
  saveOpportunityAction,
  saveTaskAction,
} from "@/features/crm/actions";
import {
  OPPORTUNITY_STAGES,
  PREFERRED_CHANNELS,
  PRIORITY_OPTIONS,
  TASK_STATUSES,
} from "@/features/crm/schemas";
import { SUPPORTED_CURRENCIES, minorToMajorString } from "@/lib/money";
import type {
  CompanyRow,
  ContactRow,
  LeadPriority,
  OpportunityRow,
  OpportunityStage,
  PreferredChannel,
  TaskStatus,
} from "@/types/database";

export function CompanyForm({
  initial,
  contacts = [],
}: {
  initial?: CompanyRow;
  contacts?: Array<{ id: string; full_name: string }>;
}) {
  const router = useRouter();
  const [name, setName] = React.useState(initial?.name ?? "");
  const [industry, setIndustry] = React.useState(initial?.industry ?? "");
  const [website, setWebsite] = React.useState(initial?.website ?? "");
  const [location, setLocation] = React.useState(initial?.location ?? "");
  const [businessSize, setBusinessSize] = React.useState(initial?.business_size ?? "");
  const [primaryContactId, setPrimaryContactId] = React.useState(initial?.primary_contact_id ?? "");
  const [description, setDescription] = React.useState(initial?.description ?? "");
  const [notes, setNotes] = React.useState(initial?.notes ?? "");
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    const res = await saveCompanyAction({
      id: initial?.id,
      name,
      industry,
      website,
      location,
      businessSize,
      primaryContactId,
      description,
      notes,
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: "err", text: res.error ?? "Could not save company." });
      return;
    }
    if (!initial && res.id) {
      router.push(`/admin/crm/companies/${res.id}`);
    } else {
      setFeedback({ type: "ok", text: "Company saved." });
      router.refresh();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-[10px] border border-border bg-surface p-5">
      {feedback ? (
        <p
          role="status"
          className={
            feedback.type === "ok"
              ? "rounded-[6px] border border-pine-ink/25 bg-status-success-bg px-3 py-2 text-xs text-status-success-fg"
              : "rounded-[6px] border border-[#dfb6b6] bg-status-danger-bg px-3 py-2 text-xs text-status-danger-fg"
          }
        >
          {feedback.text}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="co-name" className="text-xs">Business name *</Label>
          <Input id="co-name" required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 h-10" />
        </div>
        <div>
          <Label htmlFor="co-industry" className="text-xs">Industry</Label>
          <Input id="co-industry" value={industry} onChange={(e) => setIndustry(e.target.value)} className="mt-1 h-10" />
        </div>
        <div>
          <Label htmlFor="co-website" className="text-xs">Website</Label>
          <Input id="co-website" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://" className="mt-1 h-10" />
        </div>
        <div>
          <Label htmlFor="co-location" className="text-xs">Location</Label>
          <Input id="co-location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g., Nairobi, Kenya" className="mt-1 h-10" />
        </div>
        <div>
          <Label htmlFor="co-size" className="text-xs">Business size</Label>
          <Input id="co-size" value={businessSize} onChange={(e) => setBusinessSize(e.target.value)} placeholder="e.g., 10–50 staff" className="mt-1 h-10" />
        </div>
        {contacts.length > 0 ? (
          <div>
            <Label htmlFor="co-primary" className="text-xs">Primary contact</Label>
            <Select id="co-primary" value={primaryContactId} onChange={(e) => setPrimaryContactId(e.target.value)} className="mt-1 h-10">
              <option value="">None selected</option>
              {contacts.map((c) => (
                <option key={c.id} value={c.id}>{c.full_name}</option>
              ))}
            </Select>
          </div>
        ) : null}
      </div>

      <div>
        <Label htmlFor="co-desc" className="text-xs">Description</Label>
        <Textarea id="co-desc" value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 min-h-[76px]" />
      </div>
      <div>
        <Label htmlFor="co-notes" className="text-xs">Internal notes</Label>
        <Textarea id="co-notes" value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1 min-h-[76px]" />
      </div>

      <Button type="submit" size="sm" disabled={busy}>
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : initial ? "Save changes" : (
          <>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add company
          </>
        )}
      </Button>
    </form>
  );
}

export function ContactForm({
  initial,
  companies,
}: {
  initial?: ContactRow;
  companies: Array<{ id: string; name: string }>;
}) {
  const router = useRouter();
  const [fullName, setFullName] = React.useState(initial?.full_name ?? "");
  const [position, setPosition] = React.useState(initial?.position ?? "");
  const [companyId, setCompanyId] = React.useState(initial?.company_id ?? "");
  const [email, setEmail] = React.useState(initial?.email ?? "");
  const [phone, setPhone] = React.useState(initial?.phone ?? "");
  const [preferredChannel, setPreferredChannel] = React.useState<PreferredChannel>(
    initial?.preferred_channel ?? "email",
  );
  const [consentToContact, setConsentToContact] = React.useState(initial?.consent_to_contact ?? true);
  const [marketingConsent, setMarketingConsent] = React.useState(initial?.marketing_consent ?? false);
  const [notes, setNotes] = React.useState(initial?.notes ?? "");
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    const res = await saveContactAction({
      id: initial?.id,
      fullName,
      position,
      companyId,
      email,
      phone,
      preferredChannel,
      consentToContact,
      marketingConsent,
      notes,
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: "err", text: res.error ?? "Could not save contact." });
      return;
    }
    if (!initial && res.id) {
      router.push(`/admin/crm/contacts/${res.id}`);
    } else {
      setFeedback({ type: "ok", text: "Contact saved." });
      router.refresh();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-[10px] border border-border bg-surface p-5">
      {feedback ? (
        <p
          role="status"
          className={
            feedback.type === "ok"
              ? "rounded-[6px] border border-pine-ink/25 bg-status-success-bg px-3 py-2 text-xs text-status-success-fg"
              : "rounded-[6px] border border-[#dfb6b6] bg-status-danger-bg px-3 py-2 text-xs text-status-danger-fg"
          }
        >
          {feedback.text}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="ct-name" className="text-xs">Full name *</Label>
          <Input id="ct-name" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-1 h-10" />
        </div>
        <div>
          <Label htmlFor="ct-pos" className="text-xs">Position / role</Label>
          <Input id="ct-pos" value={position} onChange={(e) => setPosition(e.target.value)} className="mt-1 h-10" />
        </div>
        <div>
          <Label htmlFor="ct-company" className="text-xs">Company</Label>
          <Select id="ct-company" value={companyId} onChange={(e) => setCompanyId(e.target.value)} className="mt-1 h-10">
            <option value="">Independent / unassigned</option>
            {companies.map((co) => (
              <option key={co.id} value={co.id}>{co.name}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="ct-channel" className="text-xs">Preferred channel</Label>
          <Select
            id="ct-channel"
            value={preferredChannel}
            onChange={(e) => setPreferredChannel(e.target.value as PreferredChannel)}
            className="mt-1 h-10"
          >
            {PREFERRED_CHANNELS.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="ct-email" className="text-xs">Email</Label>
          <Input id="ct-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 h-10" />
        </div>
        <div>
          <Label htmlFor="ct-phone" className="text-xs">Phone</Label>
          <Input id="ct-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 h-10" />
        </div>
      </div>

      <div className="flex flex-wrap gap-6 text-xs">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={consentToContact} onChange={(e) => setConsentToContact(e.target.checked)} className="h-4 w-4 accent-burgundy" />
          Consent to contact
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={marketingConsent} onChange={(e) => setMarketingConsent(e.target.checked)} className="h-4 w-4 accent-burgundy" />
          Marketing updates opt-in
        </label>
      </div>

      <div>
        <Label htmlFor="ct-notes" className="text-xs">Internal notes</Label>
        <Textarea id="ct-notes" value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1 min-h-[76px]" />
      </div>

      <Button type="submit" size="sm" disabled={busy}>
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : initial ? "Save changes" : "Add contact"}
      </Button>
    </form>
  );
}

export function OpportunityForm({
  initial,
  companies,
  contacts,
}: {
  initial?: OpportunityRow;
  companies: Array<{ id: string; name: string }>;
  contacts: Array<{ id: string; full_name: string }>;
}) {
  const router = useRouter();
  const [title, setTitle] = React.useState(initial?.title ?? "");
  const [companyId, setCompanyId] = React.useState(initial?.company_id ?? "");
  const [primaryContactId, setPrimaryContactId] = React.useState(initial?.primary_contact_id ?? "");
  const [stage, setStage] = React.useState<OpportunityStage>(initial?.stage ?? "new");
  const [estimatedValueMajor, setEstimatedValueMajor] = React.useState(
    initial?.estimated_value_minor != null ? minorToMajorString(initial.estimated_value_minor) : "",
  );
  const [currency, setCurrency] = React.useState(initial?.currency ?? "KES");
  const [expectedCloseDate, setExpectedCloseDate] = React.useState(initial?.expected_close_date ?? "");
  const [probability, setProbability] = React.useState(initial?.probability != null ? String(initial.probability) : "");
  const [source, setSource] = React.useState(initial?.source ?? "");
  const [nextAction, setNextAction] = React.useState(initial?.next_action ?? "");
  const [outcomeNotes, setOutcomeNotes] = React.useState(initial?.outcome_notes ?? "");
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    const res = await saveOpportunityAction({
      id: initial?.id,
      title,
      companyId,
      primaryContactId,
      stage,
      estimatedValueMajor,
      currency,
      expectedCloseDate,
      probability,
      source,
      nextAction,
      outcomeNotes,
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: "err", text: res.error ?? "Could not save opportunity." });
      return;
    }
    if (!initial && res.id) {
      router.push(`/admin/crm/opportunities/${res.id}`);
    } else {
      setFeedback({ type: "ok", text: "Opportunity saved." });
      router.refresh();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-[10px] border border-border bg-surface p-5">
      {feedback ? (
        <p
          role="status"
          className={
            feedback.type === "ok"
              ? "rounded-[6px] border border-pine-ink/25 bg-status-success-bg px-3 py-2 text-xs text-status-success-fg"
              : "rounded-[6px] border border-[#dfb6b6] bg-status-danger-bg px-3 py-2 text-xs text-status-danger-fg"
          }
        >
          {feedback.text}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label htmlFor="op-title" className="text-xs">Opportunity title *</Label>
          <Input id="op-title" required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 h-10" />
        </div>
        <div>
          <Label htmlFor="op-company" className="text-xs">Company</Label>
          <Select id="op-company" value={companyId} onChange={(e) => setCompanyId(e.target.value)} className="mt-1 h-10">
            <option value="">None selected</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="op-contact" className="text-xs">Primary contact</Label>
          <Select id="op-contact" value={primaryContactId} onChange={(e) => setPrimaryContactId(e.target.value)} className="mt-1 h-10">
            <option value="">None selected</option>
            {contacts.map((c) => (
              <option key={c.id} value={c.id}>{c.full_name}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="op-stage" className="text-xs">Stage</Label>
          <Select id="op-stage" value={stage} onChange={(e) => setStage(e.target.value as OpportunityStage)} className="mt-1 h-10">
            {OPPORTUNITY_STAGES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </Select>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="col-span-2">
            <Label htmlFor="op-value" className="text-xs">Est. value</Label>
            <Input id="op-value" type="number" min="0" step="0.01" value={estimatedValueMajor} onChange={(e) => setEstimatedValueMajor(e.target.value)} className="mt-1 h-10" />
          </div>
          <div>
            <Label htmlFor="op-curr" className="text-xs">Curr.</Label>
            <Select id="op-curr" value={currency} onChange={(e) => setCurrency(e.target.value)} className="mt-1 h-10">
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
          </div>
        </div>
        <div>
          <Label htmlFor="op-close" className="text-xs">Expected close date</Label>
          <Input id="op-close" type="date" value={expectedCloseDate} onChange={(e) => setExpectedCloseDate(e.target.value)} className="mt-1 h-10" />
        </div>
        <div>
          <Label htmlFor="op-prob" className="text-xs">Probability % (optional)</Label>
          <Input id="op-prob" type="number" min="0" max="100" value={probability} onChange={(e) => setProbability(e.target.value)} className="mt-1 h-10" />
        </div>
        <div>
          <Label htmlFor="op-source" className="text-xs">Source</Label>
          <Input id="op-source" value={source} onChange={(e) => setSource(e.target.value)} placeholder="e.g., assessment, referral" className="mt-1 h-10" />
        </div>
        <div>
          <Label htmlFor="op-next" className="text-xs">Next action</Label>
          <Input id="op-next" value={nextAction} onChange={(e) => setNextAction(e.target.value)} className="mt-1 h-10" />
        </div>
      </div>

      <div>
        <Label htmlFor="op-outcome" className="text-xs">Outcome / qualification notes</Label>
        <Textarea id="op-outcome" value={outcomeNotes} onChange={(e) => setOutcomeNotes(e.target.value)} className="mt-1 min-h-[76px]" />
      </div>

      <Button type="submit" size="sm" disabled={busy}>
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : initial ? "Save opportunity" : "Create opportunity"}
      </Button>
    </form>
  );
}

export function QuickTaskForm({
  companies,
  opportunities,
}: {
  companies: Array<{ id: string; name: string }>;
  opportunities: Array<{ id: string; title: string }>;
}) {
  const router = useRouter();
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [dueDate, setDueDate] = React.useState("");
  const [priority, setPriority] = React.useState<LeadPriority>("medium");
  const [status, setStatus] = React.useState<TaskStatus>("pending");
  const [companyId, setCompanyId] = React.useState("");
  const [opportunityId, setOpportunityId] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    const res = await saveTaskAction({
      title,
      description,
      dueDate,
      priority,
      status,
      companyId,
      opportunityId,
    });
    setBusy(false);
    if (res.ok) {
      setTitle("");
      setDescription("");
      setDueDate("");
      setFeedback("Task added.");
      router.refresh();
    } else {
      setFeedback(res.error ?? "Failed to create task.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-[10px] border border-border bg-surface p-5">
      <h2 className="font-serif text-xl text-burgundy">Create follow-up task</h2>
      {feedback ? <p className="text-xs font-medium text-pine-ink">{feedback}</p> : null}
      <div>
        <Label htmlFor="tk-title" className="text-xs">Task *</Label>
        <Input id="tk-title" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Send revised quote PDF" className="mt-1 h-10" />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <Label htmlFor="tk-due" className="text-xs">Due date</Label>
          <Input id="tk-due" type="datetime-local" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="mt-1 h-10" />
        </div>
        <div>
          <Label htmlFor="tk-prio" className="text-xs">Priority</Label>
          <Select id="tk-prio" value={priority} onChange={(e) => setPriority(e.target.value as LeadPriority)} className="mt-1 h-10">
            {PRIORITY_OPTIONS.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="tk-status" className="text-xs">Status</Label>
          <Select id="tk-status" value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)} className="mt-1 h-10">
            {TASK_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </Select>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="tk-co" className="text-xs">Related company</Label>
          <Select id="tk-co" value={companyId} onChange={(e) => setCompanyId(e.target.value)} className="mt-1 h-10">
            <option value="">None</option>
            {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        </div>
        <div>
          <Label htmlFor="tk-op" className="text-xs">Related opportunity</Label>
          <Select id="tk-op" value={opportunityId} onChange={(e) => setOpportunityId(e.target.value)} className="mt-1 h-10">
            <option value="">None</option>
            {opportunities.map((o) => <option key={o.id} value={o.id}>{o.title}</option>)}
          </Select>
        </div>
      </div>
      <div>
        <Label htmlFor="tk-desc" className="text-xs">Notes</Label>
        <Textarea id="tk-desc" value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 min-h-[64px]" />
      </div>
      <Button type="submit" size="sm" disabled={busy}>
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Add task"}
      </Button>
    </form>
  );
}
