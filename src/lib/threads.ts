import "server-only";

// Meta Threads API client. Endpoints per Meta's Threads Platform docs
// (developers.facebook.com/docs/threads) as of this writing -- Meta revises
// this API; re-verify endpoint paths and scopes if calls start failing.

const GRAPH_BASE = "https://graph.threads.net/v1.0";
const OAUTH_AUTHORIZE_URL = "https://threads.net/oauth/authorize";
const OAUTH_TOKEN_URL = "https://graph.threads.net/oauth/access_token";

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} must be set in .env`);
  return value;
}

export function getAuthorizeUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: requiredEnv("THREADS_APP_ID"),
    redirect_uri: requiredEnv("THREADS_REDIRECT_URI"),
    scope: "threads_basic,threads_content_publish",
    response_type: "code",
    state,
  });
  return `${OAUTH_AUTHORIZE_URL}?${params.toString()}`;
}

interface ShortLivedTokenResponse {
  access_token: string;
  user_id: string;
}

export async function exchangeCodeForShortLivedToken(
  code: string
): Promise<ShortLivedTokenResponse> {
  const body = new URLSearchParams({
    client_id: requiredEnv("THREADS_APP_ID"),
    client_secret: requiredEnv("THREADS_APP_SECRET"),
    grant_type: "authorization_code",
    redirect_uri: requiredEnv("THREADS_REDIRECT_URI"),
    code,
  });

  const res = await fetch(OAUTH_TOKEN_URL, { method: "POST", body });
  if (!res.ok) {
    throw new Error(`Threads token exchange failed: ${res.status} ${await res.text()}`);
  }
  return res.json();
}

interface LongLivedTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number; // seconds, ~60 days
}

export async function exchangeForLongLivedToken(
  shortLivedToken: string
): Promise<LongLivedTokenResponse> {
  const params = new URLSearchParams({
    grant_type: "th_exchange_token",
    client_secret: requiredEnv("THREADS_APP_SECRET"),
    access_token: shortLivedToken,
  });
  const res = await fetch(`${GRAPH_BASE}/access_token?${params.toString()}`);
  if (!res.ok) {
    throw new Error(`Long-lived token exchange failed: ${res.status} ${await res.text()}`);
  }
  return res.json();
}

export async function refreshLongLivedToken(
  currentToken: string
): Promise<LongLivedTokenResponse> {
  const params = new URLSearchParams({
    grant_type: "th_refresh_token",
    access_token: currentToken,
  });
  const res = await fetch(`${GRAPH_BASE}/refresh_access_token?${params.toString()}`);
  if (!res.ok) {
    throw new Error(`Token refresh failed: ${res.status} ${await res.text()}`);
  }
  return res.json();
}

/** Two-step publish: create a media container, then publish it. */
export async function publishTextPost(params: {
  threadsUserId: string;
  accessToken: string;
  text: string;
}): Promise<{ threadsPostId: string }> {
  const { threadsUserId, accessToken, text } = params;

  const containerRes = await fetch(
    `${GRAPH_BASE}/${threadsUserId}/threads?` +
      new URLSearchParams({
        media_type: "TEXT",
        text,
        access_token: accessToken,
      }).toString(),
    { method: "POST" }
  );
  if (!containerRes.ok) {
    throw new Error(`Container creation failed: ${containerRes.status} ${await containerRes.text()}`);
  }
  const { id: creationId } = (await containerRes.json()) as { id: string };

  // Meta recommends a short delay between container creation and publish so
  // the container has time to finish processing server-side.
  await new Promise((resolve) => setTimeout(resolve, 2000));

  const publishRes = await fetch(
    `${GRAPH_BASE}/${threadsUserId}/threads_publish?` +
      new URLSearchParams({
        creation_id: creationId,
        access_token: accessToken,
      }).toString(),
    { method: "POST" }
  );
  if (!publishRes.ok) {
    throw new Error(`Publish failed: ${publishRes.status} ${await publishRes.text()}`);
  }
  const { id: threadsPostId } = (await publishRes.json()) as { id: string };

  return { threadsPostId };
}
