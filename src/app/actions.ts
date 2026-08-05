"use server";

import { revalidatePath } from "next/cache";
import { createPost, deletePost, updatePost } from "@/lib/posts";
import { writeAudit } from "@/lib/audit-log";

const THREADS_MAX_CHARS = 500;

export async function createPostAction(formData: FormData) {
  const bodyText = String(formData.get("bodyText") ?? "").trim();
  const scheduledAtRaw = String(formData.get("scheduledAt") ?? "").trim();
  const intent = String(formData.get("intent") ?? "draft"); // "draft" | "schedule"

  if (!bodyText) throw new Error("Post text is required");
  if (bodyText.length > THREADS_MAX_CHARS) {
    throw new Error(`Post exceeds ${THREADS_MAX_CHARS} characters`);
  }
  if (intent === "schedule" && !scheduledAtRaw) {
    throw new Error("Scheduled time is required to queue a post");
  }

  const scheduledAt = scheduledAtRaw ? new Date(scheduledAtRaw).toISOString() : null;
  const status = intent === "schedule" ? "queued" : "draft";

  const post = await createPost({ bodyText, scheduledAt, status });
  await writeAudit({ action: "create", entityType: "scheduled_post", entityId: post.id });

  revalidatePath("/");
}

export async function updatePostAction(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const bodyText = String(formData.get("bodyText") ?? "").trim();
  const scheduledAtRaw = String(formData.get("scheduledAt") ?? "").trim();
  const intent = String(formData.get("intent") ?? "draft");

  if (!id) throw new Error("Missing post id");
  if (!bodyText) throw new Error("Post text is required");
  if (bodyText.length > THREADS_MAX_CHARS) {
    throw new Error(`Post exceeds ${THREADS_MAX_CHARS} characters`);
  }

  const scheduledAt = scheduledAtRaw ? new Date(scheduledAtRaw).toISOString() : null;
  const status = intent === "schedule" ? "queued" : "draft";

  await updatePost(id, { body_text: bodyText, scheduled_at: scheduledAt, status });
  await writeAudit({ action: "update", entityType: "scheduled_post", entityId: id });

  revalidatePath("/");
}

export async function deletePostAction(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("Missing post id");

  await deletePost(id);
  await writeAudit({ action: "delete", entityType: "scheduled_post", entityId: id });

  revalidatePath("/");
}
