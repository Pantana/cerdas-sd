import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let browserClient: SupabaseClient | null = null;
let browserChecked = false;

function readClientEnv(): { url: string; key: string } | null {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
  const key = (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    ""
  ).trim();

  if (!url || !key || url.includes("your-project-id")) {
    return null;
  }
  return { url, key };
}

function readServerEnv(): { url: string; key: string } | null {
  const url = (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ""
  ).trim();
  const key = (
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    ""
  ).trim();

  if (!url || !key || url.includes("your-project-id")) {
    return null;
  }
  return { url, key };
}

export function isSupabaseBrowserConfigured(): boolean {
  return Boolean(readClientEnv());
}

/**
 * Mengembalikan Supabase client di browser jika env terisi,
 * atau null jika belum dikonfigurasi (otomatis jatuh ke localStorage tanpa error).
 */
export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (typeof window === "undefined") return null;
  if (browserChecked) return browserClient;
  browserChecked = true;

  const env = readClientEnv();
  if (!env) return null;

  try {
    browserClient = createClient(env.url, env.key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  } catch {
    browserClient = null;
  }
  return browserClient;
}

/**
 * Mengembalikan Supabase client di server route API jika env terisi.
 */
export function getSupabaseServerClient(): SupabaseClient | null {
  const env = readServerEnv();
  if (!env) return null;

  try {
    return createClient(env.url, env.key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  } catch {
    return null;
  }
}
