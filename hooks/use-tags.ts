"use client";

import * as React from "react";
import { useVault } from "@/components/providers/vault-provider";
import type { TagWithCount } from "@/types/database";

export function useTagActions() {
  const { supabase, refreshTags, tags } = useVault();

  const findOrCreateTags = React.useCallback(
    async (names: string[]): Promise<string[]> => {
      if (!supabase) throw new Error("not-configured");
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("unauthenticated");

      const ids: string[] = [];
      for (const name of names) {
        const trimmed = name.trim();
        if (!trimmed) continue;
        const existing = tags.find(
          (t) => t.name.toLowerCase() === trimmed.toLowerCase()
        );
        if (existing) {
          ids.push(existing.id);
          continue;
        }
        const { data, error } = await supabase
          .from("tags")
          .insert({ user_id: user.id, name: trimmed })
          .select("*")
          .single();
        if (error) {
          if (error.code === "23505") continue;
          throw error;
        }
        ids.push((data as TagWithCount).id);
      }
      await refreshTags();
      return ids;
    },
    [supabase, tags, refreshTags]
  );

  const renameTag = React.useCallback(
    async (id: string, name: string) => {
      if (!supabase) throw new Error("not-configured");
      const { error } = await supabase.from("tags").update({ name }).eq("id", id);
      if (error) throw error;
      await refreshTags();
    },
    [supabase, refreshTags]
  );

  const deleteTag = React.useCallback(
    async (id: string) => {
      if (!supabase) throw new Error("not-configured");
      const { error } = await supabase.from("tags").delete().eq("id", id);
      if (error) throw error;
      await refreshTags();
    },
    [supabase, refreshTags]
  );

  return { findOrCreateTags, renameTag, deleteTag };
}
