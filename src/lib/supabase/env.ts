export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey) {
    if (process.env.NODE_ENV !== "test") {
      console.warn(
        "[supabase] NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are not configured. Using placeholder values so the app can build. Add real values to .env.local for authentication."
      );
    }
  }

  return {
    url: url || "https://example.supabase.co",
    anonKey: anonKey || "placeholder-anon-key",
  };
}
