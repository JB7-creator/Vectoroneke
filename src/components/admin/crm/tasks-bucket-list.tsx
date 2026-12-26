"use client";

import * as React from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { setTaskStatusAction } from "@/features/crm/actions";
import type { TaskRow } from "@/types/database";
import { formatDateTimeNairobi } from "@/lib/utils";

export function TasksBucketList({
  tasks,
  emptyText,
}: {
  tasks: TaskRow[];
  emptyText: string;
}) {
  const router = useRouter();
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const toggleDone = async (task: TaskRow) => {
    setBusyId(task.id);
    await setTaskStatusAction(task.id, task.status === "completed" ? "pending" : "completed");
    setBusyId(null);
    router.refresh();
  };

  if (tasks.length === 0) {
    return <p className="py-6 text-center text-xs text-muted-foreground">{emptyText}</p>;
  }

  return (
    <ul className="divide-y divide-border">
      {tasks.map((task) => {
        const done = task.status === "completed";
        return (
          <li key={task.id} className="flex items-start justify-between gap-3 px-4 py-3 text-xs">
            <div className="flex items-start gap-2.5">
              <button
                type="button"
                disabled={busyId === task.id}
                onClick={() => toggleDone(task)}
                aria-label={done ? "Mark task incomplete" : "Mark task complete"}
                className="mt-0.5 text-burgundy hover:text-pine-ink cursor-pointer"
              >
                {done ? (
                  <CheckCircle2 className="h-4 w-4 text-pine-ink" />
                ) : (
                  <Circle className="h-4 w-4" />
                )}
              </button>
              <div>
                <p className={done ? "font-medium line-through text-muted-foreground" : "font-medium text-foreground"}>
                  {task.title}
                </p>
                {task.description ? (
                  <p className="mt-0.5 text-muted-foreground">{task.description}</p>
                ) : null}
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Due: {formatDateTimeNairobi(task.due_date)}
                </p>
              </div>
            </div>
            <Badge
              variant={
                task.priority === "urgent"
                  ? "danger"
                  : task.priority === "high"
                    ? "warning"
                    : "neutral"
              }
              className="capitalize shrink-0"
            >
              {task.priority}
            </Badge>
          </li>
        );
      })}
    </ul>
  );
}
