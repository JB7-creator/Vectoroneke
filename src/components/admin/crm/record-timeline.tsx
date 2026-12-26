"use client";

import * as React from "react";
import { Loader2, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { logActivityAction } from "@/features/crm/actions";
import { ACTIVITY_TYPES } from "@/features/crm/schemas";
import type { ActivityRow, ActivityType } from "@/types/database";
import { formatDateTimeNairobi } from "@/lib/utils";

export function RecordTimeline({
  activities,
  leadId,
  companyId,
  contactId,
  opportunityId,
  heading = "Activity timeline",
}: {
  activities: ActivityRow[];
  leadId?: string;
  companyId?: string;
  contactId?: string;
  opportunityId?: string;
  heading?: string;
}) {
  const [activityType, setActivityType] = React.useState<ActivityType>("call");
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [occurredAt, setOccurredAt] = React.useState("");
  const [openForm, setOpenForm] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    setFeedback(null);
    const res = await logActivityAction({
      activityType,
      title,
      description,
      occurredAt,
      leadId,
      companyId,
      contactId,
      opportunityId,
    });
    setBusy(false);
    if (res.ok) {
      setTitle("");
      setDescription("");
      setOccurredAt("");
      setOpenForm(false);
      setFeedback({ type: "ok", text: "Activity recorded." });
    } else {
      setFeedback({ type: "err", text: res.error ?? "Failed to record activity." });
    }
  };

  return (
    <section className="rounded-[10px] border border-border bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <h2 className="font-serif text-xl text-burgundy">{heading}</h2>
        <Button
          type="button"
          size="sm"
          variant={openForm ? "outline" : "default"}
          onClick={() => setOpenForm((v) => !v)}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          {openForm ? "Cancel" : "Log activity"}
        </Button>
      </div>

      {feedback ? (
        <p
          role="status"
          className={
            feedback.type === "ok"
              ? "mt-3 rounded-[6px] border border-pine-ink/25 bg-status-success-bg px-3 py-2 text-xs font-medium text-status-success-fg"
              : "mt-3 rounded-[6px] border border-[#dfb6b6] bg-status-danger-bg px-3 py-2 text-xs font-medium text-status-danger-fg"
          }
        >
          {feedback.text}
        </p>
      ) : null}

      {openForm ? (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3 rounded-[8px] border border-border bg-cream/65 p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="act-type" className="text-xs">Type</Label>
              <Select
                id="act-type"
                value={activityType}
                onChange={(e) => setActivityType(e.target.value as ActivityType)}
                className="mt-1 h-10"
              >
                {ACTIVITY_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="act-when" className="text-xs">Occurred at (optional)</Label>
              <Input
                id="act-when"
                type="datetime-local"
                value={occurredAt}
                onChange={(e) => setOccurredAt(e.target.value)}
                className="mt-1 h-10"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="act-title" className="text-xs">Summary</Label>
            <Input
              id="act-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Discovery call with operations manager"
              className="mt-1 h-10"
            />
          </div>
          <div>
            <Label htmlFor="act-desc" className="text-xs">Details / decisions</Label>
            <Textarea
              id="act-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Key facts, open questions, or next commitments…"
              className="mt-1 min-h-[84px]"
            />
          </div>
          <Button type="submit" size="sm" disabled={busy || title.trim().length < 2}>
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Save activity"}
          </Button>
        </form>
      ) : null}

      {activities.length === 0 ? (
        <p className="mt-4 text-xs text-muted-foreground">
          No CRM activities logged for this record yet.
        </p>
      ) : (
        <ol className="mt-4 space-y-3">
          {activities.map((act) => (
            <li
              key={act.id}
              className="relative border-l-2 border-pine-ink/40 bg-cream/40 py-2.5 pr-3 pl-4 rounded-r-[6px]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="pine" className="px-2 py-0.5 text-[10px] capitalize">
                    {act.activity_type.replace("_", " ")}
                  </Badge>
                  <span className="text-sm font-medium text-burgundy">{act.title}</span>
                </div>
                <span className="text-[11px] text-muted-foreground">
                  {formatDateTimeNairobi(act.occurred_at)}
                </span>
              </div>
              {act.description ? (
                <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-foreground/85">
                  {act.description}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
