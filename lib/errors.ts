interface SupabaseLikeError {
  code?: string;
  message?: string;
}

export function describeSupabaseError(error: unknown): { title: string; description?: string } {
  const err = error as SupabaseLikeError | null;
  const code = err?.code;

  if (code === "42P01") {
    return {
      title: "Database not set up yet",
      description: "Run the SQL migration from supabase/migrations in your Supabase project.",
    };
  }
  if (code === "23505") {
    return { title: "That name already exists", description: "Try a different name." };
  }
  if (code === "42501" || code === "PGRST301") {
    return { title: "You don't have access to this", description: "Your session may have expired. Try signing in again." };
  }
  if (err?.message?.includes("Failed to fetch") || err?.message?.includes("NetworkError")) {
    return {
      title: "Network error",
      description: "Couldn't reach the server. Check your connection and try again.",
    };
  }
  if (err?.message?.includes("JWT expired") || err?.message?.includes("Invalid API key")) {
    return { title: "Session expired", description: "Please sign in again." };
  }
  return { title: "Something went wrong", description: "Please try again. If it keeps happening, check the server logs." };
}
