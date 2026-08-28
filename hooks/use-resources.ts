"use client";

import * as React from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  CollectionRow,
  Resource,
  ResourceFiltersInput,
  ResourceType,
  TagRow,
} from "@/types/database";
import { PAGE_SIZE } from "@/lib/constants";
import { normalizeUrl } from "@/lib/utils";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

interface RawResourceRow {
  id: string;
  user_id: string;
  title: string;
  url: string;
  description: string | null;
  domain: string | null;
  resource_type: ResourceType;
  favicon_url: string | null;
  thumbnail_url: string | null;
  notes: string | null;
  is_favorite: boolean;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
  last_opened_at: string | null;
  resource_tags: { tags: TagRow }[] | null;
  collection_resources: { collections: CollectionRow }[] | null;
}

export type { RawResourceRow };

export const RESOURCES_CHANGED_EVENT = "webvault:resources-changed";

export function notifyResourcesChanged() {
  try {
    window.dispatchEvent(new CustomEvent(RESOURCES_CHANGED_EVENT));
  } catch {
    return;
  }
}

export function mapResourceRow(row: RawResourceRow): Resource {
  return {
    ...row,
    tags: (row.resource_tags ?? []).map((entry) => entry.tags).filter(Boolean),
    collections: (row.collection_resources ?? [])
      .map((entry) => entry.collections)
      .filter(Boolean),
  };
}

export const RESOURCE_SELECT = "*, resource_tags(tags(*)), collection_resources(collections(*))";

function getSelect(filters: ResourceFiltersInput): string {
  const hasCollection = Boolean(filters.collectionId);
  const hasTags = Boolean(filters.tagIds && filters.tagIds.length > 0);
  if (hasCollection && hasTags) return "*, resource_tags!inner(tags(*)), collection_resources!inner(collections(*))";
  if (hasCollection) return "*, resource_tags(tags(*)), collection_resources!inner(collections(*))";
  if (hasTags) return "*, resource_tags!inner(tags(*)), collection_resources(collections(*))";
  return RESOURCE_SELECT;
}

function buildQuery(client: SupabaseClient, filters: ResourceFiltersInput, page: number) {
  let query = client
    .from("resources")
    .select(getSelect(filters))
    .eq("is_archived", filters.archived ?? false);

  if (filters.favoriteOnly) query = query.eq("is_favorite", true);
  if (filters.types && filters.types.length > 0) {
    query = query.in("resource_type", filters.types);
  }
  if (filters.collectionId) {
    query = query.filter("collection_resources.collection_id", "eq", filters.collectionId);
  }
  if (filters.tagIds && filters.tagIds.length > 0) {
    query = query.filter("resource_tags.tag_id", "in", `(${filters.tagIds.join(",")})`);
  }
  const search = filters.search?.trim();
  if (search) {
    const pattern = `%${search.replace(/[%,()]/g, " ").trim()}%`;
    query = query.or(
      [
        `title.ilike.${pattern}`,
        `description.ilike.${pattern}`,
        `domain.ilike.${pattern}`,
        `notes.ilike.${pattern}`,
      ].join(",")
    );
  }

  switch (filters.sort) {
    case "oldest":
      query = query.order("created_at", { ascending: true });
      break;
    case "recently_opened":
      query = query.order("last_opened_at", { ascending: false, nullsFirst: false });
      break;
    case "alphabetical":
      query = query.order("title", { ascending: true });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }

  const from = page * PAGE_SIZE;
  return query.range(from, from + PAGE_SIZE - 1);
}

interface UseResourceListResult {
  items: Resource[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => void;
  patchLocal: (id: string, patch: Partial<Resource>) => void;
  removeLocal: (id: string) => void;
}

export function useResourceList(filters: ResourceFiltersInput & { enabled?: boolean }): UseResourceListResult {
  const enabled = filters.enabled !== false;
  const [items, setItems] = React.useState<Resource[]>([]);
  const [loading, setLoading] = React.useState(enabled);
  const [error, setError] = React.useState<string | null>(null);
  const [page, setPage] = React.useState(0);
  const [hasMore, setHasMore] = React.useState(false);
  const requestIdRef = React.useRef(0);
  const [version, setVersion] = React.useState(0);

  const signature = JSON.stringify({
    search: filters.search ?? "",
    sort: filters.sort ?? "newest",
    archived: filters.archived ?? false,
    favoriteOnly: filters.favoriteOnly ?? false,
    collectionId: filters.collectionId ?? null,
    types: filters.types ?? [],
    tagIds: filters.tagIds ?? [],
    enabled,
  });

  React.useEffect(() => {
    setPage(0);
  }, [signature, version]);

  React.useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    const onRequest = () => setVersion((v) => v + 1);
    window.addEventListener(RESOURCES_CHANGED_EVENT, onRequest);
    return () => window.removeEventListener(RESOURCES_CHANGED_EVENT, onRequest);
  }, [enabled]);

  React.useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);

    async function load() {
      const client = getSupabaseBrowserClient();
      if (!client || requestId !== requestIdRef.current) return;
      const { data, error: queryError } = await buildQuery(
        client,
        JSON.parse(signature) as ResourceFiltersInput,
        page
      );
      if (requestId !== requestIdRef.current) return;
      if (queryError) {
        setError(queryError.message);
        setItems(page === 0 ? [] : items);
        setHasMore(false);
        setLoading(false);
        return;
      }
      const mapped = ((data ?? []) as unknown as RawResourceRow[]).map(mapResourceRow);
      setItems((prev) => (page === 0 ? mapped : [...prev, ...mapped]));
      setHasMore(mapped.length === PAGE_SIZE);
      setLoading(false);
    }

    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, page, enabled, version]);

  const loadMore = React.useCallback(() => {
    setPage((p) => p + 1);
  }, []);

  const patchLocal = React.useCallback((id: string, patch: Partial<Resource>) => {
    setItems((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }, []);

  const removeLocal = React.useCallback((id: string) => {
    setItems((prev) => prev.filter((r) => r.id !== id));
  }, []);

  return { items, loading, error, hasMore, loadMore, patchLocal, removeLocal };
}

export interface CreateResourcePayload {
  url: string;
  title: string;
  description?: string | null;
  domain?: string | null;
  resource_type: ResourceType;
  favicon_url?: string | null;
  thumbnail_url?: string | null;
  notes?: string | null;
  is_favorite?: boolean;
  tagIds?: string[];
  collectionId?: string | null;
}

async function getClient(): Promise<SupabaseClient | null> {
  return getSupabaseBrowserClient();
}

export function useResourceActions() {
  const createResource = React.useCallback(async function createResource(
    payload: CreateResourcePayload
  ): Promise<Resource> {
    const client = await getClient();
    if (!client) throw new Error("not-configured");
    const {
      data: { user },
    } = await client.auth.getUser();
    if (!user) throw new Error("unauthenticated");

    const { tagIds, collectionId, ...rest } = payload;
    const insert = {
      user_id: user.id,
      title: payload.title,
      url: normalizeUrl(payload.url),
      description: rest.description ?? null,
      domain: rest.domain ?? null,
      favicon_url: rest.favicon_url ?? null,
      thumbnail_url: rest.thumbnail_url ?? null,
      notes: rest.notes ?? null,
      is_favorite: rest.is_favorite ?? false,
      resource_type: payload.resource_type,
    };
    const { data, error } = await client.from("resources").insert(insert).select("*").single();
    if (error || !data) throw error ?? new Error("Insert failed");
    const resource = data as Resource;

    if (tagIds && tagIds.length > 0) {
      await client
        .from("resource_tags")
        .insert(tagIds.map((tagId) => ({ resource_id: resource.id, tag_id: tagId })));
    }
    if (collectionId) {
      await client
        .from("collection_resources")
        .insert({ collection_id: collectionId, resource_id: resource.id });
    }
    return resource;
  }, []);

  const updateResource = React.useCallback(async function updateResource(
    id: string,
    patch: Partial<Resource> & { tagIds?: string[]; collectionId?: string | null }
  ): Promise<void> {
    const client = await getClient();
    if (!client) throw new Error("not-configured");
    const { tagIds, collectionId, ...rest } = patch;
    if (Object.keys(rest).length > 0) {
      const { error } = await client.from("resources").update(rest).eq("id", id);
      if (error) throw error;
    }
    if (tagIds) {
      await client.from("resource_tags").delete().eq("resource_id", id);
      if (tagIds.length > 0) {
        await client
          .from("resource_tags")
          .insert(tagIds.map((tagId) => ({ resource_id: id, tag_id: tagId })));
      }
    }
    if (collectionId !== undefined) {
      await client.from("collection_resources").delete().eq("resource_id", id);
      if (collectionId) {
        await client.from("collection_resources").insert({ collection_id: collectionId, resource_id: id });
      }
    }
  }, []);

  const deleteResource = React.useCallback(async function deleteResource(id: string): Promise<void> {
    const client = await getClient();
    if (!client) throw new Error("not-configured");
    const { error } = await client.from("resources").delete().eq("id", id);
    if (error) throw error;
  }, []);

  const toggleFavorite = React.useCallback(async function toggleFavorite(
    id: string,
    current: boolean
  ): Promise<boolean> {
    const client = await getClient();
    if (!client) return current;
    const next = !current;
    const { error } = await client.from("resources").update({ is_favorite: next }).eq("id", id);
    if (error) throw error;
    return next;
  }, []);

  const toggleArchive = React.useCallback(async function toggleArchive(
    id: string,
    current: boolean
  ): Promise<boolean> {
    const client = await getClient();
    if (!client) return current;
    const next = !current;
    const { error } = await client.from("resources").update({ is_archived: next }).eq("id", id);
    if (error) throw error;
    return next;
  }, []);

  const markOpened = React.useCallback(async function markOpened(id: string): Promise<void> {
    const client = await getClient();
    if (!client) return;
    await Promise.all([
      client.from("resources").update({ last_opened_at: new Date().toISOString() }).eq("id", id),
      client.from("resource_views").insert({ resource_id: id }),
    ]);
  }, []);

  const saveNotes = React.useCallback(async function saveNotes(id: string, notes: string): Promise<void> {
    const client = await getClient();
    if (!client) throw new Error("not-configured");
    const { error } = await client.from("resources").update({ notes }).eq("id", id);
    if (error) throw error;
  }, []);

  return {
    createResource,
    updateResource,
    deleteResource,
    toggleFavorite,
    toggleArchive,
    markOpened,
    saveNotes,
  };
}
