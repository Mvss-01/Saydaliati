import { createClient } from "@supabase/supabase-js";

let client;

async function fetchSupabase(input, init) {
  const response = await fetch(input, init);
  const requestUrl = input instanceof Request ? input.url : String(input);

  if (requestUrl.includes("/auth/v1/") && !response.headers.get("content-type")?.includes("json")) {
    const body = await response.clone().text();
    if (/^\s*</.test(body)) {
      throw new Error(
        "Supabase Auth a renvoyé une page HTML au lieu de JSON. Vérifiez NEXT_PUBLIC_SUPABASE_URL : elle doit pointer vers l’API de votre projet Supabase, pas vers le site ni le tableau de bord. Mettez à jour cette variable dans l’environnement de déploiement puis redéployez.",
      );
    }
  }

  return response;
}

export function getSupabase() {
  if (client) return client;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_PUBLISHABLE_KEY;
  if (!url || !publishableKey) {
    throw new Error("Configurez NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_PUBLISHABLE_KEY pour utiliser Supabase.");
  }

  client = createClient(url, publishableKey, { global: { fetch: fetchSupabase } });
  return client;
}
