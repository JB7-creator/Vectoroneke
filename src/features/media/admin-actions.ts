"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { MediaAssetKind, MediaVisibility } from "@/types/database";

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/webm",
  "application/pdf",
]);

const MAX_PUBLIC_BYTES = 15 * 1024 * 1024;
const MAX_PRIVATE_BYTES = 25 * 1024 * 1024;

export async function uploadMediaAssetAction(formData: FormData): Promise<{ ok: boolean; error?: string }> {
  const admin = await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { ok: false, error: "Please select a file." };
  }
  if (!ALLOWED_MIME.has(file.type)) {
    return { ok: false, error: `Unsupported file type: ${file.type || "unknown"}.` };
  }

  const visibility = (String(formData.get("visibility") ?? "public") === "private"
    ? "private"
    : "public") as MediaVisibility;
  const maxBytes = visibility === "private" ? MAX_PRIVATE_BYTES : MAX_PUBLIC_BYTES;
  if (file.size > maxBytes) {
    return { ok: false, error: `File exceeds limit (${Math.round(maxBytes / 1024 / 1024)} MB).` };
  }

  const assetKind = String(formData.get("assetKind") ?? "supporting_image") as MediaAssetKind;
  const altText = String(formData.get("altText") ?? "").trim().slice(0, 500);
  const title = String(formData.get("title") ?? "").trim().slice(0, 180) || file.name.slice(0, 180);

  const ext = (file.name.split(".").pop() ?? "bin").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8);
  const safePath = `${assetKind}/${crypto.randomUUID()}.${ext || "bin"}`;
  const bucket = visibility === "private" ? "vector-one-private" : "vector-one-media";

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase not configured." };

  const bytes = new Uint8Array(await file.arrayBuffer());
  const { error: uploadError } = await supabase.storage.from(bucket).upload(safePath, bytes, {
    contentType: file.type,
    upsert: false,
  });

  if (uploadError) {
    return { ok: false, error: `Storage upload failed: ${uploadError.message}` };
  }

  const { error: dbError } = await supabase.from("media_assets").insert({
    storage_bucket: bucket,
    storage_path: safePath,
    original_filename: file.name.slice(0, 255),
    mime_type: file.type,
    byte_size: file.size,
    title,
    alt_text: altText,
    asset_kind: assetKind,
    visibility,
    uploaded_by: admin.userId,
  });

  if (dbError) {
    await supabase.storage.from(bucket).remove([safePath]);
    return { ok: false, error: "Could not save media metadata." };
  }

  revalidatePath("/admin/media");
  return { ok: true };
}

export async function deleteMediaAssetAction(assetId: string): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();
  if (!z.string().uuid().safeParse(assetId).success) return { ok: false, error: "Invalid asset ID." };

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase not configured." };

  const { data: usageCount } = await supabase.rpc("media_asset_usage_count", {
    p_asset_id: assetId,
  });

  if ((usageCount ?? 0) > 0) {
    return {
      ok: false,
      error: `Cannot delete: asset is referenced by ${usageCount} active record(s). Unlink it first.`,
    };
  }

  const { data: asset } = await supabase
    .from("media_assets")
    .select("storage_bucket, storage_path")
    .eq("id", assetId)
    .maybeSingle();

  if (!asset) return { ok: false, error: "Asset not found." };

  await supabase.storage.from(asset.storage_bucket).remove([asset.storage_path]);
  const { error } = await supabase.from("media_assets").delete().eq("id", assetId);
  if (error) return { ok: false, error: "Could not delete asset record." };

  revalidatePath("/admin/media");
  return { ok: true };
}
