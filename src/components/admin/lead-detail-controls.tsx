"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  addLeadNoteAction,
  updateLeadFollowUpAction,
  updateLeadStatusAction,
} from "@/features/leads/admin-actions";
import { LEAD_STATUS_OPTIONS } from "@/features/leads/schemas";
import type { LeadStatus } from "@/types/database";

interface LeadDetailControlsProps {
  leadId: string;
  initialStatus: LeadStatus;
  initialFollowUpAt: string | null;
}

export function LeadDetailControls({
  leadId,
  initialStatus,
  initialFollowUpAt,
}: LeadDetailControlsProps) {
  const [status, setStatus] = React.useState<LeadStatus>(initialStatus);
  const [followUp, setFollowUp] = React.useState<string>(
    initialFollowUpAt ? initialFollowUpAt.slice(0, 16) : "",
  );
  const [note, setNote] = React.useState("");
  const [feedback, setFeedback] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = React.useState<"status" | "followup" | "note" | null>(null);

  const handleStatusSave = async () => {
    setBusy("status");
    setFeedback(null);
    const res = await updateLeadStatusAction({ leadId, status });
    setBusy(null);
    setFeedback(
      res.ok ? { type: "ok", text: "Status updated." } : { type: "err", text: res.error ?? "Failed." },
    );
  };

  const handleFollowUpSave = async () => {
    setBusy("followup");
    setFeedback(null);
    const res = await updateLeadFollowUpAction({ leadId, nextFollowUpAt: followUp });
    setBusy(null);
    setFeedback(
      res.ok
        ? { type: "ok", text: "Follow-up date saved." }
        : { type: "err", text: res.error ?? "Failed." },
    );
  };

  const handleNoteSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!note.trim()) return;
    setBusy("note");
    setFeedback(null);
    const res = await addLeadNoteAction({ leadId, note });
    setBusy(null);
    if (res.ok) {
      setNote("");
      setFeedback({ type: "ok", text: "Internal note added." });
    } else {
      setFeedback({ type: "err", text: res.error ?? "Could not add note." });
    }
  };

  return (
    <div className="space-y-7">
      {feedback ? (
        <p
          role="status"
          className={
            feedback.type === "ok"
              ? "rounded-[6px] border border-pine-ink/25 bg-status-success-bg px-3.5 py-2.5 text-xs font-medium text-status-success-fg"
              : "rounded-[6px] border border-[#dfb6b6] bg-status-danger-bg px-3.5 py-2.5 text-xs font-medium text-status-danger-fg"
          }
        >
          {feedback.text}
        </p>
      ) : null}

      <div className="space-y-3 rounded-[6px] border border-border bg-surface p-5">
        <Label htmlFor="lead-status">Pipeline status</Label>
        <div className="flex gap-2">
          <Select
            id="lead-status"
            value={status}
            onChange={(event) => setStatus(event.target.value as LeadStatus)}
          >
            {LEAD_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
          <Button type="button" onClick={handleStatusSave} disabled={busy !== null} size="default">
            {busy === "status" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
          </Button>
        </div>
      </div>

      <div className="space-y-3 rounded-[6px] border border-border bg-surface p-5">
        <Label htmlFor="lead-followup">Next follow-up</Label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id="lead-followup"
            type="datetime-local"
            value={followUp}
            onChange={(event) => setFollowUp(event.target.value)}
          />
          <Button type="button" variant="outline" onClick={handleFollowUpSave} disabled={busy !== null}>
            {busy === "followup" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save date"}
          </Button>
        </div>
        {followUp ? (
          <button
            type="button"
            className="text-xs text-muted-foreground underline underline-offset-2 hover:text-burgundy"
            onClick={() => setFollowUp("")}
          >
            Clear date before saving
          </button>
        ) : null}
      </div>

      <form
        onSubmit={handleNoteSubmit}
        className="space-y-3 rounded-[6px] border border-border bg-surface p-5"
      >
        <Label htmlFor="lead-note">Add internal note</Label>
        <Textarea
          id="lead-note"
          placeholder="Record call findings, next questions, or scoping notes (never visible publicly)…"
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
        <Button type="submit" disabled={busy !== null || note.trim().length < 2}>
          {busy === "note" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving…
            </>
          ) : (
            "Add note"
          )}
        </Button>
      </form>
    </div>
  );
}
