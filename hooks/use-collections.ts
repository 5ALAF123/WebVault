"use client";

import * as React from "react";
import { useVault } from "@/components/providers/vault-provider";
import type { CollectionWithCount } from "@/types/database";

export function useCollectionActions() {
  const { supabase, refreshCollections } = useVault();

  const createCollection = React.useCallback(
    async (input: { name: string; description?: string | null; icon: string }) => {
      if (!supabase) throw new Error("not-configured");
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("unauthenticated");
      const { data, error } = await supabase
        .from("collections")
        .insert({
          user_id: user.id,
          name: input.name,
          description: input.description || null,
          icon: input.icon,
        })
        .select("*")
        .single();
      if (error) throw error;
      await refreshCollections();
      return data as CollectionWithCount;
    },
    [supabase, refreshCollections]
  );

  const updateCollection = React.useCallback(
    async (id: string, input: { name: string; description?: string | null; icon: string }) => {
      if (!supabase) throw new Error("not-configured");
      const { error } = await supabase
        .from("collections")
        .update({ name: input.name, description: input.description || null, icon: input.icon })
        .eq("id", id);
      if (error) throw error;
      await refreshCollections();
    },
    [supabase, refreshCollections]
  );

  const deleteCollection = React.useCallback(
    async (id: string) => {
      if (!supabase) throw new Error("not-configured");
      const { error } = await supabase.from("collections").delete().eq("id", id);
      if (error) throw error;
      await refreshCollections();
    },
    [supabase, refreshCollections]
  );

  return { createCollection, updateCollection, deleteCollection };
}
