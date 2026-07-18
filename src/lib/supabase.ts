import { createClient } from "@supabase/supabase-js";

// Normalize the URL: supabase-js wants the bare project URL
// (https://xxxx.supabase.co). A common mistake is pasting the REST endpoint
// (".../rest/v1/") from the dashboard, which makes the client build broken
// double "/rest/v1//rest/v1/" paths. Strip that and any trailing slash.
const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string) ?? "";
const url = rawUrl.replace(/\/rest\/v1\/?$/, "").replace(/\/+$/, "");
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!url || !anonKey) {
  // Surfaced in the console during dev if the .env values are missing.
  console.warn(
    "[supabase] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not set. " +
      "Product data and the admin panel will not work until you add them to .env."
  );
}

export const supabase = createClient(url, anonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

// Name of the public Storage bucket that holds product images.
export const PRODUCT_IMAGE_BUCKET = "product-images";
