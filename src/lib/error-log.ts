import "server-only";
import { supabase } from "./supabase";

const IS_DEV = (process.env.APP_ENV ?? "local") !== "prod";

export interface ErrorLogEntry {
  errorMessage: string;
  stackTrace?: string;
  route?: string;
  requestId?: string;
}

export async function logError(entry: ErrorLogEntry): Promise<void> {
  const { error } = await supabase.from("error_logs").insert({
    error_message: entry.errorMessage,
    stack_trace: IS_DEV ? entry.stackTrace ?? null : null,
    route: entry.route ?? null,
    request_id: entry.requestId ?? null,
  });
  if (error) {
    console.error("[error-log] write failed", error);
  }
}
