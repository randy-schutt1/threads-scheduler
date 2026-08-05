import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import {
  findDuePosts,
  getThreadsAccount,
  markFailed,
  markPublished,
  updateAccountToken,
} from "@/lib/posts";
import { publishTextPost, refreshLongLivedToken } from "@/lib/threads";
import { writeAudit } from "@/lib/audit-log";
import { logError } from "@/lib/error-log";

// Hit by an external cron pinger (e.g. cron-job.org) every few minutes.
// Protected by a secret header, not the passphrase session cookie, since the
// pinger has no browser session. See README for setup.

function isAuthorized(request: NextRequest): boolean {
  const expected = process.env.CRON_SECRET;
  if (!expected) return false;
  const provided = request.headers.get("x-cron-secret") ?? "";
  const bufA = Buffer.from(provided);
  const bufB = Buffer.from(expected);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

// Refresh the long-lived token when it's within 7 days of expiring.
// Meta's th_refresh_token requires the token be at least 24h old and not yet expired.
const REFRESH_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

async function maybeRefreshToken() {
  const account = await getThreadsAccount();
  if (!account) return;

  const expiresAt = new Date(account.token_expires_at).getTime();
  if (expiresAt - Date.now() > REFRESH_WINDOW_MS) return;

  try {
    const refreshed = await refreshLongLivedToken(account.access_token);
    const newExpiresAt = new Date(Date.now() + refreshed.expires_in * 1000).toISOString();
    await updateAccountToken(account.id, refreshed.access_token, newExpiresAt);
    await writeAudit({
      action: "config_change",
      entityType: "threads_account",
      entityId: account.id,
      newValue: { token_refreshed: true },
    });
  } catch (err) {
    await logError({
      errorMessage: err instanceof Error ? err.message : String(err),
      route: "cron:refresh-token",
    });
  }
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await maybeRefreshToken();

  const account = await getThreadsAccount();
  if (!account) {
    return NextResponse.json({ published: 0, failed: 0, note: "No Threads account connected" });
  }

  const duePosts = await findDuePosts();
  let published = 0;
  let failed = 0;

  for (const post of duePosts) {
    try {
      const { threadsPostId } = await publishTextPost({
        threadsUserId: account.threads_user_id,
        accessToken: account.access_token,
        text: post.body_text,
      });
      await markPublished(post.id, threadsPostId);
      await writeAudit({
        action: "publish",
        entityType: "scheduled_post",
        entityId: post.id,
        newValue: { threads_post_id: threadsPostId },
      });
      published += 1;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      await markFailed(post.id, message);
      await logError({
        errorMessage: message,
        route: "cron:publish",
        requestId: post.id,
      });
      failed += 1;
    }
  }

  return NextResponse.json({ published, failed, checked: duePosts.length });
}

// Allow GET too so the pinger can use a simple GET check if the provider doesn't support POST + headers easily.
export const GET = POST;
