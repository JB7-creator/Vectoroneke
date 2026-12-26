"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRightCircle, Loader2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { convertLeadToCrmAction } from "@/features/crm/actions";
import { SUPPORTED_CURRENCIES } from "@/lib/money";

export function ConvertLeadDialog({
  leadId,
  defaultCompanyName,
  defaultIndustry,
  defaultOpportunityTitle,
  alreadyConverted,
}: {
  leadId: string;
  defaultCompanyName: string;
  defaultIndustry: string;
  defaultOpportunityTitle: string;
  alreadyConverted: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [companyName, setCompanyName] = React.useState(defaultCompanyName);
  const [industry, setIndustry] = React.useState(defaultIndustry);
  const [createOpportunity, setCreateOpportunity] = React.useState(true);
  const [opportunityTitle, setOpportunityTitle] = React.useState(defaultOpportunityTitle);
  const [estimatedValueMajor, setEstimatedValueMajor] = React.useState("");
  const [currency, setCurrency] = React.useState("KES");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  if (alreadyConverted) {
    return null;
  }

  const handleConvert = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await convertLeadToCrmAction({
      leadId,
      companyName,
      industry,
      createOpportunity,
      opportunityTitle,
      estimatedValueMajor,
      currency,
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? "Conversion failed.");
      return;
    }
    setOpen(false);
    router.refresh();
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button type="button" size="sm" variant="default">
          <ArrowRightCircle className="h-4 w-4" aria-hidden="true" />
          Convert to CRM
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[92vw] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-[12px] border border-border bg-surface p-6 shadow-2xl focus:outline-none">
          <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
            <div>
              <Dialog.Title className="font-serif text-2xl text-burgundy">
                Convert lead to CRM
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-xs text-muted-foreground">
                Reuses any existing company (by name) or contact (by email/phone) inside a single
                database transaction to prevent duplicates.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button type="button" aria-label="Close" className="rounded p-1 text-muted-foreground hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <form onSubmit={handleConvert} className="mt-4 space-y-4">
            {error ? (
              <p className="rounded-[6px] border border-[#dfb6b6] bg-status-danger-bg px-3 py-2 text-xs text-status-danger-fg">
                {error}
              </p>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="conv-company" className="text-xs">Company name</Label>
                <Input
                  id="conv-company"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Optional if individual"
                  className="mt-1 h-10"
                />
              </div>
              <div>
                <Label htmlFor="conv-industry" className="text-xs">Industry</Label>
                <Input
                  id="conv-industry"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  placeholder="e.g., Retail, Logistics"
                  className="mt-1 h-10"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-foreground">
              <input
                type="checkbox"
                checked={createOpportunity}
                onChange={(e) => setCreateOpportunity(e.target.checked)}
                className="h-4 w-4 accent-burgundy"
              />
              Also create a qualification opportunity in the sales pipeline
            </label>

            {createOpportunity ? (
              <div className="space-y-3 rounded-[8px] border border-border bg-cream/60 p-4">
                <div>
                  <Label htmlFor="conv-opp-title" className="text-xs">Opportunity title</Label>
                  <Input
                    id="conv-opp-title"
                    value={opportunityTitle}
                    onChange={(e) => setOpportunityTitle(e.target.value)}
                    className="mt-1 h-10"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <Label htmlFor="conv-value" className="text-xs">Estimated value (optional)</Label>
                    <Input
                      id="conv-value"
                      type="number"
                      min="0"
                      step="0.01"
                      value={estimatedValueMajor}
                      onChange={(e) => setEstimatedValueMajor(e.target.value)}
                      placeholder="e.g., 150000"
                      className="mt-1 h-10"
                    />
                  </div>
                  <div>
                    <Label htmlFor="conv-curr" className="text-xs">Currency</Label>
                    <Select
                      id="conv-curr"
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="mt-1 h-10"
                    >
                      {SUPPORTED_CURRENCIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </Select>
                  </div>
                </div>
              </div>
            ) : null}

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={busy}>
                {busy ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Converting…
                  </>
                ) : (
                  "Convert lead"
                )}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
