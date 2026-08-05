import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { getAuthorizeUrl } from "@/lib/threads";

const STATE_COOKIE = "ts_oauth_state";

export async function GET(request: NextRequest) {
  const state = randomBytes(16).toString("hex");
  const response = NextResponse.redirect(getAuthorizeUrl(state));
  response.cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.APP_ENV === "prod",
    sameSite: "lax",
    path: "/",
    maxAge: 600, // 10 minutes to complete the OAuth round trip
  });
  return response;
}
