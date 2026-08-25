"use client";

import * as React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ExternalLink, FolderPlus, Sparkles } from "lucide-react";
import { useVault } from "@/components/providers/vault-provider";
import { collectionIconFor, collectionIconColor, typeMeta } from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";
import { useActivity } from "@/hooks/use-stats";
import { useResourceList, useResourceActions } from "@/hooks/use-resources";
import type { ActivityEvent } from "@/types/database";
import { cn } from "@/lib/utils";

export function RecentlyAdded() {
  const { status } = useVault();
  const actions = useResourceActions();
  const filters = React.useMemo(() => ({ sort: "newest" as const }), []);
  const { items, loading, patchLocal } = useResourceList(filters);

  if (loading && status !== "ready") {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-12 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {items.slice(0, 6).map((resource, index) => {
        const meta = typeMeta(resource.resource_type);
        return (
          <motion.li
            key={resource.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25, delay: index * 0.05 }}
          >
            <button
              onClick={() => {
                window.open(resource.url, "_blank", "noopener noreferrer");
                void actions.markOpened(resource.id).then(() => patchLocal(resource.id, {}));
              }}
              className="group flex w-full items-center gap-3 rounded-xl border border-transparent px-2 py-2 text-left transition-colors hover:border-line hover:bg-elevated/50"
            >
              <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", meta.iconClass)}>
                <meta.icon className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-fg">{resource.title}</span>
                <span className="block truncate text-xs text-subtle">{resource.domain}</span>
              </span>
              <ExternalLink className="size-3.5 shrink-0 text-subtle opacity-0 transition-opacity group-hover:opacity-100" />
            </button>
          </motion.li>
        );
      })}
    </ul>
  );
}

export function CollectionsOverview() {
  const { collections, status } = useVault();

  if (status !== "ready") {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-16 rounded-xl" />
        ))}
      </div>
    );
  }

  const top = [...collections].sort((a, b) => b.resource_count - a.resource_count).slice(0, 4);
  if (top.length === 0) {
    return <p className="text-sm text-subtle">No collections yet — create one to group related resources.</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {top.map((collection, index) => {
        const Icon = collectionIconFor(collection);
        return (
          <motion.a
            key={collection.id}
            href={`/dashboard/collections/${collection.id}`}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25, delay: index * 0.05 }}
            whileHover={{ y: -2 }}
            className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3 shadow-card transition-colors hover:border-line-strong"
          >
            <span className={cn("flex size-9 items-center justify-center rounded-lg", collectionIconColor(index))}>
              <Icon className="size-4.5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-fg">{collection.name}</span>
              <span className="text-xs text-subtle">
                {collection.resource_count} {collection.resource_count === 1 ? "item" : "items"}
              </span>
            </span>
          </motion.a>
        );
      })}
      {collections.length === 0 ? (
        <Link
          href="/dashboard/collections"
          className="col-span-full flex items-center gap-2 text-sm text-accent hover:underline"
        >
          <FolderPlus className="size-4" /> Create your first collection
        </Link>
      ) : null}
    </div>
  );
}

const ACTIVITY_ICONS: Record<ActivityEvent["kind"], React.ReactNode> = {
  resource_added: <Sparkles className="size-3.5" />,
  collection_created: <FolderPlus className="size-3.5" />,
  resource_opened: <ExternalLink className="size-3.5" />,
  milestone: <Sparkles className="size-3.5" />,
};

export function ActivityFeed() {
  const { events, loading } = useActivity();

  if (loading) {
    return (
      <div className="flex flex-col gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="size-7 rounded-full" />
            <Skeleton className="h-3 flex-1" />
          </div>
        ))}
      </div>
    );
  }

  if (events.length === 0) {
    return <p className="text-sm text-subtle">Your activity will appear here as you build your vault.</p>;
  }

  return (
    <ol className="relative flex flex-col gap-0">
      <span aria-hidden="true" className="absolute bottom-3 left-[13px] top-3 w-px bg-line" />
      {events.map((event, index) => (
        <motion.li
          key={`${event.id}-${index}`}
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.22, delay: index * 0.04 }}
          className="relative z-10 flex items-start gap-3 pb-3 last:pb-0"
        >
          <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-line bg-elevated text-muted [&_svg]:size-3.5">
            {ACTIVITY_ICONS[event.kind]}
          </span>
          <p className="min-w-0 flex-1 pt-1 text-xs leading-relaxed text-muted">{event.message}</p>
        </motion.li>
      ))}
    </ol>
  );
}
