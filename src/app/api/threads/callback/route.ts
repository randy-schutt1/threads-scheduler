import { NextRequest, NextResponse } from "next/server";
import { exchangeCodeForShortLivedToken, exchangeForLongLivedToken } from "@/lib/threads";
import { upsertThreadsAccount } from "@/lib/posts";
import { writeAudit } from "@/lib/audit-log";
import { logError } from "@/lib/error-log";

const STATE_COOKIE = "ts_oauth_state";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const expectedState = request.cookies.get(STATE_COOKIE)?.value;

  if (!code || !state || !expectedState || state !== expectedState) {
    return NextResponse.json({ error: "Invalid OAuth state or missing code" }, { status: 400 });
  }

  try {
    const shortLived = await exchangeCodeForShortLivedToken(code);
    const longLived = await exchangeForLongLivedToken(shortLived.access_token);

    const expiresAt = new Date(Date.now() + longLived.expires_in * 1000).toISOString();

    await upsertThreadsAccount({
      threadsUserId: shortLived.user_id,
      accessToken: longLived.access_token,
      tokenExpiresAt: expiresAt,
    });

    await writeAudit({
      action: "config_change",
      entityType: "threads_account",
      entityId: shortLived.user_id,
      newValue: { connected: true },
    });

    const response = NextResponse.redirect(new URL("/settings?connected=1", request.url));
    response.cookies.delete(STATE_COOKIE);
    return response;
  } catch (err) {
    await logError({
      errorMessage: err instanceof Error ? err.message : String(err),
      route: "GET /api/threads/callback",
    });
    return NextResponse.redirect(new URL("/settings?connected=0", request.url));
  }
}
