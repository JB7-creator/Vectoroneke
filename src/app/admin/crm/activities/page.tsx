import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import {
  AdminPageHeader,
  PendingMigrationNotice,
} from "@/components/admin/admin-primitives";
import { QuickTaskForm } from "@/components/admin/crm/crm-forms";
import { TasksBucketList } from "@/components/admin/crm/tasks-bucket-list";
import { Badge } from "@/components/ui/badge";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { isMissingRelationError } from "@/lib/supabase/errors";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { formatDateTimeNairobi } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Activities & Tasks",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminActivitiesPage() {
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect("/admin/login?next=/admin/crm/activities");
  if (auth.state !== "authenticated") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const [tasksRes, actsRes, companiesRes, oppsRes] = await Promise.all([
    supabase.from("tasks").select("*").order("due_date", { ascending: true, nullsFirst: false }).limit(150),
    supabase.from("activities").select("*").order("occurred_at", { ascending: false }).limit(40),
    supabase.from("companies").select("id, name").order("name").limit(300),
    supabase.from("opportunities").select("id, title").order("updated_at", { ascending: false }).limit(200),
  ]);

  if (isMissingRelationError(tasksRes.error) || isMissingRelationError(actsRes.error)) {
    return (
      <div className="space-y-6">
        <AdminPageHeader eyebrow="CRM" title="Activities & Tasks" />
        <PendingMigrationNotice moduleName="CRM Activities & Tasks" />
      </div>
    );
  }

  const tasks = tasksRes.data ?? [];
  const activities = actsRes.data ?? [];

  const now = new Date();
  const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const endOfToday = new Date(startOfToday.getTime() + 86_400_000);

  const openTasks = tasks.filter((t) => t.status === "pending" || t.status === "in_progress");
  const overdue = openTasks.filter((t) => t.due_date && new Date(t.due_date) < startOfToday);
  const dueToday = openTasks.filter(
    (t) => t.due_date && new Date(t.due_date) >= startOfToday && new Date(t.due_date) < endOfToday,
  );
  const upcoming = openTasks.filter((t) => !t.due_date || new Date(t.due_date) >= endOfToday);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="CRM"
        title="Activities & Tasks"
        description="Daily follow-up queue organized by overdue, due today, and upcoming work alongside recent logged activity."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <section className="overflow-hidden rounded-[10px] border border-[#dfb6b6]/70 bg-surface">
            <div className="flex items-center justify-between border-b border-border bg-status-danger-bg/50 px-4 py-2.5">
              <h2 className="text-xs font-semibold text-status-danger-fg">Overdue</h2>
              <span className="text-xs font-semibold tabular-nums text-status-danger-fg">{overdue.length}</span>
            </div>
            <TasksBucketList tasks={overdue} emptyText="No overdue tasks." />
          </section>

          <section className="overflow-hidden rounded-[10px] border border-border bg-surface">
            <div className="flex items-center justify-between border-b border-border bg-cream-deep/50 px-4 py-2.5">
              <h2 className="text-xs font-semibold text-burgundy">Due today</h2>
              <span className="text-xs font-semibold tabular-nums text-burgundy">{dueToday.length}</span>
            </div>
            <TasksBucketList tasks={dueToday} emptyText="Nothing due today." />
          </section>

          <section className="overflow-hidden rounded-[10px] border border-border bg-surface">
            <div className="flex items-center justify-between border-b border-border bg-pine-tint/70 px-4 py-2.5">
              <h2 className="text-xs font-semibold text-pine-ink">Upcoming / unscheduled</h2>
              <span className="text-xs font-semibold tabular-nums text-pine-ink">{upcoming.length}</span>
            </div>
            <TasksBucketList tasks={upcoming} emptyText="No upcoming tasks scheduled." />
          </section>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <QuickTaskForm companies={companiesRes.data ?? []} opportunities={oppsRes.data ?? []} />

          <section className="rounded-[10px] border border-border bg-surface p-5">
            <h2 className="font-serif text-xl text-burgundy">Recent CRM activity log</h2>
            {activities.length === 0 ? (
              <p className="mt-3 text-xs text-muted-foreground">No activities logged yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-border text-xs">
                {activities.map((a) => (
                  <li key={a.id} className="py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="neutral" className="capitalize px-2 py-0.5 text-[10px]">
                        {a.activity_type.replace("_", " ")}
                      </Badge>
                      <span className="text-[11px] text-muted-foreground">{formatDateTimeNairobi(a.occurred_at)}</span>
                    </div>
                    <p className="mt-1 font-medium text-foreground">{a.title}</p>
                    {a.description ? <p className="mt-0.5 text-muted-foreground">{a.description}</p> : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
