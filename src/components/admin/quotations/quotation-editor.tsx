"use client";

import * as React from "react";
import Link from "next/link";
import { Download, Eye, Loader2, Plus, Send, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/admin/admin-primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { saveQuotationAction, updateQuotationStatusAction } from "@/features/quotations/admin-actions";
import {
  SUPPORTED_CURRENCIES,
  calculateQuotationTotals,
  formatMoneyMinor,
  majorToMinor,
  minorToMajorString,
} from "@/lib/money";
import type { DiscountType, QuotationItemRow, QuotationRow, QuotationStatus } from "@/types/database";

const QUOTE_STATUSES: QuotationStatus[] = [
  "draft",
  "approved_internally",
  "sent",
  "accepted",
  "rejected",
  "expired",
  "withdrawn",
];

interface DraftLine {
  title: string;
  description: string;
  quantity: string;
  unitLabel: string;
  unitPriceMajor: string;
}

export function QuotationEditor({
  initial,
  initialItems = [],
  companies,
  contacts,
  opportunities,
  defaults,
}: {
  initial?: QuotationRow;
  initialItems?: QuotationItemRow[];
  companies: Array<{ id: string; name: string }>;
  contacts: Array<{ id: string; full_name: string }>;
  opportunities: Array<{ id: string; title: string }>;
  defaults?: { companyId?: string; contactId?: string; opportunityId?: string };
}) {
  const router = useRouter();
  const [title, setTitle] = React.useState(initial?.title ?? "");
  const [companyId, setCompanyId] = React.useState(initial?.company_id ?? defaults?.companyId ?? "");
  const [contactId, setContactId] = React.useState(initial?.contact_id ?? defaults?.contactId ?? "");
  const [opportunityId, setOpportunityId] = React.useState(
    initial?.opportunity_id ?? defaults?.opportunityId ?? "",
  );
  const [currency, setCurrency] = React.useState(initial?.currency ?? "KES");
  const [validUntil, setValidUntil] = React.useState(initial?.valid_until ?? "");
  const [executiveSummary, setExecutiveSummary] = React.useState(initial?.executive_summary ?? "");
  const [scopeOfWork, setScopeOfWork] = React.useState(initial?.scope_of_work ?? "");
  const [deliverablesText, setDeliverablesText] = React.useState(
    (initial?.deliverables ?? []).join("\n"),
  );
  const [milestonesText, setMilestonesText] = React.useState(
    (initial?.milestones ?? []).map((m) => m.title).join("\n"),
  );
  const [paymentTerms, setPaymentTerms] = React.useState(
    initial?.payment_terms ?? "50% deposit upon approval, 50% on delivery and sign-off.",
  );
  const [assumptionsAndExclusions, setAssumptionsAndExclusions] = React.useState(
    initial?.assumptions_and_exclusions ?? "",
  );
  const [discountType, setDiscountType] = React.useState<DiscountType>(
    initial?.discount_type ?? "none",
  );
  const [discountValue, setDiscountValue] = React.useState(String(initial?.discount_value ?? 0));
  const [taxPercent, setTaxPercent] = React.useState(
    initial ? String(initial.tax_rate_bps / 100) : "16",
  );
  const [createRevision, setCreateRevision] = React.useState(false);
  const [changeSummary, setChangeSummary] = React.useState("");
  const [status, setStatus] = React.useState<QuotationStatus>(initial?.status ?? "draft");
  const [confirmSendOpen, setConfirmSendOpen] = React.useState(false);
  const [items, setItems] = React.useState<DraftLine[]>(() =>
    initialItems.length > 0
      ? initialItems.map((i) => ({
          title: i.title,
          description: i.description ?? "",
          quantity: String(i.quantity),
          unitLabel: i.unit_label,
          unitPriceMajor: minorToMajorString(i.unit_price_minor),
        }))
      : [{ title: "", description: "", quantity: "1", unitLabel: "item", unitPriceMajor: "0" }],
  );
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);

  const previewTotals = React.useMemo(
    () =>
      calculateQuotationTotals({
        items: items.map((i) => ({
          quantity: Number(i.quantity) || 1,
          unitPriceMinor: majorToMinor(i.unitPriceMajor),
        })),
        discountType,
        discountValue: Number(discountValue) || 0,
        taxRateBps: Math.round((Number(taxPercent) || 0) * 100),
      }),
    [items, discountType, discountValue, taxPercent],
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    const res = await saveQuotationAction({
      id: initial?.id,
      companyId,
      contactId,
      opportunityId,
      title,
      executiveSummary,
      scopeOfWork,
      deliverablesText,
      assumptionsAndExclusions,
      paymentTerms,
      milestonesText,
      currency,
      discountType,
      discountValue: Number(discountValue) || 0,
      taxPercent: Number(taxPercent) || 0,
      validUntil,
      items,
      createRevision,
      changeSummary,
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: "err", text: res.error ?? "Failed to save quotation." });
      return;
    }
    setCreateRevision(false);
    setChangeSummary("");
    if (!initial && res.id) {
      router.push(`/admin/quotations/${res.id}`);
    } else {
      setFeedback({
        type: "ok",
        text: `Saved ${res.quoteNumber} (v${res.version}) with deterministic minor-unit totals.`,
      });
      router.refresh();
    }
  };

  const applyStatus = async (next: QuotationStatus, confirmSent = false) => {
    if (!initial) return;
    setBusy(true);
    const res = await updateQuotationStatusAction(initial.id, next, confirmSent);
    setBusy(false);
    setConfirmSendOpen(false);
    if (res.ok) {
      setStatus(next);
      setFeedback({ type: "ok", text: `Quotation status updated to ${next.replace("_", " ")}.` });
      router.refresh();
    } else {
      setFeedback({ type: "err", text: res.error ?? "Status update failed." });
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {feedback ? (
        <p
          role="status"
          className={
            feedback.type === "ok"
              ? "rounded-[8px] border border-pine-ink/25 bg-status-success-bg px-4 py-2.5 text-xs font-medium text-status-success-fg"
              : "rounded-[8px] border border-[#dfb6b6] bg-status-danger-bg px-4 py-2.5 text-xs font-medium text-status-danger-fg"
          }
        >
          {feedback.text}
        </p>
      ) : null}

      {initial ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-border bg-surface px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="font-mono font-semibold text-burgundy">
              {initial.quote_number} · v{initial.version}
            </span>
            <Select
              aria-label="Quotation status"
              value={status}
              onChange={(e) => {
                const next = e.target.value as QuotationStatus;
                if (next === "sent") {
                  setConfirmSendOpen(true);
                } else {
                  applyStatus(next);
                }
              }}
              className="h-9 w-44 text-xs"
            >
              {QUOTE_STATUSES.map((s) => (
                <option key={s} value={s}>{s.replace("_", " ")}</option>
              ))}
            </Select>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/admin/quotations/${initial.id}/preview`}
              className="inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-border-strong px-3 text-xs font-medium text-burgundy hover:bg-cream-deep/40"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              Print preview
            </Link>
            <a
              href={`/api/admin/quotations/${initial.id}/pdf`}
              className="inline-flex h-9 items-center gap-1.5 rounded-[6px] bg-burgundy px-3 text-xs font-medium text-cream hover:bg-burgundy-deep"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download PDF
            </a>
            {status !== "sent" ? (
              <Button type="button" variant="outline" size="sm" onClick={() => setConfirmSendOpen(true)}>
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                Mark sent
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <section className="space-y-4 rounded-[10px] border border-border bg-surface p-5">
            <h2 className="font-serif text-xl text-burgundy">Commercial context</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="q-title" className="text-xs">Quotation title *</Label>
                <Input id="q-title" required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 h-10" />
              </div>
              <div>
                <Label htmlFor="q-co" className="text-xs">Company</Label>
                <Select id="q-co" value={companyId} onChange={(e) => setCompanyId(e.target.value)} className="mt-1 h-10">
                  <option value="">None selected</option>
                  {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </Select>
              </div>
              <div>
                <Label htmlFor="q-ct" className="text-xs">Contact</Label>
                <Select id="q-ct" value={contactId} onChange={(e) => setContactId(e.target.value)} className="mt-1 h-10">
                  <option value="">None selected</option>
                  {contacts.map((c) => <option key={c.id} value={c.id}>{c.full_name}</option>)}
                </Select>
              </div>
              <div>
                <Label htmlFor="q-op" className="text-xs">Opportunity</Label>
                <Select id="q-op" value={opportunityId} onChange={(e) => setOpportunityId(e.target.value)} className="mt-1 h-10">
                  <option value="">None selected</option>
                  {opportunities.map((o) => <option key={o.id} value={o.id}>{o.title}</option>)}
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="q-curr" className="text-xs">Currency</Label>
                  <Select id="q-curr" value={currency} onChange={(e) => setCurrency(e.target.value)} className="mt-1 h-10">
                    {SUPPORTED_CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="q-valid" className="text-xs">Valid until</Label>
                  <Input id="q-valid" type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} className="mt-1 h-10" />
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-4 rounded-[10px] border border-border bg-surface p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl text-burgundy">Line items</h2>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setItems((prev) => [
                    ...prev,
                    { title: "", description: "", quantity: "1", unitLabel: "item", unitPriceMajor: "0" },
                  ])
                }
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add line
              </Button>
            </div>
            <div className="space-y-3">
              {items.map((item, idx) => (
                <div key={idx} className="space-y-2.5 rounded-[8px] border border-border bg-cream/50 p-3.5">
                  <div className="grid gap-2.5 sm:grid-cols-12">
                    <div className="sm:col-span-5">
                      <Label className="text-[11px]">Item title *</Label>
                      <Input
                        required
                        value={item.title}
                        onChange={(e) =>
                          setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, title: e.target.value } : it)))
                        }
                        className="mt-1 h-9 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Label className="text-[11px]">Qty</Label>
                      <Input
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={item.quantity}
                        onChange={(e) =>
                          setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, quantity: e.target.value } : it)))
                        }
                        className="mt-1 h-9 text-xs tabular-nums"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Label className="text-[11px]">Unit</Label>
                      <Input
                        value={item.unitLabel}
                        onChange={(e) =>
                          setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, unitLabel: e.target.value } : it)))
                        }
                        className="mt-1 h-9 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Label className="text-[11px]">Unit price</Label>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        value={item.unitPriceMajor}
                        onChange={(e) =>
                          setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, unitPriceMajor: e.target.value } : it)))
                        }
                        className="mt-1 h-9 text-xs tabular-nums"
                      />
                    </div>
                    <div className="flex items-end justify-end sm:col-span-1">
                      {items.length > 1 ? (
                        <button
                          type="button"
                          aria-label="Remove item"
                          onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                          className="inline-flex h-9 w-9 items-center justify-center rounded text-muted-foreground hover:text-status-danger-fg"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Input
                      placeholder="Short scope detail (optional)"
                      value={item.description}
                      onChange={(e) =>
                        setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, description: e.target.value } : it)))
                      }
                      className="h-8 flex-1 text-xs"
                    />
                    <span className="shrink-0 text-xs font-semibold tabular-nums text-burgundy">
                      {formatMoneyMinor(previewTotals.lineTotalsMinor[idx] ?? 0, currency)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-4 rounded-[10px] border border-border bg-surface p-5">
            <h2 className="font-serif text-xl text-burgundy">Proposal narrative &amp; terms</h2>
            <div>
              <Label htmlFor="q-exec" className="text-xs">Executive summary</Label>
              <Textarea id="q-exec" value={executiveSummary} onChange={(e) => setExecutiveSummary(e.target.value)} className="mt-1 min-h-[76px]" />
            </div>
            <div>
              <Label htmlFor="q-scope" className="text-xs">Scope of work</Label>
              <Textarea id="q-scope" value={scopeOfWork} onChange={(e) => setScopeOfWork(e.target.value)} className="mt-1 min-h-[96px]" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="q-deliv" className="text-xs">Deliverables (one per line)</Label>
                <Textarea id="q-deliv" value={deliverablesText} onChange={(e) => setDeliverablesText(e.target.value)} className="mt-1 min-h-[84px]" />
              </div>
              <div>
                <Label htmlFor="q-mile" className="text-xs">Milestones (optional, one per line)</Label>
                <Textarea id="q-mile" value={milestonesText} onChange={(e) => setMilestonesText(e.target.value)} className="mt-1 min-h-[84px]" />
              </div>
            </div>
            <div>
              <Label htmlFor="q-pay" className="text-xs">Payment terms</Label>
              <Textarea id="q-pay" value={paymentTerms} onChange={(e) => setPaymentTerms(e.target.value)} className="mt-1 min-h-[68px]" />
            </div>
            <div>
              <Label htmlFor="q-assump" className="text-xs">Assumptions &amp; exclusions</Label>
              <Textarea id="q-assump" value={assumptionsAndExclusions} onChange={(e) => setAssumptionsAndExclusions(e.target.value)} className="mt-1 min-h-[68px]" />
            </div>
          </section>
        </div>

        <aside className="space-y-5 lg:col-span-4">
          <section className="sticky top-[76px] space-y-4 rounded-[10px] border border-border bg-surface p-5">
            <h2 className="font-serif text-xl text-burgundy">Deterministic totals</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="q-dtype" className="text-xs">Discount</Label>
                <Select
                  id="q-dtype"
                  value={discountType}
                  onChange={(e) => setDiscountType(e.target.value as DiscountType)}
                  className="mt-1 h-9 text-xs"
                >
                  <option value="none">None</option>
                  <option value="fixed">Fixed ({currency})</option>
                  <option value="percent">Percent (%)</option>
                </Select>
              </div>
              <div>
                <Label htmlFor="q-dval" className="text-xs">Value</Label>
                <Input
                  id="q-dval"
                  type="number"
                  min="0"
                  step="0.01"
                  disabled={discountType === "none"}
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  className="mt-1 h-9 text-xs tabular-nums"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="q-tax" className="text-xs">Tax / VAT rate (%)</Label>
              <Input
                id="q-tax"
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={taxPercent}
                onChange={(e) => setTaxPercent(e.target.value)}
                className="mt-1 h-9 text-xs tabular-nums"
              />
            </div>

            <dl className="space-y-2 border-t border-border pt-4 text-xs">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="tabular-nums">{formatMoneyMinor(previewTotals.subtotalMinor, currency)}</dd>
              </div>
              {previewTotals.discountMinor > 0 ? (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Discount</dt>
                  <dd className="tabular-nums text-pine-ink">
                    -{formatMoneyMinor(previewTotals.discountMinor, currency)}
                  </dd>
                </div>
              ) : null}
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Tax ({taxPercent || 0}%)</dt>
                <dd className="tabular-nums">{formatMoneyMinor(previewTotals.taxMinor, currency)}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-2.5 text-sm font-semibold text-burgundy">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatMoneyMinor(previewTotals.totalMinor, currency)}</dd>
              </div>
            </dl>

            {initial ? (
              <div className="space-y-2 border-t border-border pt-3 text-xs">
                <label className="flex items-center gap-2 font-medium">
                  <input
                    type="checkbox"
                    checked={createRevision}
                    onChange={(e) => setCreateRevision(e.target.checked)}
                    className="h-4 w-4 accent-burgundy"
                  />
                  Save new revision snapshot
                </label>
                {createRevision ? (
                  <Input
                    placeholder="Summary of changes"
                    value={changeSummary}
                    onChange={(e) => setChangeSummary(e.target.value)}
                    className="h-9 text-xs"
                  />
                ) : null}
              </div>
            ) : null}

            <Button type="submit" disabled={busy} className="w-full">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : initial ? "Save quotation" : "Create draft quotation"}
            </Button>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Server recalculates totals atomically in integer minor units. Creating a quotation
              never automatically sends it to the client.
            </p>
          </section>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmSendOpen}
        onOpenChange={setConfirmSendOpen}
        title="Mark quotation as sent?"
        description="Confirm that you have actually delivered this quotation to the client. Subsequent edits will automatically snapshot the sent version in revision history."
        confirmLabel="Confirm sent"
        busy={busy}
        onConfirm={() => applyStatus("sent", true)}
      />
    </form>
  );
}
