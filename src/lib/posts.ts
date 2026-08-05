import "server-only";
import { supabase } from "./supabase";

export type PostStatus = "draft" | "queued" | "published" | "failed";

export interface ScheduledPost {
  id: string;
  body_text: string;
  scheduled_at: string | null;
  status: PostStatus;
  published_at: string | null;
  threads_post_id: string | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export async function listPosts(statuses: PostStatus[]): Promise<ScheduledPost[]> {
  const { data, error } = await supabase
    .from("scheduled_post")
    .select("*")
    .in("status", statuses)
    .order("scheduled_at", { ascending: true, nullsFirst: false });
  if (error) throw new Error(`listPosts failed: ${error.message}`);
  return data ?? [];
}

export async function createPost(params: {
  bodyText: string;
  scheduledAt: string | null;
  status: "draft" | "queued";
}): Promise<ScheduledPost> {
  const { data, error } = await supabase
    .from("scheduled_post")
    .insert({
      body_text: params.bodyText,
      scheduled_at: params.scheduledAt,
      status: params.status,
    })
    .select()
    .single();
  if (error) throw new Error(`createPost failed: ${error.message}`);
  return data;
}

export async function updatePost(
  id: string,
  updates: Partial<Pick<ScheduledPost, "body_text" | "scheduled_at" | "status">>
): Promise<void> {
  const { error } = await supabase.from("scheduled_post").update(updates).eq("id", id);
  if (error) throw new Error(`updatePost failed: ${error.message}`);
}

export async function deletePost(id: string): Promise<void> {
  const { error } = await supabase.from("scheduled_post").delete().eq("id", id);
  if (error) throw new Error(`deletePost failed: ${error.message}`);
}

export async function findDuePosts(): Promise<ScheduledPost[]> {
  const { data, error } = await supabase
    .from("scheduled_post")
    .select("*")
    .eq("status", "queued")
    .lte("scheduled_at", new Date().toISOString());
  if (error) throw new Error(`findDuePosts failed: ${error.message}`);
  return data ?? [];
}

export async function markPublished(id: string, threadsPostId: string): Promise<void> {
  const { error } = await supabase
    .from("scheduled_post")
    .update({
      status: "published",
      threads_post_id: threadsPostId,
      published_at: new Date().toISOString(),
      error_message: null,
    })
    .eq("id", id);
  if (error) throw new Error(`markPublished failed: ${error.message}`);
}

export async function markFailed(id: string, errorMessage: string): Promise<void> {
  const { error } = await supabase
    .from("scheduled_post")
    .update({ status: "failed", error_message: errorMessage })
    .eq("id", id);
  if (error) throw new Error(`markFailed failed: ${error.message}`);
}

export interface ThreadsAccount {
  id: string;
  threads_user_id: string;
  access_token: string;
  token_expires_at: string;
}

export async function getThreadsAccount(): Promise<ThreadsAccount | null> {
  const { data, error } = await supabase
    .from("threads_account")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(`getThreadsAccount failed: ${error.message}`);
  return data;
}

export async function upsertThreadsAccount(params: {
  threadsUserId: string;
  accessToken: string;
  tokenExpiresAt: string;
}): Promise<void> {
  const { error } = await supabase.from("threads_account").upsert(
    {
      threads_user_id: params.threadsUserId,
      access_token: params.accessToken,
      token_expires_at: params.tokenExpiresAt,
    },
    { onConflict: "threads_user_id" }
  );
  if (error) throw new Error(`upsertThreadsAccount failed: ${error.message}`);
}

export async function updateAccountToken(
  id: string,
  accessToken: string,
  tokenExpiresAt: string
): Promise<void> {
  const { error } = await supabase
    .from("threads_account")
    .update({ access_token: accessToken, token_expires_at: tokenExpiresAt })
    .eq("id", id);
  if (error) throw new Error(`updateAccountToken failed: ${error.message}`);
}
