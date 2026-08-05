import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";
import { writeAudit } from "@/lib/audit-log";

export async function POST(request: NextRequest) {
  await clearSessionCookie();
  await writeAudit({ action: "logout" });
  return NextResponse.redirect(new URL("/login", request.url), { status: 303 });
}
