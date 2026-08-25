"use client";

import * as React from "react";
import { useVault } from "@/components/providers/vault-provider";
import type { ActivityEvent, DashboardStats, ResourceType } from "@/types/database";
import { startOfWeek, timeAgo } from "@/lib/utils";
import { RESOURCES_CHANGED_EVENT } from "@/hooks/use-resources";

export function useStats() {
  const { supabase, status } = useVault();
  const [stats, setStats] = React.useState<DashboardStats>({
    totalResources: 0,
    favorites: 0,
    collections: 0,
    tags: 0,
    thisWeek: 0,
  });
  const [distribution, setDistribution] = React.useState<{ type: ResourceType; count: number }[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!supabase || status !== "ready") return;
    let active = true;
    const client = supabase;

    async function load() {
      setLoading(true);
      const weekStart = startOfWeek().toISOString();

      const [totalRes, favRes, weekRes, collectionsRes, tagsRes, typesRes] = await Promise.all([
        client.from("resources").select("id", { count: "exact", head: true }),
        client.from("resources").select("id", { count: "exact", head: true }).eq("is_favorite", true),
        client.from("resources").select("id", { count: "exact", head: true }).gte("created_at", weekStart),
        client.from("collections").select("id", { count: "exact", head: true }),
        client.from("tags").select("id", { count: "exact", head: true }),
        client.from("resources").select("resource_type").limit(2000),
      ]);

      if (!active) return;
      setStats({
        totalResources: totalRes.count ?? 0,
        favorites: favRes.count ?? 0,
        collections: collectionsRes.count ?? 0,
        tags: tagsRes.count ?? 0,
        thisWeek: weekRes.count ?? 0,
      });

      if (typesRes.data) {
        const counts = new Map<string, number>();
        for (const row of typesRes.data as { resource_type: string }[]) {
          counts.set(row.resource_type, (counts.get(row.resource_type) ?? 0) + 1);
        }
        setDistribution(
          Array.from(counts.entries())
            .map(([type, count]) => ({ type: type as ResourceType, count }))
            .sort((a, b) => b.count - a.count)
        );
      }
      setLoading(false);
    }

    void load();
    const handler = () => void load();
    window.addEventListener(RESOURCES_CHANGED_EVENT, handler);
    return () => {
      active = false;
      window.removeEventListener(RESOURCES_CHANGED_EVENT, handler);
    };
  }, [supabase, status]);

  return { stats, distribution, loading };
}

interface ActivityResourceRow {
  id: string;
  title: string;
  url: string;
  created_at: string;
  resource_type: ResourceType;
}

interface ActivityCollectionRow {
  id: string;
  name: string;
  created_at: string;
}

interface ActivityViewRow {
  id: string;
  viewed_at: string;
  resources: { title: string; resource_type: ResourceType } | null;
}

export function useActivity() {
  const { supabase, status } = useVault();
  const [events, setEvents] = React.useState<ActivityEvent[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!supabase || status !== "ready") return;
    let active = true;
    const client = supabase;

    async function load() {
      const [recentResources, recentCollections, recentOpens] = await Promise.all([
        client
          .from("resources")
          .select("id, title, url, created_at, resource_type")
          .order("created_at", { ascending: false })
          .limit(10),
        client
          .from("collections")
          .select("id, name, created_at")
          .order("created_at", { ascending: false })
          .limit(4),
        client
          .from("resource_views")
          .select("id, viewed_at, resources(title, resource_type)")
          .order("viewed_at", { ascending: false })
          .limit(6),
      ]);

      if (!active) return;

      const merged: ActivityEvent[] = [];

      for (const r of (recentResources.data ?? []) as unknown as ActivityResourceRow[]) {
        merged.push({
          id: `res-${r.id}`,
          kind: "resource_added",
          message: `You added ${r.title}`,
          resourceType: r.resource_type,
          at: r.created_at,
        });
      }
      for (const c of (recentCollections.data ?? []) as unknown as ActivityCollectionRow[]) {
        merged.push({
          id: `col-${c.id}`,
          kind: "collection_created",
          message: `You created collection "${c.name}"`,
          at: c.created_at,
        });
      }
      for (const v of (recentOpens.data ?? []) as unknown as ActivityViewRow[]) {
        if (v.resources?.title) {
          merged.push({
            id: `view-${v.id}`,
            kind: "resource_opened",
            message: `You opened ${v.resources.title}`,
            resourceType: v.resources.resource_type,
            at: v.viewed_at,
          });
        }
      }

      merged.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());

      setEvents(
        merged.slice(0, 12).map((event) => ({
          ...event,
          message: `${event.message} · ${timeAgo(event.at)}`,
        }))
      );
      setLoading(false);
    }

    void load();
    const handler = () => void load();
    window.addEventListener(RESOURCES_CHANGED_EVENT, handler);
    return () => {
      active = false;
      window.removeEventListener(RESOURCES_CHANGED_EVENT, handler);
    };
  }, [supabase, status]);

  return { events, loading };
}
