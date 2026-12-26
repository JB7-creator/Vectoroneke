"use client";

import * as React from "react";
import Link from "next/link";
import { Eye, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { saveProjectAction, setProjectPublishStatusAction } from "@/features/projects/admin-actions";
import { PROJECT_STATUSES } from "@/features/projects/types";
import type {
  ProjectImplementationStatus,
  ProjectPublishStatus,
  ProjectRow,
  TruthfulnessClassification,
} from "@/types/database";

export function ProjectEditor({
  initial,
  mediaAssets = [],
}: {
  initial?: ProjectRow;
  mediaAssets?: Array<{ id: string; title: string | null; original_filename: string; publicUrl: string }>;
}) {
  const router = useRouter();
  const [title, setTitle] = React.useState(initial?.title ?? "");
  const [slug, setSlug] = React.useState(initial?.slug ?? "");
  const [shortProblem, setShortProblem] = React.useState(initial?.short_problem ?? "");
  const [intendedContext, setIntendedContext] = React.useState(initial?.intended_context ?? "");
  const [problemCategory, setProblemCategory] = React.useState(initial?.problem_category ?? "Operations");
  const [solutionType, setSolutionType] = React.useState(initial?.solution_type ?? "Web Application");
  const [implementationStatus, setImplementationStatus] = React.useState<ProjectImplementationStatus>(
    initial?.implementation_status ?? "Concept",
  );
  const [truthfulnessClassification, setTruthfulnessClassification] =
    React.useState<TruthfulnessClassification>(
      initial?.truthfulness_classification ?? "illustrative_concept",
    );
  const [statusNote, setStatusNote] = React.useState(initial?.status_note ?? "");
  const [summary, setSummary] = React.useState(initial?.summary ?? "");
  const [sampleDataLabel, setSampleDataLabel] = React.useState(initial?.sample_data_label ?? "");
  const [whoExperiencesIt, setWhoExperiencesIt] = React.useState(initial?.who_experiences_it ?? "");
  const [existingSituation, setExistingSituation] = React.useState(initial?.existing_situation ?? "");
  const [proposedApproachText, setProposedApproachText] = React.useState(
    (initial?.proposed_approach ?? []).join("\n"),
  );
  const [boundariesText, setBoundariesText] = React.useState(
    (initial?.boundaries ?? []).join("\n"),
  );
  const [notYetImplementedText, setNotYetImplementedText] = React.useState(
    (initial?.not_yet_implemented ?? []).join("\n"),
  );
  const [validationChecklistText, setValidationChecklistText] = React.useState(
    (initial?.validation_checklist ?? []).join("\n"),
  );
  const [technologiesText, setTechnologiesText] = React.useState(
    (initial?.technologies ?? []).join(", "),
  );
  const [tagsText, setTagsText] = React.useState((initial?.tags ?? []).join(", "));
  const [demoUrl, setDemoUrl] = React.useState(initial?.demo_url ?? "");
  const [coverMediaId, setCoverMediaId] = React.useState(initial?.cover_media_id ?? "");
  const [coverImageUrl, setCoverImageUrl] = React.useState(initial?.cover_image_url ?? "");
  const [coverImageAlt, setCoverImageAlt] = React.useState(initial?.cover_image_alt ?? "");
  const [publishStatus, setPublishStatus] = React.useState<ProjectPublishStatus>(
    initial?.publish_status ?? "draft",
  );
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSave = async (overrideStatus?: ProjectPublishStatus) => {
    setBusy(true);
    setFeedback(null);
    const statusToSave = overrideStatus ?? publishStatus;
    const res = await saveProjectAction({
      id: initial?.id,
      title,
      slug,
      shortProblem,
      intendedContext,
      problemCategory,
      solutionType,
      implementationStatus,
      truthfulnessClassification,
      statusNote,
      summary,
      sampleDataLabel,
      whoExperiencesIt,
      existingSituation,
      proposedApproachText,
      boundariesText,
      notYetImplementedText,
      technologiesText,
      tagsText,
      validationChecklistText,
      demoUrl,
      coverMediaId,
      coverImageUrl,
      coverImageAlt,
      publishStatus: statusToSave,
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: "err", text: res.error ?? "Failed to save project." });
      return;
    }
    setPublishStatus(statusToSave);
    if (!initial && res.id) {
      router.push(`/admin/projects/${res.id}`);
    } else {
      setFeedback({ type: "ok", text: `Saved (${statusToSave}).` });
      router.refresh();
    }
  };

  const handleQuickStatus = async (next: ProjectPublishStatus) => {
    if (!initial) return;
    setBusy(true);
    const res = await setProjectPublishStatusAction(initial.id, next);
    setBusy(false);
    if (res.ok) {
      setPublishStatus(next);
      setFeedback({ type: "ok", text: `Project status changed to ${next}.` });
      router.refresh();
    } else {
      setFeedback({ type: "err", text: res.error ?? "Status update failed." });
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
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-burgundy">Publishing state:</span>
          <span className="rounded-full bg-cream-deep px-2.5 py-0.5 font-medium capitalize text-foreground">
            {publishStatus}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {initial ? (
            <Link
              href={`/solutions/${initial.slug}`}
              target="_blank"
              className="inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-border-strong px-3 text-xs font-medium text-burgundy hover:bg-cream-deep/40"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              View public page
            </Link>
          ) : null}
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => handleSave("draft")}>
            Save draft
          </Button>
          <Button type="button" size="sm" disabled={busy} onClick={() => handleSave("published")}>
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Publish"}
          </Button>
          {initial && publishStatus === "published" ? (
            <Button type="button" variant="secondary" size="sm" disabled={busy} onClick={() => handleQuickStatus("draft")}>
              Unpublish
            </Button>
          ) : null}
          {initial && publishStatus !== "archived" ? (
            <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => handleQuickStatus("archived")}>
              Archive
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <section className="space-y-4 rounded-[10px] border border-border bg-surface p-5">
            <h2 className="font-serif text-xl text-burgundy">Core details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="pr-title" className="text-xs">Project title *</Label>
                <Input id="pr-title" value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 h-10" />
              </div>
              <div>
                <Label htmlFor="pr-slug" className="text-xs">URL slug (auto if blank)</Label>
                <Input id="pr-slug" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="unified-enquiry-intake" className="mt-1 h-10 font-mono text-xs" />
              </div>
              <div>
                <Label htmlFor="pr-cat" className="text-xs">Category *</Label>
                <Input id="pr-cat" value={problemCategory} onChange={(e) => setProblemCategory(e.target.value)} className="mt-1 h-10" />
              </div>
            </div>
            <div>
              <Label htmlFor="pr-prob" className="text-xs">Business problem *</Label>
              <Textarea id="pr-prob" value={shortProblem} onChange={(e) => setShortProblem(e.target.value)} className="mt-1 min-h-[76px]" />
            </div>
            <div>
              <Label htmlFor="pr-sum" className="text-xs">Solution summary</Label>
              <Textarea id="pr-sum" value={summary} onChange={(e) => setSummary(e.target.value)} className="mt-1 min-h-[76px]" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="pr-who" className="text-xs">Who experiences it</Label>
                <Textarea id="pr-who" value={whoExperiencesIt} onChange={(e) => setWhoExperiencesIt(e.target.value)} className="mt-1 min-h-[72px]" />
              </div>
              <div>
                <Label htmlFor="pr-ctx" className="text-xs">Intended context</Label>
                <Textarea id="pr-ctx" value={intendedContext} onChange={(e) => setIntendedContext(e.target.value)} className="mt-1 min-h-[72px]" />
              </div>
            </div>
            <div>
              <Label htmlFor="pr-exist" className="text-xs">Existing situation</Label>
              <Textarea id="pr-exist" value={existingSituation} onChange={(e) => setExistingSituation(e.target.value)} className="mt-1 min-h-[76px]" />
            </div>
          </section>

          <section className="space-y-4 rounded-[10px] border border-border bg-surface p-5">
            <h2 className="font-serif text-xl text-burgundy">Approach, boundaries &amp; validation (one item per line)</h2>
            <div>
              <Label htmlFor="pr-approach" className="text-xs">Proposed approach</Label>
              <Textarea id="pr-approach" value={proposedApproachText} onChange={(e) => setProposedApproachText(e.target.value)} className="mt-1 min-h-[90px]" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="pr-bound" className="text-xs">Features &amp; boundaries</Label>
                <Textarea id="pr-bound" value={boundariesText} onChange={(e) => setBoundariesText(e.target.value)} className="mt-1 min-h-[84px]" />
              </div>
              <div>
                <Label htmlFor="pr-notyet" className="text-xs">Not yet implemented</Label>
                <Textarea id="pr-notyet" value={notYetImplementedText} onChange={(e) => setNotYetImplementedText(e.target.value)} className="mt-1 min-h-[84px]" />
              </div>
            </div>
            <div>
              <Label htmlFor="pr-val" className="text-xs">Validation checklist before deployment</Label>
              <Textarea id="pr-val" value={validationChecklistText} onChange={(e) => setValidationChecklistText(e.target.value)} className="mt-1 min-h-[84px]" />
            </div>
          </section>
        </div>

        <aside className="space-y-5 lg:col-span-4">
          <section className="space-y-4 rounded-[10px] border border-border bg-surface p-5">
            <h2 className="font-serif text-xl text-burgundy">Honest status &amp; classification</h2>
            <div>
              <Label htmlFor="pr-impl" className="text-xs">Implementation status</Label>
              <Select
                id="pr-impl"
                value={implementationStatus}
                onChange={(e) => setImplementationStatus(e.target.value as ProjectImplementationStatus)}
                className="mt-1 h-10"
              >
                {PROJECT_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="pr-truth" className="text-xs">Truthfulness classification</Label>
              <Select
                id="pr-truth"
                value={truthfulnessClassification}
                onChange={(e) => setTruthfulnessClassification(e.target.value as TruthfulnessClassification)}
                className="mt-1 h-10"
              >
                <option value="illustrative_concept">Illustrative concept</option>
                <option value="internal_demonstration">Internal demonstration</option>
                <option value="client_implementation">Actual client implementation</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="pr-type" className="text-xs">Solution type</Label>
              <Input id="pr-type" value={solutionType} onChange={(e) => setSolutionType(e.target.value)} className="mt-1 h-10" />
            </div>
            <div>
              <Label htmlFor="pr-stnote" className="text-xs">Status note</Label>
              <Textarea id="pr-stnote" value={statusNote} onChange={(e) => setStatusNote(e.target.value)} className="mt-1 min-h-[68px]" />
            </div>
            <div>
              <Label htmlFor="pr-sample" className="text-xs">Sample data label</Label>
              <Input id="pr-sample" value={sampleDataLabel} onChange={(e) => setSampleDataLabel(e.target.value)} className="mt-1 h-10" />
            </div>
          </section>

          <section className="space-y-4 rounded-[10px] border border-border bg-surface p-5">
            <h2 className="font-serif text-xl text-burgundy">Media &amp; metadata</h2>
            {mediaAssets.length > 0 ? (
              <div>
                <Label htmlFor="pr-media" className="text-xs">Pick from Media Library</Label>
                <Select
                  id="pr-media"
                  value={coverMediaId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setCoverMediaId(id);
                    const found = mediaAssets.find((m) => m.id === id);
                    if (found) setCoverImageUrl(found.publicUrl);
                  }}
                  className="mt-1 h-10"
                >
                  <option value="">Manual URL / default</option>
                  {mediaAssets.map((m) => (
                    <option key={m.id} value={m.id}>{m.title || m.original_filename}</option>
                  ))}
                </Select>
              </div>
            ) : null}
            <div>
              <Label htmlFor="pr-cover" className="text-xs">Cover image URL</Label>
              <Input id="pr-cover" value={coverImageUrl} onChange={(e) => setCoverImageUrl(e.target.value)} placeholder="/images/solution-operations.jpg" className="mt-1 h-10" />
              {coverImageUrl ? (
                <div className="mt-2.5 overflow-hidden rounded-[8px] border border-border bg-espresso">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverImageUrl}
                    alt={coverImageAlt || title || "Project cover preview"}
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
              ) : null}
            </div>
            <div>
              <Label htmlFor="pr-alt" className="text-xs">Cover alt text</Label>
              <Input id="pr-alt" value={coverImageAlt} onChange={(e) => setCoverImageAlt(e.target.value)} className="mt-1 h-10" />
            </div>
            <div>
              <Label htmlFor="pr-demo" className="text-xs">Demo URL (optional)</Label>
              <Input id="pr-demo" value={demoUrl} onChange={(e) => setDemoUrl(e.target.value)} placeholder="https://" className="mt-1 h-10" />
            </div>
            <div>
              <Label htmlFor="pr-tech" className="text-xs">Technologies (comma-separated)</Label>
              <Input id="pr-tech" value={technologiesText} onChange={(e) => setTechnologiesText(e.target.value)} className="mt-1 h-10" />
            </div>
            <div>
              <Label htmlFor="pr-tags" className="text-xs">Tags (comma-separated)</Label>
              <Input id="pr-tags" value={tagsText} onChange={(e) => setTagsText(e.target.value)} className="mt-1 h-10" />
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
