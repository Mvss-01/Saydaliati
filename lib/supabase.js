import { createClient } from "@supabase/supabase-js";

let client;

export function getSupabase() {
  if (client) return client;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_PUBLISHABLE_KEY;
  if (!url || !publishableKey) {
    throw new Error("Configurez NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_PUBLISHABLE_KEY pour utiliser Supabase.");
  }

  client = createClient(url, publishableKey);
  return client;
}
