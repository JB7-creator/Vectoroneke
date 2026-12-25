import type { ProjectStatus } from "@/features/projects/types";
import type { LeadStatus } from "@/types/database";
import { LEAD_STATUS_MAP } from "@/features/leads/schemas";
import { Badge } from "./badge";

const PROJECT_STATUS_VARIANT: Record<
  ProjectStatus,
  "neutral" | "info" | "pine" | "warning" | "burgundy"
> = {
  Concept: "neutral",
  Prototype: "info",
  "Internal Tool": "pine",
  Pilot: "warning",
  "Live Deployment": "burgundy",
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <Badge variant={PROJECT_STATUS_VARIANT[status]}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {status}
    </Badge>
  );
}

export function LeadStatusBadge({ status }: { status: LeadStatus }) {
  const meta = LEAD_STATUS_MAP.get(status);
  const label = meta?.label ?? status;
  const variant =
    meta?.tone === "burgundy"
      ? "burgundy"
      : meta?.tone === "pine"
        ? "pine"
        : meta?.tone === "warning"
          ? "warning"
          : meta?.tone === "info"
            ? "info"
            : meta?.tone === "muted"
              ? "muted"
              : "neutral";

  return <Badge variant={variant}>{label}</Badge>;
}
