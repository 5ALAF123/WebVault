"use client";

import * as React from "react";
import { useVault } from "@/components/providers/vault-provider";
import { StatsGrid } from "@/components/dashboard/stat-card";
import {
  ActivityFeed,
  CollectionsOverview,
  RecentlyAdded,
} from "@/components/dashboard/overview-widgets";
import { TypeDistributionChart } from "@/components/charts/charts";
import { PageHeader } from "@/components/dashboard/page-header";
import { useStats } from "@/hooks/use-stats";
import { Skeleton } from "@/components/ui/skeleton";

export default function OverviewPage() {
  const { profile, user } = useVault();
  const { stats, distribution } = useStats();

  const firstName = (profile?.display_name ?? user?.email ?? "there").split(/[\s@.]/)[0];

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title={`Welcome back, ${firstName}`}
        description="Here's what's happening in your vault."
      />

      <StatsGrid stats={stats} loading={false} />

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <section
          aria-label="Recently added"
          className="rounded-2xl border border-line bg-surface p-5 shadow-card lg:col-span-2"
        >
          <h2 className="mb-4 text-sm font-semibold text-fg">Recently Added</h2>
          <React.Suspense fallback={<Skeleton className="h-40 rounded-xl" />}>
            <RecentlyAdded />
          </React.Suspense>
        </section>

        <section aria-label="Activity" className="rounded-2xl border border-line bg-surface p-5 shadow-card">
          <h2 className="mb-4 text-sm font-semibold text-fg">Activity</h2>
          <ActivityFeed />
        </section>

        <section
          aria-label="Most used collections"
          className="rounded-2xl border border-line bg-surface p-5 shadow-card"
        >
          <h2 className="mb-4 text-sm font-semibold text-fg">Collections</h2>
          <CollectionsOverview />
        </section>

        <section
          aria-label="Resource distribution"
          className="rounded-2xl border border-line bg-surface p-5 shadow-card lg:col-span-2"
        >
          <h2 className="mb-4 text-sm font-semibold text-fg">Resource Distribution</h2>
          <TypeDistributionChart data={distribution} />
        </section>
      </div>
    </div>
  );
}
