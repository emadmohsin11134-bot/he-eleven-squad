export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url) {
    throw new Error(
      "[supabase] NEXT_PUBLIC_SUPABASE_URL is not configured. Add it to .env.local or set it in your deployment environment (e.g., Vercel Environment Variables)."
    );
  }

  if (!anonKey) {
    throw new Error(
      "[supabase] NEXT_PUBLIC_SUPABASE_ANON_KEY is not configured. Add it to .env.local or set it in your deployment environment (e.g., Vercel Environment Variables)."
    );
  }

  return {
    url,
    anonKey,
  };
}
