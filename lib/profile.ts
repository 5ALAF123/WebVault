import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { Profile } from "@/types/database";

function usernameFromUser(user: User): string {
  const meta = user.user_metadata ?? {};
  const source: string =
    meta.user_name ?? meta.preferred_username ?? (user.email ? user.email.split("@")[0] : "user");
  const cleaned = source.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 20);
  return cleaned.length >= 3 ? cleaned : `${cleaned || "user"}_${Math.floor(Math.random() * 100000)}`;
}

export async function ensureProfileForUser(
  client: SupabaseClient,
  user: User
): Promise<Profile | null> {
  const { data: existing } = await client
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();
  if (existing) return existing as Profile;

  const username = usernameFromUser(user);
  const meta = user.user_metadata ?? {};
  const insert = {
    id: user.id,
    username,
    display_name:
      meta.full_name ?? meta.name ?? meta.user_name ?? (user.email ? user.email.split("@")[0] : username),
    avatar_url: meta.avatar_url ?? meta.picture ?? null,
  };
  let result = await client.from("profiles").insert(insert).select("*").single();
  if (result.error && result.error.code === "23505") {
    result = await client
      .from("profiles")
      .insert({ ...insert, username: `${username}_${Math.floor(Math.random() * 100000)}` })
      .select("*")
      .single();
  }
  if (result.error) return null;
  return result.data as Profile;
}
