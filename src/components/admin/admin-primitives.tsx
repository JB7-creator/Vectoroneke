"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AlertTriangle, Database, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="text-[11px] font-semibold tracking-[0.12em] text-pine-ink uppercase">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-1 font-serif text-[2rem] leading-[1.1] text-burgundy sm:text-[2.35rem]">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2.5">{actions}</div> : null}
    </div>
  );
}

export function MetricTile({
  label,
  value,
  hint,
  accent = "burgundy",
}: {
  label: string;
  value: string | number;
  hint?: string;
  accent?: "burgundy" | "pine" | "neutral";
}) {
  return (
    <div className="rounded-[10px] border border-border bg-surface p-4 shadow-[0_1px_2px_rgba(20,16,15,0.03)]">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <span
          aria-hidden="true"
          className={cn(
            "h-2 w-2 rounded-full",
            accent === "burgundy"
              ? "bg-burgundy"
              : accent === "pine"
                ? "bg-pine-ink"
                : "bg-border-strong",
          )}
        />
      </div>
      <p className="mt-2 font-serif text-[2.1rem] leading-none tabular-nums text-burgundy">
        {value}
      </p>
      {hint ? <p className="mt-2 text-[11px] text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function EmptyPanel({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-[10px] border border-dashed border-border-strong bg-surface/70 px-6 py-10 text-center">
      <p className="font-serif text-xl text-burgundy">{title}</p>
      <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-muted-foreground">
        {description}
      </p>
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function PendingMigrationNotice({ moduleName }: { moduleName: string }) {
  return (
    <div
      role="status"
      className="flex items-start gap-3.5 rounded-[10px] border border-[#d8bc8a] bg-status-warning-bg p-5 text-sm text-status-warning-fg"
    >
      <Database className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="space-y-1">
        <p className="font-semibold">Database migration pending for {moduleName}</p>
        <p className="text-xs leading-relaxed">
          Apply{" "}
          <code className="rounded bg-white/70 px-1.5 py-0.5 font-mono text-[11px]">
            supabase/migrations/20261226200000_expand_business_operating_platform.sql
          </code>{" "}
          and{" "}
          <code className="rounded bg-white/70 px-1.5 py-0.5 font-mono text-[11px]">
            20261226200500_seed_approved_cms_content.sql
          </code>{" "}
          in Supabase SQL Editor or via{" "}
          <code className="rounded bg-white/70 px-1.5 py-0.5 font-mono text-[11px]">
            supabase db push
          </code>{" "}
          to activate this module. Existing leads and assessments remain preserved.
        </p>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  destructive = false,
  busy = false,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void | Promise<void>;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-[12px] border border-border bg-surface p-6 shadow-2xl focus:outline-none">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              {destructive ? (
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-status-danger-bg text-status-danger-fg">
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                </span>
              ) : null}
              <div>
                <Dialog.Title className="font-serif text-xl text-burgundy">{title}</Dialog.Title>
                <Dialog.Description className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {description}
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close dialog"
                className="rounded-[4px] p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>
          <div className="mt-6 flex justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant={destructive ? "destructive" : "default"}
              size="sm"
              disabled={busy}
              onClick={onConfirm}
            >
              {busy ? "Working…" : confirmLabel}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
