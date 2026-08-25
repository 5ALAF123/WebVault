"use client";

import * as React from "react";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { CollectionWithCount, Profile, TagWithCount } from "@/types/database";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { ensureProfileForUser } from "@/lib/profile";

type VaultStatus = "loading" | "unconfigured" | "anonymous" | "ready";

interface VaultContextValue {
  status: VaultStatus;
  supabase: SupabaseClient | null;
  user: User | null;
  profile: Profile | null;
  collections: CollectionWithCount[];
  tags: TagWithCount[];
  refreshProfile: () => Promise<void>;
  refreshCollections: () => Promise<void>;
  refreshTags: () => Promise<void>;
  signOut: () => Promise<void>;
}

const VaultContext = React.createContext<VaultContextValue | null>(null);

export function useVault(): VaultContextValue {
  const ctx = React.useContext(VaultContext);
  if (!ctx) throw new Error("useVault must be used within VaultProvider");
  return ctx;
}

interface CollectionRowWithCount {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  icon: string;
  created_at: string;
  updated_at: string;
  collection_resources: { count: number }[] | number | null;
}

interface TagRowWithCount {
  id: string;
  user_id: string;
  name: string;
  color_key: string | null;
  created_at: string;
  resource_tags: { count: number }[] | number | null;
}

function extractCount(value: { count: number }[] | number | null): number {
  if (typeof value === "number") return value;
  if (Array.isArray(value) && value.length > 0 && typeof value[0]?.count === "number") {
    return value[0].count;
  }
  return 0;
}

export function VaultProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = React.useState<VaultStatus>("loading");
  const [supabase, setSupabase] = React.useState<SupabaseClient | null>(null);
  const [user, setUser] = React.useState<User | null>(null);
  const [profile, setProfile] = React.useState<Profile | null>(null);
  const [collections, setCollections] = React.useState<CollectionWithCount[]>([]);
  const [tags, setTags] = React.useState<TagWithCount[]>([]);

  React.useEffect(() => {
    let active = true;
    async function init() {
      const client = getSupabaseBrowserClient();
      if (!client) {
        if (active) setStatus("unconfigured");
        return;
      }
      if (!active) return;
      setSupabase(client);
      const { data } = await client.auth.getUser();
      if (!active) return;
      if (!data.user) {
        setStatus("anonymous");
        return;
      }
      await ensureProfileForUser(client, data.user);
      if (!active) return;
      setUser(data.user);
      setStatus("ready");
    }
    void init();
    return () => {
      active = false;
    };
  }, []);

  const loadProfile = React.useCallback(async () => {
    if (!supabase || !user) return;
    const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
    if (data) setProfile(data as Profile);
  }, [supabase, user]);

  const loadCollections = React.useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase
      .from("collections")
      .select("*, collection_resources(count)")
      .order("created_at", { ascending: true });
    if (data) {
      setCollections(
        (data as unknown as CollectionRowWithCount[]).map((row) => ({
          ...row,
          resource_count: extractCount(row.collection_resources),
        }))
      );
    }
  }, [supabase]);

  const loadTags = React.useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase
      .from("tags")
      .select("*, resource_tags(count)")
      .order("name", { ascending: true });
    if (data) {
      setTags(
        (data as unknown as TagRowWithCount[]).map((row) => ({
          ...row,
          resource_count: extractCount(row.resource_tags),
        }))
      );
    }
  }, [supabase]);

  React.useEffect(() => {
    if (status !== "ready" || !supabase) return;
    void loadProfile();
    void loadCollections();
    void loadTags();
  }, [status, supabase, loadProfile, loadCollections, loadTags]);

  const signOut = React.useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    window.location.href = "/login";
  }, [supabase]);

  const value = React.useMemo<VaultContextValue>(
    () => ({
      status,
      supabase,
      user,
      profile,
      collections,
      tags,
      refreshProfile: loadProfile,
      refreshCollections: loadCollections,
      refreshTags: loadTags,
      signOut,
    }),
    [
      status,
      supabase,
      user,
      profile,
      collections,
      tags,
      loadProfile,
      loadCollections,
      loadTags,
      signOut,
    ]
  );

  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>;
}
