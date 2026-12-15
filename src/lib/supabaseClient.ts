import { createClient } from "@supabase/supabase-js";

const env = (import.meta as any).env ?? {};

const url = env.VITE_SUPABASE_URL as string;
const key =
  (env.VITE_SUPABASE_PUBLISHABLE_KEY as string)

if (!url || !key) {
  throw new Error(
    "Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY in .env"
  );
}

export const supabase = createClient(url, key);