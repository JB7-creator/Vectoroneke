"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Columns3, Table2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { updateOpportunityStageAction } from "@/features/crm/actions";
import { OPPORTUNITY_STAGES } from "@/features/crm/schemas";
import { formatMoneyMinor } from "@/lib/money";
import type { OpportunityRow, OpportunityStage } from "@/types/database";
import { cn } from "@/lib/utils";

export interface EnrichedOpportunity extends OpportunityRow {
  companyName: string | null;
  contactName: string | null;
}

export function OpportunitiesBoard({ items }: { items: EnrichedOpportunity[] }) {
  const [view, setView] = React.useState<"pipeline" | "table">("pipeline");
  const [query, setQuery] = React.useState("");
  const [stageFilter, setStageFilter] = React.useState<string>("all");
  const [stageOverrides, setStageOverrides] = React.useState<Record<string, OpportunityStage>>({});
  const [movingId, setMovingId] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const localItems = React.useMemo(
    () => items.map((o) => (stageOverrides[o.id] ? { ...o, stage: stageOverrides[o.id]! } : o)),
    [items, stageOverrides],
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return localItems.filter((opp) => {
      if (stageFilter !== "all" && opp.stage !== stageFilter) return false;
      if (q) {
        const hay = `${opp.title} ${opp.companyName ?? ""} ${opp.contactName ?? ""} ${opp.next_action ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [localItems, query, stageFilter]);

  const handleStageChange = async (id: string, nextStage: OpportunityStage) => {
    setMovingId(id);
    setFeedback(null);
    const prevOverrides = stageOverrides;
    setStageOverrides((cur) => ({ ...cur, [id]: nextStage }));
    const res = await updateOpportunityStageAction(id, nextStage);
    setMovingId(null);
    if (!res.ok) {
      setStageOverrides(prevOverrides);
      setFeedback(res.error ?? "Failed to move opportunity.");
    } else {
      setFeedback(`Moved to ${nextStage}.`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search opportunities…"
            className="h-10 w-60"
          />
          <Select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="h-10 w-44"
            aria-label="Filter by stage"
          >
            <option value="all">All stages</option>
            {OPPORTUNITY_STAGES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </Select>
        </div>

        <div className="inline-flex rounded-[8px] border border-border bg-surface p-0.5">
          <button
            type="button"
            onClick={() => setView("pipeline")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-[6px] px-3 py-1.5 text-xs font-medium cursor-pointer",
              view === "pipeline" ? "bg-burgundy text-cream" : "text-muted-foreground hover:text-burgundy",
            )}
          >
            <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
            Pipeline
          </button>
          <button
            type="button"
            onClick={() => setView("table")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-[6px] px-3 py-1.5 text-xs font-medium cursor-pointer",
              view === "table" ? "bg-burgundy text-cream" : "text-muted-foreground hover:text-burgundy",
            )}
          >
            <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
            Table
          </button>
        </div>
      </div>

      {feedback ? (
        <p role="status" className="text-xs font-medium text-pine-ink">{feedback}</p>
      ) : null}

      {view === "pipeline" ? (
        <div className="flex gap-3 overflow-x-auto pb-4">
          {OPPORTUNITY_STAGES.map((stage) => {
            const col = filtered.filter((o) => o.stage === stage.value);
            const sumMinor = col.reduce((acc, o) => acc + (o.estimated_value_minor ?? 0), 0);
            return (
              <div
                key={stage.value}
                className="flex w-[260px] shrink-0 flex-col rounded-[10px] border border-border bg-[#efe9dc]/80"
              >
                <div className="border-b border-border px-3 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold text-burgundy">{stage.label}</h3>
                    <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-semibold tabular-nums text-foreground">
                      {col.length}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[10.5px] tabular-nums text-muted-foreground">
                    {sumMinor > 0 ? formatMoneyMinor(sumMinor, "KES") : "KES 0.00"}
                  </p>
                </div>

                <div className="flex-1 space-y-2.5 p-2.5">
                  {col.length === 0 ? (
                    <p className="px-1 py-6 text-center text-[11px] text-muted-foreground">No deals</p>
                  ) : (
                    col.map((opp) => (
                      <motion.div
                        layout
                        key={opp.id}
                        className="rounded-[8px] border border-border bg-surface p-3 shadow-xs"
                      >
                        <Link
                          href={`/admin/crm/opportunities/${opp.id}`}
                          className="block text-xs font-semibold text-burgundy hover:underline underline-offset-2"
                        >
                          {opp.title}
                        </Link>
                        {opp.companyName ? (
                          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{opp.companyName}</p>
                        ) : null}
                        <p className="mt-2 text-xs font-medium tabular-nums text-foreground">
                          {formatMoneyMinor(opp.estimated_value_minor, opp.currency)}
                        </p>
                        {opp.next_action ? (
                          <p className="mt-1 line-clamp-2 text-[10.5px] text-muted-foreground">
                            Next: {opp.next_action}
                          </p>
                        ) : null}
                        <div className="mt-2.5 border-t border-border pt-2">
                          <Select
                            aria-label={`Move stage for ${opp.title}`}
                            value={opp.stage}
                            disabled={movingId === opp.id}
                            onChange={(e) => handleStageChange(opp.id, e.target.value as OpportunityStage)}
                            className="h-8 text-[11px]"
                          >
                            {OPPORTUNITY_STAGES.map((s) => (
                              <option key={s.value} value={s.value}>{s.label}</option>
                            ))}
                          </Select>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[10px] border border-border bg-surface">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-border bg-cream-deep/45 text-xs font-semibold text-burgundy">
              <tr>
                <th className="px-4 py-3">Opportunity</th>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Stage</th>
                <th className="px-4 py-3">Value</th>
                <th className="px-4 py-3">Prob.</th>
                <th className="px-4 py-3">Close date</th>
                <th className="px-4 py-3">Next action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs">
              {filtered.map((opp) => (
                <tr key={opp.id} className="hover:bg-cream-deep/25">
                  <td className="px-4 py-3">
                    <Link href={`/admin/crm/opportunities/${opp.id}`} className="font-medium text-burgundy hover:underline">
                      {opp.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{opp.companyName ?? "—"}</td>
                  <td className="px-4 py-3">
                    <Badge variant={opp.stage === "won" ? "pine" : opp.stage === "lost" ? "muted" : "neutral"} className="capitalize">
                      {opp.stage}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 tabular-nums">{formatMoneyMinor(opp.estimated_value_minor, opp.currency)}</td>
                  <td className="px-4 py-3 tabular-nums">{opp.probability != null ? `${opp.probability}%` : "—"}</td>
                  <td className="px-4 py-3">{opp.expected_close_date ?? "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{opp.next_action ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
