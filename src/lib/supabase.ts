// Server-only Supabase client using the service-role key.
// Never import this from a "use client" component -- the service-role key
// bypasses RLS and must never reach the browser.
import "server-only";
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRoleKey) {
  throw new Error(
    "SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set (see .env.example)"
  );
}

export const supabase = createClient(url, serviceRoleKey, {
  auth: { persistSession: false },
});
