"use client";

import * as React from "react";
import { Loader2, Trash2, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/admin/admin-primitives";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { deleteMediaAssetAction, uploadMediaAssetAction } from "@/features/media/admin-actions";
import type { MediaAssetRow } from "@/types/database";

export interface EnrichedMediaAsset extends MediaAssetRow {
  previewUrl: string | null;
}

export function MediaLibraryClient({ assets }: { assets: EnrichedMediaAsset[] }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [pendingDelete, setPendingDelete] = React.useState<EnrichedMediaAsset | null>(null);

  const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setBusy(true);
    setMsg(null);
    const res = await uploadMediaAssetAction(fd);
    setBusy(false);
    if (res.ok) {
      form.reset();
      setMsg({ type: "ok", text: "Asset uploaded and registered." });
      router.refresh();
    } else {
      setMsg({ type: "err", text: res.error ?? "Upload failed." });
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setBusy(true);
    const res = await deleteMediaAssetAction(pendingDelete.id);
    setBusy(false);
    setPendingDelete(null);
    if (res.ok) {
      setMsg({ type: "ok", text: "Asset removed." });
      router.refresh();
    } else {
      setMsg({ type: "err", text: res.error ?? "Could not delete asset." });
    }
  };

  return (
    <div className="space-y-6">
      {msg ? (
        <p
          role="status"
          className={
            msg.type === "ok"
              ? "rounded-[8px] border border-pine-ink/25 bg-status-success-bg px-4 py-2.5 text-xs font-medium text-status-success-fg"
              : "rounded-[8px] border border-[#dfb6b6] bg-status-danger-bg px-4 py-2.5 text-xs font-medium text-status-danger-fg"
          }
        >
          {msg.text}
        </p>
      ) : null}

      <form onSubmit={handleUpload} className="grid gap-3 rounded-[10px] border border-border bg-surface p-5 sm:grid-cols-12 sm:items-end text-xs">
        <div className="sm:col-span-3">
          <Label htmlFor="m-file" className="text-xs">File (max 15MB public / 25MB private)</Label>
          <Input id="m-file" name="file" type="file" required accept="image/*,video/mp4,video/webm,application/pdf" className="mt-1 h-10 pt-2 text-xs" />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="m-title" className="text-xs">Title</Label>
          <Input id="m-title" name="title" placeholder="Friendly label" className="mt-1 h-10" />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="m-alt" className="text-xs">Alt text</Label>
          <Input id="m-alt" name="altText" placeholder="Accessible description" className="mt-1 h-10" />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="m-kind" className="text-xs">Category</Label>
          <Select id="m-kind" name="assetKind" defaultValue="project_image" className="mt-1 h-10">
            <option value="project_image">Project image</option>
            <option value="article_cover">Article cover</option>
            <option value="content_video">Content video</option>
            <option value="content_thumbnail">Thumbnail</option>
            <option value="brand_asset">Brand asset</option>
            <option value="supporting_image">Supporting image</option>
            <option value="internal_file">Internal file</option>
          </Select>
        </div>
        <div className="sm:col-span-1">
          <Label htmlFor="m-vis" className="text-xs">Access</Label>
          <Select id="m-vis" name="visibility" defaultValue="public" className="mt-1 h-10">
            <option value="public">Public</option>
            <option value="private">Private</option>
          </Select>
        </div>
        <div className="sm:col-span-2">
          <Button type="submit" disabled={busy} className="w-full h-10">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : (
              <>
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                Upload
              </>
            )}
          </Button>
        </div>
      </form>

      {assets.length === 0 ? (
        <p className="rounded-[10px] border border-dashed border-border-strong bg-surface p-10 text-center text-xs text-muted-foreground">
          No uploaded media assets yet. Upload images, thumbnails, videos, or internal files above.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {assets.map((asset) => (
            <article key={asset.id} className="flex flex-col overflow-hidden rounded-[10px] border border-border bg-surface text-xs">
              <div className="relative flex aspect-[16/10] items-center justify-center bg-cream-deep/50 overflow-hidden">
                {asset.previewUrl && asset.mime_type.startsWith("image/") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={asset.previewUrl}
                    alt={asset.alt_text || asset.original_filename}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="font-mono text-[10px] uppercase text-muted-foreground">
                    {asset.mime_type}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col justify-between p-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={asset.visibility === "private" ? "danger" : "pine"} className="text-[10px] capitalize">
                      {asset.visibility}
                    </Badge>
                    <span className="text-[10px] tabular-nums text-muted-foreground">
                      {Math.round(asset.byte_size / 1024)} KB
                    </span>
                  </div>
                  <p className="mt-2 truncate font-medium text-burgundy">{asset.title || asset.original_filename}</p>
                  <p className="mt-0.5 truncate text-[10.5px] text-muted-foreground">
                    {asset.alt_text || "No alt text"}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-border pt-2">
                  <span className="text-[10px] capitalize text-muted-foreground">
                    {asset.asset_kind.replace(/_/g, " ")}
                  </span>
                  <button
                    type="button"
                    aria-label={`Delete ${asset.original_filename}`}
                    onClick={() => setPendingDelete(asset)}
                    className="text-muted-foreground hover:text-status-danger-fg cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(v) => (!v ? setPendingDelete(null) : undefined)}
        title="Delete media asset?"
        description="The server checks whether this file is referenced by any project, article, or content item and blocks deletion if still in use."
        confirmLabel="Delete asset"
        destructive
        busy={busy}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
