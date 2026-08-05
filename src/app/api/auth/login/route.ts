import { NextRequest, NextResponse } from "next/server";
import { checkPassphrase, setSessionCookie } from "@/lib/auth";
import { writeAudit } from "@/lib/audit-log";

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const passphrase = String(form.get("passphrase") ?? "");
  const next = String(form.get("next") ?? "/");

  if (!checkPassphrase(passphrase)) {
    const url = new URL("/login", request.url);
    url.searchParams.set("error", "1");
    url.searchParams.set("next", next);
    return NextResponse.redirect(url, { status: 303 });
  }

  await setSessionCookie();
  await writeAudit({ action: "login" });

  return NextResponse.redirect(new URL(next || "/", request.url), { status: 303 });
}
