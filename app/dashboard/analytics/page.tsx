"use client";

import * as React from "react";
import { BarChart3 } from "lucide-react";
import { useVault } from "@/components/providers/vault-provider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { GrowthChart, DomainBars, TypeDistributionChart } from "@/components/charts/charts";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { RESOURCES_CHANGED_EVENT } from "@/hooks/use-resources";

interface AnalyticsData {
  growth: { date: string; count: number }[];
  domains: { domain: string; count: number }[];
  types: { type: import("@/types/database").ResourceType; count: number }[];
  topOpened: { id: string; title: string; domain: string | null; opens: number }[];
  activeCollections: { name: string; count: number }[];
}

interface ResourceLiteRow {
  id: string;
  domain: string | null;
  resource_type: string;
  created_at: string;
}

interface ViewLiteRow {
  resource_id: string;
  resources: { title: string; domain: string } | null;
}

interface CollectionResourceLiteRow {
  collection_id: string;
}

function Section({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border border-line bg-surface p-5 shadow-card ${className ?? ""}`}>
      <h2 className="mb-4 text-sm font-semibold text-fg">{title}</h2>
      {children}
    </section>
  );
}

export default function AnalyticsPage() {
  const { supabase, status, collections } = useVault();
  const [data, setData] = React.useState<AnalyticsData | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!supabase || status !== "ready") return;
    let active = true;

    async function load() {
      const client = getSupabaseBrowserClient();
      if (!client || !active) return;
      setLoading(true);

      const [{ data: resources }, { data: views }, { data: collectionResources }] = await Promise.all([
        client.from("resources").select("id, domain, resource_type, created_at").limit(3000),
        client
          .from("resource_views")
          .select("resource_id, resources(title, domain)")
          .order("viewed_at", { ascending: false })
          .limit(500),
        client.from("collection_resources").select("collection_id").limit(3000),
      ]);

      if (!active) return;

      const now = Date.now();
      const weekMs = 7 * 24 * 60 * 60 * 1000;
      const resourceRows = (resources ?? []) as unknown as ResourceLiteRow[];
      const viewRows = (views ?? []) as unknown as ViewLiteRow[];
      const collectionResourceRows = (collectionResources ?? []) as unknown as CollectionResourceLiteRow[];

      const growth = Array.from({ length: 12 }, (_, i) => {
        const end = now - i * weekMs;
        const start = end - weekMs;
        const count = resourceRows.filter((r) => {
          const t = new Date(r.created_at).getTime();
          return t > start && t <= end;
        }).length;
        return {
          date: new Date(start).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
          count,
        };
      }).reverse();

      const domainCounts = new Map<string, number>();
      for (const r of resourceRows) {
        if (!r.domain) continue;
        domainCounts.set(r.domain, (domainCounts.get(r.domain) ?? 0) + 1);
      }
      const domains = Array.from(domainCounts.entries())
        .map(([domain, count]) => ({ domain, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 6);

      const typeCounts = new Map<string, number>();
      for (const r of resourceRows) {
        typeCounts.set(r.resource_type, (typeCounts.get(r.resource_type) ?? 0) + 1);
      }
      const types = Array.from(typeCounts.entries())
        .map(([type, count]) => ({ type: type as AnalyticsData["types"][number]["type"], count }))
        .sort((a, b) => b.count - a.count);

      const openCounts = new Map<string, number>();
      for (const v of viewRows) {
        openCounts.set(v.resource_id, (openCounts.get(v.resource_id) ?? 0) + 1);
      }
      const topOpened = Array.from(openCounts.entries())
        .map(([id, opens]) => ({
          id,
          opens,
          title: viewRows.find((v) => v.resource_id === id)?.resources?.title ?? "Resource",
          domain: viewRows.find((v) => v.resource_id === id)?.resources?.domain ?? null,
        }))
        .sort((a, b) => b.opens - a.opens)
        .slice(0, 5);

      const collectionCounts = new Map<string, number>();
      for (const row of collectionResourceRows) {
        collectionCounts.set(row.collection_id, (collectionCounts.get(row.collection_id) ?? 0) + 1);
      }
      const activeCollections = collections
        .map((c) => ({ name: c.name, count: collectionCounts.get(c.id) ?? 0 }))
        .filter((c) => c.count > 0)
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      setData({ growth, domains, types, topOpened, activeCollections });
      setLoading(false);
    }

    void load();
    const handler = () => void load();
    window.addEventListener(RESOURCES_CHANGED_EVENT, handler);
    return () => {
      active = false;
      window.removeEventListener(RESOURCES_CHANGED_EVENT, handler);
    };
  }, [supabase, status, collections]);

  const hasNoData =
    !loading && data && data.types.length === 0;

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title="Analytics"
        description="Useful insight into how your vault grows and what you actually revisit."
      />

      {hasNoData ? (
        <EmptyState
          icon={<BarChart3 />}
          title="No analytics yet"
          description="Save and open a few resources — your charts will fill in automatically."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <Section title="Resources added over time" className="lg:col-span-2">
            {loading || !data ? <Skeleton className="h-52 rounded-xl" /> : <GrowthChart data={data.growth} />}
          </Section>

          <Section title="Most visited domains">
            {loading || !data ? (
              <Skeleton className="h-40 rounded-xl" />
            ) : (
              <DomainBars data={data.domains} />
            )}
          </Section>

          <Section title="Most used resource types">
            {loading || !data ? <Skeleton className="h-40 rounded-xl" /> : <TypeDistributionChart data={data.types} />}
          </Section>

          <Section title="Most opened resources">
            {loading || !data ? (
              <Skeleton className="h-40 rounded-xl" />
            ) : data.topOpened.length === 0 ? (
              <p className="py-8 text-center text-sm text-subtle">
                Open a few resources to see which ones you rely on most.
              </p>
            ) : (
              <ol className="flex flex-col gap-2">
                {data.topOpened.map((item, index) => (
                  <li key={item.id} className="flex items-center gap-3 text-sm">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-elevated text-xs font-semibold text-muted">
                      {index + 1}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-fg">{item.title}</span>
                    <span className="shrink-0 text-xs text-subtle">{item.domain}</span>
                    <span className="shrink-0 rounded-md bg-accent/10 px-1.5 py-0.5 text-xs font-medium text-accent">
                      {item.opens}×
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </Section>

          <Section title="Most active collections">
            {loading || !data ? (
              <Skeleton className="h-40 rounded-xl" />
            ) : data.activeCollections.length === 0 ? (
              <p className="py-8 text-center text-sm text-subtle">Assign resources to collections to see activity.</p>
            ) : (
              <DomainBars data={data.activeCollections.map((c) => ({ domain: c.name, count: c.count }))} />
            )}
          </Section>
        </div>
      )}
    </div>
  );
}
