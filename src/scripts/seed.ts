// Sample data per point 14 of the forge-app-builder standard.
// Run with: npm run seed
// Requires SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY in .env and migrations already applied.

import "dotenv/config";
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env");
  process.exit(1);
}

const supabase = createClient(url, key);

async function seed() {
  console.log("Seeding sample scheduled_post rows...");

  const { error } = await supabase.from("scheduled_post").insert([
    {
      body_text: "Sample draft — edit or delete me. This demonstrates the composer/queue UI.",
      scheduled_at: null,
      status: "draft",
    },
    {
      body_text: "Sample queued post — scheduled 1 hour from seed time.",
      scheduled_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      status: "queued",
    },
  ]);

  if (error) {
    console.error("Seed failed:", error.message);
    process.exit(1);
  }

  console.log("Seed complete.");
}

seed();
