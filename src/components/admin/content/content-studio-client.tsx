"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, Loader2, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  createContentIdeaAction,
  createContentPillarAction,
  createPlatformPostAction,
  moveContentStageAction,
  promoteIdeaToProductionAction,
  recordContentMetricAction,
  saveContentItemAction,
  updatePlatformPostStatusAction,
} from "@/features/content/admin-actions";
import type {
  BrandIdentity,
  ContentIdeaRow,
  ContentItemRow,
  ContentPillarRow,
  ContentPlatform,
  ContentPlatformPostRow,
  ContentStage,
  PlatformPostStatus,
} from "@/types/database";
import { cn, formatUtcDate } from "@/lib/utils";

export const CONTENT_STAGES: Array<{ value: ContentStage; label: string }> = [
  { value: "idea", label: "Idea" },
  { value: "research", label: "Research" },
  { value: "script", label: "Script" },
  { value: "ready_to_record", label: "Ready to Record" },
  { value: "recorded", label: "Recorded" },
  { value: "editing", label: "Editing" },
  { value: "review", label: "Review" },
  { value: "approved", label: "Approved" },
  { value: "scheduled", label: "Scheduled" },
  { value: "published", label: "Published" },
  { value: "repurposed", label: "Repurposed" },
];

export const PLATFORMS: Array<{ value: ContentPlatform; label: string }> = [
  { value: "tiktok", label: "TikTok" },
  { value: "instagram", label: "Instagram" },
  { value: "youtube_shorts", label: "YouTube Shorts" },
  { value: "facebook", label: "Facebook" },
  { value: "linkedin", label: "LinkedIn" },
];

function BrandPill({ brand }: { brand: BrandIdentity }) {
  return (
    <Badge variant={brand === "vector_one" ? "burgundy" : "info"} className="text-[10px]">
      {brand === "vector_one" ? "Vector One" : "Personal Brand"}
    </Badge>
  );
}

export function IdeasManager({
  ideas,
  pillars,
}: {
  ideas: ContentIdeaRow[];
  pillars: ContentPillarRow[];
}) {
  const router = useRouter();
  const [brandFilter, setBrandFilter] = React.useState<"all" | BrandIdentity>("all");
  const [brandIdentity, setBrandIdentity] = React.useState<BrandIdentity>("vector_one");
  const [pillarId, setPillarId] = React.useState("");
  const [topic, setTopic] = React.useState("");
  const [audience, setAudience] = React.useState("");
  const [problemOrInterest, setProblemOrInterest] = React.useState("");
  const [researchNotes, setResearchNotes] = React.useState("");
  const [hookOptionsText, setHookOptionsText] = React.useState("");
  const [sourceCitationsText, setSourceCitationsText] = React.useState("");
  const [referenceLinksText, setReferenceLinksText] = React.useState("");
  const [newPillarName, setNewPillarName] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState<string | null>(null);

  const visiblePillars = pillars.filter((p) => p.brand_identity === brandIdentity);
  const filteredIdeas = ideas.filter((i) => brandFilter === "all" || i.brand_identity === brandFilter);

  const handleAddIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const res = await createContentIdeaAction({
      brandIdentity,
      pillarId,
      topic,
      audience,
      problemOrInterest,
      researchNotes,
      hookOptionsText,
      sourceCitationsText,
      referenceLinksText,
    });
    setBusy(false);
    if (res.ok) {
      setTopic("");
      setAudience("");
      setProblemOrInterest("");
      setResearchNotes("");
      setHookOptionsText("");
      setSourceCitationsText("");
      setReferenceLinksText("");
      setMsg("Idea saved.");
      router.refresh();
    } else {
      setMsg(res.error ?? "Could not save idea.");
    }
  };

  const handleAddPillar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPillarName.trim()) return;
    setBusy(true);
    const res = await createContentPillarAction({ brandIdentity, name: newPillarName });
    setBusy(false);
    if (res.ok) {
      setNewPillarName("");
      setMsg("Pillar added.");
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-[8px] border border-border bg-surface p-0.5 text-xs">
          {(["all", "vector_one", "personal_creator"] as const).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBrandFilter(b)}
              className={cn(
                "rounded-[6px] px-3 py-1.5 font-medium cursor-pointer",
                brandFilter === b ? "bg-burgundy text-cream" : "text-muted-foreground hover:text-burgundy",
              )}
            >
              {b === "all" ? "All brands" : b === "vector_one" ? "Vector One" : "Personal Brand"}
            </button>
          ))}
        </div>
        {msg ? <p className="text-xs font-medium text-pine-ink">{msg}</p> : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          {filteredIdeas.length === 0 ? (
            <p className="rounded-[10px] border border-dashed border-border-strong bg-surface p-8 text-center text-xs text-muted-foreground">
              No content ideas recorded for this identity yet.
            </p>
          ) : (
            filteredIdeas.map((idea) => (
              <article key={idea.id} className="space-y-2.5 rounded-[10px] border border-border bg-surface p-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BrandPill brand={idea.brand_identity} />
                    <Badge variant="neutral" className="capitalize">{idea.status}</Badge>
                  </div>
                  {idea.status !== "promoted" ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true);
                        await promoteIdeaToProductionAction(idea.id);
                        setBusy(false);
                        setMsg("Promoted to Production Board.");
                        router.refresh();
                      }}
                    >
                      Promote to board
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  ) : null}
                </div>
                <h3 className="font-serif text-xl text-burgundy">{idea.topic}</h3>
                {idea.problem_or_interest ? <p className="text-foreground/85">{idea.problem_or_interest}</p> : null}
                {idea.research_notes ? <p className="text-muted-foreground">{idea.research_notes}</p> : null}
                {Array.isArray(idea.hook_options) && idea.hook_options.length > 0 ? (
                  <p className="text-pine-ink">
                    <strong>Top hook:</strong> {idea.hook_options[0]}
                  </p>
                ) : null}
              </article>
            ))
          )}
        </div>

        <div className="space-y-5 lg:col-span-5">
          <form onSubmit={handleAddIdea} className="space-y-3 rounded-[10px] border border-border bg-surface p-5">
            <h2 className="font-serif text-xl text-burgundy">Capture idea &amp; research</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label className="text-xs">Brand identity *</Label>
                <Select value={brandIdentity} onChange={(e) => setBrandIdentity(e.target.value as BrandIdentity)} className="mt-1 h-9 text-xs">
                  <option value="vector_one">Vector One</option>
                  <option value="personal_creator">Personal Creator (internal only)</option>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Content pillar</Label>
                <Select value={pillarId} onChange={(e) => setPillarId(e.target.value)} className="mt-1 h-9 text-xs">
                  <option value="">Select pillar</option>
                  {visiblePillars.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </Select>
              </div>
            </div>
            <div>
              <Label className="text-xs">Topic *</Label>
              <Input required value={topic} onChange={(e) => setTopic(e.target.value)} className="mt-1 h-9" />
            </div>
            <div>
              <Label className="text-xs">Audience</Label>
              <Input value={audience} onChange={(e) => setAudience(e.target.value)} className="mt-1 h-9" />
            </div>
            <div>
              <Label className="text-xs">Problem or audience interest</Label>
              <Textarea value={problemOrInterest} onChange={(e) => setProblemOrInterest(e.target.value)} className="mt-1 min-h-[60px]" />
            </div>
            <div>
              <Label className="text-xs">Hook options (one per line)</Label>
              <Textarea value={hookOptionsText} onChange={(e) => setHookOptionsText(e.target.value)} className="mt-1 min-h-[60px]" />
            </div>
            <div>
              <Label className="text-xs">Research notes</Label>
              <Textarea value={researchNotes} onChange={(e) => setResearchNotes(e.target.value)} className="mt-1 min-h-[68px]" />
            </div>
            <div>
              <Label className="text-xs">Source citations / reference links</Label>
              <Textarea value={sourceCitationsText} onChange={(e) => setSourceCitationsText(e.target.value)} className="mt-1 min-h-[56px]" />
            </div>
            <Button type="submit" size="sm" disabled={busy}>
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Save idea"}
            </Button>
          </form>

          <form onSubmit={handleAddPillar} className="space-y-2.5 rounded-[10px] border border-border bg-surface p-4 text-xs">
            <h3 className="font-semibold text-burgundy">Manage content pillars ({brandIdentity === "vector_one" ? "Vector One" : "Personal Brand"})</h3>
            <div className="flex gap-2">
              <Input value={newPillarName} onChange={(e) => setNewPillarName(e.target.value)} placeholder="New pillar name…" className="h-9 text-xs" />
              <Button type="submit" size="sm" variant="outline" disabled={busy}>Add</Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export function ProductionKanban({
  items,
  pillars,
}: {
  items: ContentItemRow[];
  pillars: ContentPillarRow[];
}) {
  const router = useRouter();
  const [brandFilter, setBrandFilter] = React.useState<"all" | BrandIdentity>("all");
  const [stageOverrides, setStageOverrides] = React.useState<Record<string, ContentStage>>({});
  const [editing, setEditing] = React.useState<ContentItemRow | null>(null);
  const [creating, setCreating] = React.useState(false);

  const localItems = React.useMemo(
    () => items.map((i) => (stageOverrides[i.id] ? { ...i, stage: stageOverrides[i.id]! } : i)),
    [items, stageOverrides],
  );

  const filtered = localItems.filter((i) => brandFilter === "all" || i.brand_identity === brandFilter);

  const handleMove = async (id: string, next: ContentStage) => {
    setStageOverrides((cur) => ({ ...cur, [id]: next }));
    await moveContentStageAction(id, next);
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-[8px] border border-border bg-surface p-0.5 text-xs">
          {(["all", "vector_one", "personal_creator"] as const).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBrandFilter(b)}
              className={cn(
                "rounded-[6px] px-3 py-1.5 font-medium cursor-pointer",
                brandFilter === b ? "bg-burgundy text-cream" : "text-muted-foreground hover:text-burgundy",
              )}
            >
              {b === "all" ? "All brands" : b === "vector_one" ? "Vector One" : "Personal Brand"}
            </button>
          ))}
        </div>
        <Button type="button" size="sm" onClick={() => setCreating(true)}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          New content item
        </Button>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-4">
        {CONTENT_STAGES.map((stage) => {
          const col = filtered.filter((i) => i.stage === stage.value);
          return (
            <div key={stage.value} className="flex w-[240px] shrink-0 flex-col rounded-[10px] border border-border bg-[#efe9dc]/80">
              <div className="flex items-center justify-between border-b border-border px-3 py-2">
                <h3 className="text-[11px] font-semibold text-burgundy">{stage.label}</h3>
                <span className="rounded-full bg-surface px-1.5 py-0.5 text-[10px] font-semibold tabular-nums">{col.length}</span>
              </div>
              <div className="flex-1 space-y-2 p-2">
                {col.length === 0 ? (
                  <p className="py-5 text-center text-[10.5px] text-muted-foreground">—</p>
                ) : (
                  col.map((item) => (
                    <div key={item.id} className="space-y-2 rounded-[8px] border border-border bg-surface p-2.5 text-xs shadow-xs">
                      <BrandPill brand={item.brand_identity} />
                      <button
                        type="button"
                        onClick={() => setEditing(item)}
                        className="block text-left font-semibold text-burgundy hover:underline cursor-pointer"
                      >
                        {item.title}
                      </button>
                      <p className="text-[10.5px] text-muted-foreground">
                        {item.format.replace("_", " ")} · {item.approval_status}
                      </p>
                      <Select
                        aria-label={`Stage for ${item.title}`}
                        value={item.stage}
                        onChange={(e) => handleMove(item.id, e.target.value as ContentStage)}
                        className="h-7 text-[10.5px]"
                      >
                        {CONTENT_STAGES.map((s) => (
                          <option key={s.value} value={s.value}>{s.label}</option>
                        ))}
                      </Select>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      <ContentItemDialog
        key={editing?.id ?? (creating ? "new" : "closed")}
        open={creating || editing !== null}
        item={editing}
        pillars={pillars}
        onClose={() => {
          setCreating(false);
          setEditing(null);
          router.refresh();
        }}
      />
    </div>
  );
}

function ContentItemDialog({
  open,
  item,
  pillars,
  onClose,
}: {
  open: boolean;
  item: ContentItemRow | null;
  pillars: ContentPillarRow[];
  onClose: () => void;
}) {
  const [title, setTitle] = React.useState(item?.title ?? "");
  const [brandIdentity, setBrandIdentity] = React.useState<BrandIdentity>(
    item?.brand_identity ?? "vector_one",
  );
  const [pillarId, setPillarId] = React.useState(item?.pillar_id ?? "");
  const [stage, setStage] = React.useState<ContentStage>(item?.stage ?? "idea");
  const [format] = React.useState(item?.format ?? "short_video");
  const [hook, setHook] = React.useState(item?.hook ?? "");
  const [script, setScript] = React.useState(item?.script ?? "");
  const [shotList, setShotList] = React.useState(item?.shot_list ?? "");
  const [cta, setCta] = React.useState(item?.cta ?? "");
  const [editingNotes, setEditingNotes] = React.useState(item?.editing_notes ?? "");
  const [plannedPublishAt, setPlannedPublishAt] = React.useState(
    item?.planned_publish_at ? item.planned_publish_at.slice(0, 16) : "",
  );
  const [busy, setBusy] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    await saveContentItemAction({
      id: item?.id,
      title,
      brandIdentity,
      pillarId,
      stage,
      format,
      hook,
      script,
      shotList,
      cta,
      editingNotes,
      plannedPublishAt,
    });
    setBusy(false);
    onClose();
  };

  return (
    <Dialog.Root open={open} onOpenChange={(v) => (!v ? onClose() : undefined)}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[88vh] w-[94vw] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[12px] border border-border bg-surface p-6 shadow-2xl">
          <div className="flex items-start justify-between border-b border-border pb-3">
            <Dialog.Title className="font-serif text-2xl text-burgundy">
              {item ? "Edit production item" : "New content item"}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button type="button" aria-label="Close" className="p-1 text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
            </Dialog.Close>
          </div>
          <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-xs">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label className="text-xs">Title *</Label>
                <Input required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 h-9" />
              </div>
              <div>
                <Label className="text-xs">Brand identity</Label>
                <Select value={brandIdentity} onChange={(e) => setBrandIdentity(e.target.value as BrandIdentity)} className="mt-1 h-9">
                  <option value="vector_one">Vector One</option>
                  <option value="personal_creator">Personal Creator Brand</option>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Stage</Label>
                <Select value={stage} onChange={(e) => setStage(e.target.value as ContentStage)} className="mt-1 h-9">
                  {CONTENT_STAGES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </Select>
              </div>
              <div>
                <Label className="text-xs">Pillar</Label>
                <Select value={pillarId} onChange={(e) => setPillarId(e.target.value)} className="mt-1 h-9">
                  <option value="">None</option>
                  {pillars.filter((p) => p.brand_identity === brandIdentity).map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label className="text-xs">Planned publish date</Label>
                <Input type="datetime-local" value={plannedPublishAt} onChange={(e) => setPlannedPublishAt(e.target.value)} className="mt-1 h-9" />
              </div>
            </div>
            <div>
              <Label className="text-xs">Hook</Label>
              <Input value={hook} onChange={(e) => setHook(e.target.value)} className="mt-1 h-9" />
            </div>
            <div>
              <Label className="text-xs">Script / voiceover</Label>
              <Textarea value={script} onChange={(e) => setScript(e.target.value)} className="mt-1 min-h-[110px]" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label className="text-xs">Shot list</Label>
                <Textarea value={shotList} onChange={(e) => setShotList(e.target.value)} className="mt-1 min-h-[72px]" />
              </div>
              <div>
                <Label className="text-xs">Editing notes</Label>
                <Textarea value={editingNotes} onChange={(e) => setEditingNotes(e.target.value)} className="mt-1 min-h-[72px]" />
              </div>
            </div>
            <div>
              <Label className="text-xs">CTA</Label>
              <Input value={cta} onChange={(e) => setCta(e.target.value)} className="mt-1 h-9" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
              <Button type="submit" size="sm" disabled={busy}>
                {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Save item"}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function DistributionManager({
  posts,
  items,
}: {
  posts: ContentPlatformPostRow[];
  items: Array<{ id: string; title: string; brand_identity: BrandIdentity }>;
}) {
  const router = useRouter();
  const [contentItemId, setContentItemId] = React.useState(items[0]?.id ?? "");
  const [platform, setPlatform] = React.useState<ContentPlatform>("tiktok");
  const [accountIdentity, setAccountIdentity] = React.useState("");
  const [caption, setCaption] = React.useState("");
  const [hashtags, setHashtags] = React.useState("");
  const [cta, setCta] = React.useState("");
  const [plannedPublishAt, setPlannedPublishAt] = React.useState("");
  const [publishedUrl, setPublishedUrl] = React.useState("");
  const [status, setStatus] = React.useState<PlatformPostStatus>("draft");
  const [busy, setBusy] = React.useState(false);

  const itemMap = new Map(items.map((i) => [i.id, i]));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const parent = itemMap.get(contentItemId);
    if (!parent) return;
    setBusy(true);
    await createPlatformPostAction({
      contentItemId,
      brandIdentity: parent.brand_identity,
      platform,
      accountIdentity,
      caption,
      hashtags,
      cta,
      plannedPublishAt,
      publishedUrl,
      status,
    });
    setBusy(false);
    setCaption("");
    setHashtags("");
    setPublishedUrl("");
    router.refresh();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-3 lg:col-span-7">
        <p className="rounded-[8px] border border-border bg-cream-deep/50 px-4 py-2.5 text-xs text-muted-foreground">
          Manual publishing tracker: no external social-media APIs are claimed or connected. Log
          platform-specific versions, planned dates, and final published URLs here.
        </p>
        {posts.length === 0 ? (
          <p className="rounded-[10px] border border-dashed border-border-strong bg-surface p-8 text-center text-xs text-muted-foreground">
            No distribution records yet.
          </p>
        ) : (
          <div className="divide-y divide-border rounded-[10px] border border-border bg-surface">
            {posts.map((post) => (
              <div key={post.id} className="space-y-2 p-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BrandPill brand={post.brand_identity} />
                    <span className="font-semibold capitalize text-burgundy">
                      {post.platform.replace("_", " ")}
                    </span>
                    <Badge variant={post.status === "published" ? "pine" : "neutral"} className="capitalize">
                      {post.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    {post.status !== "published" ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          await updatePlatformPostStatusAction(post.id, "published");
                          router.refresh();
                        }}
                      >
                        Mark published
                      </Button>
                    ) : null}
                  </div>
                </div>
                <p className="font-medium text-foreground">
                  {itemMap.get(post.content_item_id)?.title ?? "Content item"}
                </p>
                {post.caption ? <p className="text-muted-foreground">{post.caption}</p> : null}
                <p className="text-[11px] text-muted-foreground">
                  Planned: {post.planned_publish_at ? formatUtcDate(post.planned_publish_at) : "—"}
                  {post.published_url ? (
                    <>
                      {" · "}
                      <a href={post.published_url} target="_blank" rel="noopener noreferrer" className="text-burgundy underline">
                        Open link
                      </a>
                    </>
                  ) : null}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={handleCreate} className="space-y-3 rounded-[10px] border border-border bg-surface p-5 lg:col-span-5 text-xs">
        <h2 className="font-serif text-xl text-burgundy">Add platform post</h2>
        <div>
          <Label className="text-xs">Content item *</Label>
          <Select required value={contentItemId} onChange={(e) => setContentItemId(e.target.value)} className="mt-1 h-9">
            {items.length === 0 ? <option value="">Create a content item first</option> : null}
            {items.map((i) => (
              <option key={i.id} value={i.id}>
                [{i.brand_identity === "vector_one" ? "V1" : "Personal"}] {i.title}
              </option>
            ))}
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs">Platform</Label>
            <Select value={platform} onChange={(e) => setPlatform(e.target.value as ContentPlatform)} className="mt-1 h-9">
              {PLATFORMS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </Select>
          </div>
          <div>
            <Label className="text-xs">Status</Label>
            <Select value={status} onChange={(e) => setStatus(e.target.value as PlatformPostStatus)} className="mt-1 h-9">
              <option value="draft">Draft</option>
              <option value="scheduled">Scheduled</option>
              <option value="published">Published</option>
            </Select>
          </div>
        </div>
        <div>
          <Label className="text-xs">Account handle / identity</Label>
          <Input value={accountIdentity} onChange={(e) => setAccountIdentity(e.target.value)} placeholder="@vectoroneke" className="mt-1 h-9" />
        </div>
        <div>
          <Label className="text-xs">Caption</Label>
          <Textarea value={caption} onChange={(e) => setCaption(e.target.value)} className="mt-1 min-h-[72px]" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs">Hashtags</Label>
            <Input value={hashtags} onChange={(e) => setHashtags(e.target.value)} className="mt-1 h-9" />
          </div>
          <div>
            <Label className="text-xs">CTA</Label>
            <Input value={cta} onChange={(e) => setCta(e.target.value)} className="mt-1 h-9" />
          </div>
        </div>
        <div>
          <Label className="text-xs">Planned publish date</Label>
          <Input type="datetime-local" value={plannedPublishAt} onChange={(e) => setPlannedPublishAt(e.target.value)} className="mt-1 h-9" />
        </div>
        <div>
          <Label className="text-xs">Published URL (once live)</Label>
          <Input value={publishedUrl} onChange={(e) => setPublishedUrl(e.target.value)} placeholder="https://" className="mt-1 h-9" />
        </div>
        <Button type="submit" size="sm" disabled={busy || items.length === 0}>
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Save distribution record"}
        </Button>
      </form>
    </div>
  );
}

export function MetricEntryForm({
  posts,
}: {
  posts: Array<{ id: string; label: string }>;
}) {
  const router = useRouter();
  const [platformPostId, setPlatformPostId] = React.useState(posts[0]?.id ?? "");
  const [sourceNote, setSourceNote] = React.useState("Platform analytics screenshot / manual check");
  const [views, setViews] = React.useState("");
  const [reach, setReach] = React.useState("");
  const [likes, setLikes] = React.useState("");
  const [comments, setComments] = React.useState("");
  const [shares, setShares] = React.useState("");
  const [saves, setSaves] = React.useState("");
  const [enquiriesAttributed, setEnquiriesAttributed] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const res = await recordContentMetricAction({
      platformPostId,
      sourceNote,
      views,
      reach,
      likes,
      comments,
      shares,
      saves,
      enquiriesAttributed,
    });
    setBusy(false);
    if (res.ok) {
      setViews("");
      setReach("");
      setLikes("");
      setComments("");
      setShares("");
      setSaves("");
      setEnquiriesAttributed("");
      setMsg("Snapshot recorded (blank fields saved as missing / NULL, distinct from 0).");
      router.refresh();
    } else {
      setMsg(res.error ?? "Failed to record.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-[10px] border border-border bg-surface p-5 text-xs">
      <h2 className="font-serif text-xl text-burgundy">Record manual performance snapshot</h2>
      <p className="text-[11px] text-muted-foreground">
        Leave a metric blank if not reported—it is stored as <code>NULL</code> (missing), never
        coerced to zero.
      </p>
      {msg ? <p className="font-medium text-pine-ink">{msg}</p> : null}
      <div>
        <Label className="text-xs">Platform post *</Label>
        <Select required value={platformPostId} onChange={(e) => setPlatformPostId(e.target.value)} className="mt-1 h-9">
          {posts.length === 0 ? <option value="">Add a distribution post first</option> : null}
          {posts.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </Select>
      </div>
      <div>
        <Label className="text-xs">Source note *</Label>
        <Input required value={sourceNote} onChange={(e) => setSourceNote(e.target.value)} className="mt-1 h-9" />
      </div>
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
        {[
          { label: "Views", val: views, set: setViews },
          { label: "Reach", val: reach, set: setReach },
          { label: "Likes", val: likes, set: setLikes },
          { label: "Comments", val: comments, set: setComments },
          { label: "Shares", val: shares, set: setShares },
          { label: "Saves", val: saves, set: setSaves },
          { label: "Enquiries", val: enquiriesAttributed, set: setEnquiriesAttributed },
        ].map((f) => (
          <div key={f.label}>
            <Label className="text-[11px]">{f.label}</Label>
            <Input
              type="number"
              min="0"
              placeholder="—"
              value={f.val}
              onChange={(e) => f.set(e.target.value)}
              className="mt-1 h-8 text-xs tabular-nums"
            />
          </div>
        ))}
      </div>
      <Button type="submit" size="sm" disabled={busy || posts.length === 0}>
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Record snapshot"}
      </Button>
    </form>
  );
}
