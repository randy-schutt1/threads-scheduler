import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET() {
  let dbStatus: "connected" | "disconnected" = "disconnected";
  try {
    const { error } = await supabase.from("scheduled_post").select("id").limit(1);
    dbStatus = error ? "disconnected" : "connected";
  } catch {
    dbStatus = "disconnected";
  }

  const payload = {
    status: dbStatus === "connected" ? "ok" : "degraded",
    app: process.env.APP_NAME ?? "threads-scheduler",
    environment: process.env.APP_ENV ?? "local",
    version: process.env.APP_VERSION ?? "0.0.0",
    database: dbStatus,
    timestamp: new Date().toISOString(),
  };

  return NextResponse.json(payload, { status: dbStatus === "connected" ? 200 : 503 });
}
