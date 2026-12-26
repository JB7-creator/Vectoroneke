"use client";

import * as React from "react";
import Link from "next/link";
import { Eye, Loader2, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { saveInsightAction, setInsightPublishStatusAction } from "@/features/insights/admin-actions";
import type {
  InsightCategoryRow,
  InsightContentBlock,
  InsightPublishStatus,
  InsightRow,
} from "@/types/database";

const STATUS_LIST: InsightPublishStatus[] = ["draft", "in_review", "scheduled", "published", "archived"];

export function InsightEditor({
  initial,
  categories,
}: {
  initial?: InsightRow;
  categories: InsightCategoryRow[];
}) {
  const router = useRouter();
  const [title, setTitle] = React.useState(initial?.title ?? "");
  const [slug, setSlug] = React.useState(initial?.slug ?? "");
  const [summary, setSummary] = React.useState(initial?.summary ?? "");
  const [categoryId, setCategoryId] = React.useState(initial?.category_id ?? categories[0]?.id ?? "");
  const [categoryName, setCategoryName] = React.useState(
    initial?.category_name ?? categories[0]?.name ?? "Operations",
  );
  const [tagsText, setTagsText] = React.useState((initial?.tags ?? []).join(", "));
  const [authorName, setAuthorName] = React.useState(initial?.author_name ?? "Vector One Studio");
  const [authorRole, setAuthorRole] = React.useState(initial?.author_role ?? "Operating note");
  const [editorialNote, setEditorialNote] = React.useState(initial?.editorial_note ?? "");
  const [coverImageUrl, setCoverImageUrl] = React.useState(initial?.cover_image_url ?? "");
  const [coverImageAlt, setCoverImageAlt] = React.useState(initial?.cover_image_alt ?? "");
  const [seoTitle, setSeoTitle] = React.useState(initial?.seo_title ?? "");
  const [seoDescription, setSeoDescription] = React.useState(initial?.seo_description ?? "");
  const [relatedSolutionSlugsText, setRelatedSolutionSlugsText] = React.useState(
    (initial?.related_solution_slugs ?? []).join(", "),
  );
  const [scheduledFor, setScheduledFor] = React.useState(
    initial?.scheduled_for ? initial.scheduled_for.slice(0, 16) : "",
  );
  const [publishStatus, setPublishStatus] = React.useState<InsightPublishStatus>(
    initial?.publish_status ?? "draft",
  );
  const [blocks, setBlocks] = React.useState<
    Array<{ heading: string; paragraphsText: string; bulletsText: string; kind: "editorial" | "factual"; sourceNote: string }>
  >(() =>
    initial && Array.isArray(initial.content_blocks) && initial.content_blocks.length > 0
      ? initial.content_blocks.map((b) => ({
          heading: b.heading,
          paragraphsText: (b.paragraphs ?? []).join("\n\n"),
          bulletsText: (b.bullets ?? []).join("\n"),
          kind: b.kind ?? "editorial",
          sourceNote: b.sourceNote ?? "",
        }))
      : [
          {
            heading: "Overview",
            paragraphsText: "",
            bulletsText: "",
            kind: "editorial",
            sourceNote: "",
          },
        ],
  );
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSave = async (override?: InsightPublishStatus) => {
    setBusy(true);
    setFeedback(null);
    const nextStatus = override ?? publishStatus;

    const contentBlocks: InsightContentBlock[] = blocks
      .filter((b) => b.heading.trim())
      .map((b) => ({
        heading: b.heading.trim(),
        paragraphs: b.paragraphsText
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean),
        bullets: b.bulletsText
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean),
        kind: b.kind,
        sourceNote: b.sourceNote.trim(),
      }));

    const res = await saveInsightAction({
      id: initial?.id,
      title,
      slug,
      summary,
      categoryId,
      categoryName,
      tagsText,
      contentBlocks,
      coverImageUrl,
      coverImageAlt,
      authorName,
      authorRole,
      editorialNote,
      seoTitle,
      seoDescription,
      relatedSolutionSlugsText,
      scheduledFor,
      publishStatus: nextStatus,
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: "err", text: res.error ?? "Failed to save article." });
      return;
    }
    setPublishStatus(nextStatus);
    if (!initial && res.id) {
      router.push(`/admin/insights/${res.id}`);
    } else {
      setFeedback({ type: "ok", text: `Article saved (${nextStatus}).` });
      router.refresh();
    }
  };

  const quickStatus = async (status: InsightPublishStatus) => {
    if (!initial) return;
    setBusy(true);
    const res = await setInsightPublishStatusAction(initial.id, status);
    setBusy(false);
    if (res.ok) {
      setPublishStatus(status);
      setFeedback({ type: "ok", text: `Status updated to ${status.replace("_", " ")}.` });
      router.refresh();
    } else {
      setFeedback({ type: "err", text: res.error ?? "Failed to update status." });
    }
  };

  return (
    <div className="space-y-6">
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

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-border bg-surface px-5 py-3.5">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-burgundy">Status:</span>
          <Select
            aria-label="Article status"
            value={publishStatus}
            onChange={(e) => setPublishStatus(e.target.value as InsightPublishStatus)}
            className="h-9 w-36 text-xs"
          >
            {STATUS_LIST.map((s) => (
              <option key={s} value={s}>{s.replace("_", " ")}</option>
            ))}
          </Select>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {initial ? (
            <Link
              href={`/insights/${initial.slug}`}
              target="_blank"
              className="inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-border-strong px-3 text-xs font-medium text-burgundy hover:bg-cream-deep/40"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              View public page
            </Link>
          ) : null}
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => handleSave()}>
            Save
          </Button>
          <Button type="button" size="sm" disabled={busy} onClick={() => handleSave("published")}>
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Publish"}
          </Button>
          {initial && publishStatus === "published" ? (
            <Button type="button" variant="secondary" size="sm" disabled={busy} onClick={() => quickStatus("draft")}>
              Unpublish
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <section className="space-y-4 rounded-[10px] border border-border bg-surface p-5">
            <h2 className="font-serif text-xl text-burgundy">Article details</h2>
            <div>
              <Label htmlFor="in-title" className="text-xs">Title *</Label>
              <Input id="in-title" value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 h-10" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="in-slug" className="text-xs">URL slug</Label>
                <Input id="in-slug" value={slug} onChange={(e) => setSlug(e.target.value)} className="mt-1 h-10 font-mono text-xs" />
              </div>
              <div>
                <Label htmlFor="in-cat" className="text-xs">Category</Label>
                <Select
                  id="in-cat"
                  value={categoryId}
                  onChange={(e) => {
                    setCategoryId(e.target.value);
                    const found = categories.find((c) => c.id === e.target.value);
                    if (found) setCategoryName(found.name);
                  }}
                  className="mt-1 h-10"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                  {categories.length === 0 ? <option value="">Operations</option> : null}
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="in-sum" className="text-xs">Summary *</Label>
              <Textarea id="in-sum" value={summary} onChange={(e) => setSummary(e.target.value)} className="mt-1 min-h-[76px]" />
            </div>
          </section>

          <section className="space-y-4 rounded-[10px] border border-border bg-surface p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl text-burgundy">Structured content blocks</h2>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setBlocks((prev) => [
                    ...prev,
                    { heading: "", paragraphsText: "", bulletsText: "", kind: "editorial", sourceNote: "" },
                  ])
                }
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add section
              </Button>
            </div>

            {blocks.map((block, idx) => (
              <div key={idx} className="space-y-3 rounded-[8px] border border-border bg-cream/55 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-pine-ink">Section {idx + 1}</span>
                  {blocks.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => setBlocks((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Remove section"
                      className="text-xs text-muted-foreground hover:text-status-danger-fg"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <Label className="text-xs">Heading</Label>
                    <Input
                      value={block.heading}
                      onChange={(e) =>
                        setBlocks((prev) => prev.map((b, i) => (i === idx ? { ...b, heading: e.target.value } : b)))
                      }
                      className="mt-1 h-9"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Claim type</Label>
                    <Select
                      value={block.kind}
                      onChange={(e) =>
                        setBlocks((prev) =>
                          prev.map((b, i) => (i === idx ? { ...b, kind: e.target.value as "editorial" | "factual" } : b)),
                        )
                      }
                      className="mt-1 h-9 text-xs"
                    >
                      <option value="editorial">Editorial / opinion</option>
                      <option value="factual">Factual claim (sourced)</option>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label className="text-xs">Paragraphs (blank line between paragraphs)</Label>
                  <Textarea
                    value={block.paragraphsText}
                    onChange={(e) =>
                      setBlocks((prev) => prev.map((b, i) => (i === idx ? { ...b, paragraphsText: e.target.value } : b)))
                    }
                    className="mt-1 min-h-[110px]"
                  />
                </div>
                <div>
                  <Label className="text-xs">Bullet list items (optional, one per line)</Label>
                  <Textarea
                    value={block.bulletsText}
                    onChange={(e) =>
                      setBlocks((prev) => prev.map((b, i) => (i === idx ? { ...b, bulletsText: e.target.value } : b)))
                    }
                    className="mt-1 min-h-[70px]"
                  />
                </div>
                {block.kind === "factual" ? (
                  <div>
                    <Label className="text-xs">Source citation (required for external claims)</Label>
                    <Input
                      value={block.sourceNote}
                      onChange={(e) =>
                        setBlocks((prev) => prev.map((b, i) => (i === idx ? { ...b, sourceNote: e.target.value } : b)))
                      }
                      placeholder="Source title, URL, and date checked"
                      className="mt-1 h-9"
                    />
                  </div>
                ) : null}
              </div>
            ))}
          </section>
        </div>

        <aside className="space-y-5 lg:col-span-4">
          <section className="space-y-3 rounded-[10px] border border-border bg-surface p-5">
            <h2 className="font-serif text-xl text-burgundy">Author &amp; metadata</h2>
            <div>
              <Label htmlFor="in-author" className="text-xs">Author</Label>
              <Input id="in-author" value={authorName} onChange={(e) => setAuthorName(e.target.value)} className="mt-1 h-9" />
            </div>
            <div>
              <Label htmlFor="in-role" className="text-xs">Author role</Label>
              <Input id="in-role" value={authorRole} onChange={(e) => setAuthorRole(e.target.value)} className="mt-1 h-9" />
            </div>
            <div>
              <Label htmlFor="in-tags" className="text-xs">Tags (comma-separated)</Label>
              <Input id="in-tags" value={tagsText} onChange={(e) => setTagsText(e.target.value)} className="mt-1 h-9" />
            </div>
            <div>
              <Label htmlFor="in-cover" className="text-xs">Cover image URL</Label>
              <Input id="in-cover" value={coverImageUrl} onChange={(e) => setCoverImageUrl(e.target.value)} className="mt-1 h-9" />
              {coverImageUrl ? (
                <div className="mt-2 overflow-hidden rounded-[8px] border border-border bg-espresso">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverImageUrl}
                    alt={coverImageAlt || title || "Article cover preview"}
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
              ) : null}
            </div>
            <div>
              <Label htmlFor="in-alt" className="text-xs">Cover alt text</Label>
              <Input id="in-alt" value={coverImageAlt} onChange={(e) => setCoverImageAlt(e.target.value)} className="mt-1 h-9" />
            </div>
            <div>
              <Label htmlFor="in-note" className="text-xs">Editorial integrity note</Label>
              <Textarea id="in-note" value={editorialNote} onChange={(e) => setEditorialNote(e.target.value)} className="mt-1 min-h-[68px]" />
            </div>
            <div>
              <Label htmlFor="in-rel" className="text-xs">Related solution slug</Label>
              <Input id="in-rel" value={relatedSolutionSlugsText} onChange={(e) => setRelatedSolutionSlugsText(e.target.value)} className="mt-1 h-9 font-mono text-xs" />
            </div>
            <div>
              <Label htmlFor="in-sched" className="text-xs">Scheduled publish date (optional)</Label>
              <Input id="in-sched" type="datetime-local" value={scheduledFor} onChange={(e) => setScheduledFor(e.target.value)} className="mt-1 h-9" />
            </div>
          </section>

          <section className="space-y-3 rounded-[10px] border border-border bg-surface p-5">
            <h2 className="font-serif text-xl text-burgundy">SEO metadata</h2>
            <div>
              <Label htmlFor="in-seo-t" className="text-xs">SEO title</Label>
              <Input id="in-seo-t" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} className="mt-1 h-9" />
            </div>
            <div>
              <Label htmlFor="in-seo-d" className="text-xs">SEO description</Label>
              <Textarea id="in-seo-d" value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} className="mt-1 min-h-[72px]" />
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
