"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ExternalLink, Folder } from "lucide-react";
import { FavoriteButton } from "@/components/resources/favorite-button";
import { ResourceActionsMenu } from "@/components/resources/resource-actions-menu";
import { TagChip, TypeBadge } from "@/components/resources/type-badge";
import { typeMeta } from "@/lib/constants";
import type { Resource } from "@/types/database";
import { cn, timeAgo } from "@/lib/utils";

interface ResourceCardProps {
  resource: Resource;
  view: "grid" | "compact" | "list";
  index: number;
  onFavoriteToggle: (resource: Resource) => void;
  onOpen?: (resource: Resource) => void;
  onLocalPatch: (id: string, patch: Partial<Resource>) => void;
  onLocalRemove: (id: string) => void;
}

export function ResourceCard({
  resource,
  view,
  index,
  onFavoriteToggle,
  onOpen,
  onLocalPatch,
  onLocalRemove,
}: ResourceCardProps) {
  const meta = typeMeta(resource.resource_type);
  const collection = resource.collections[0];

  async function handleCardOpen() {
    if (onOpen) {
      onOpen(resource);
      return;
    }
    window.open(resource.url, "_blank", "noopener,noreferrer");
  }

  const shared = { resource, onLocalPatch, onLocalRemove };

  if (view === "list") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: Math.min(index * 0.02, 0.2), ease: "easeOut" }}
        className="group flex items-center gap-3 rounded-xl border border-line bg-surface px-3.5 py-2.5 shadow-sm transition-all hover:border-line-strong hover:bg-elevated/40"
        onClick={() => void handleCardOpen()}
        onKeyDown={(e) => {
          if (e.key === "Enter") void handleCardOpen();
        }}
        tabIndex={0}
        role="link"
      >
        <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", meta.iconClass)}>
          <meta.icon className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-fg">{resource.title}</p>
          <p className="truncate text-xs text-subtle">
            {resource.domain}
            {collection ? (
              <span className="text-subtle"> · {collection.name}</span>
            ) : null}
          </p>
        </div>
        <div className="hidden items-center gap-1 md:flex">
          {resource.tags.slice(0, 3).map((tag) => (
            <TagChip key={tag.id} name={tag.name} />
          ))}
        </div>
        <TypeBadge type={resource.resource_type} className="hidden sm:inline-flex" />
        <span className="hidden w-14 shrink-0 text-right text-[11px] text-subtle lg:block">
          {timeAgo(resource.created_at)}
        </span>
        <div
          className="flex shrink-0 items-center gap-0.5"
          onClick={(e) => e.stopPropagation()}
          role="presentation"
        >
          <FavoriteButton
            isFavorite={resource.is_favorite}
            label={resource.title}
            onToggle={() => onFavoriteToggle(resource)}
          />
          <ResourceActionsMenu {...shared} />
        </div>
      </motion.div>
    );
  }

  if (view === "compact") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25, delay: Math.min(index * 0.03, 0.3), ease: "easeOut" }}
        whileHover={{ y: -2 }}
        className="group relative flex cursor-pointer flex-col rounded-xl border border-line bg-surface p-3 shadow-card transition-colors hover:border-line-strong"
        onClick={() => void handleCardOpen()}
        onKeyDown={(e) => {
          if (e.key === "Enter") void handleCardOpen();
        }}
        tabIndex={0}
        role="link"
      >
        <div className="flex items-center gap-2">
          <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-lg transition-transform group-hover:scale-110", meta.iconClass)}>
            <meta.icon className="size-3.5" />
          </span>
          <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-fg">{resource.title}</span>
          <FavoriteButton
            isFavorite={resource.is_favorite}
            label={resource.title}
            onToggle={() => onFavoriteToggle(resource)}
          />
          <ResourceActionsMenu {...shared} />
        </div>
        <div className="mt-2 flex items-center gap-1.5">
          <TypeBadge type={resource.resource_type} />
          <span className="truncate text-[11px] text-subtle">{resource.domain}</span>
          {collection ? (
            <>
              <Folder className="ml-auto size-3 shrink-0 text-subtle" />
              <span className="max-w-20 truncate text-[11px] text-subtle">{collection.name}</span>
            </>
          ) : null}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.4), ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -3 }}
      onClick={() => void handleCardOpen()}
      onKeyDown={(e) => {
        if (e.key === "Enter") void handleCardOpen();
      }}
      tabIndex={0}
      role="link"
      aria-label={`Open ${resource.title}`}
      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition-colors hover:border-line-strong hover:shadow-pop focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
    >
      <div className="relative h-32 overflow-hidden border-b border-line bg-gradient-to-br from-elevated to-surface">
        {resource.thumbnail_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={resource.thumbnail_url}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        ) : null}
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-0 flex items-center justify-center",
            resource.thumbnail_url && "opacity-0"
          )}
        >
          <meta.icon className={cn("size-9 opacity-60 transition-transform duration-300 group-hover:scale-110")} />
        </div>
        <div className="absolute right-2 top-2 flex items-center gap-1 rounded-lg bg-background/70 p-0.5 backdrop-blur-sm">
          <FavoriteButton
            isFavorite={resource.is_favorite}
            label={resource.title}
            onToggle={() => onFavoriteToggle(resource)}
          />
          <ResourceActionsMenu {...shared} />
        </div>
        <div className="absolute bottom-2 left-2">
          <TypeBadge type={resource.resource_type} className="bg-background/80 backdrop-blur-sm" />
        </div>
      </div>

      <div className="flex min-h-24 flex-1 flex-col p-3.5">
        <h3 className="line-clamp-1 text-sm font-semibold text-fg">{resource.title}</h3>
        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-subtle">
          <ExternalLink className="size-3" />
          <span className="truncate">{resource.domain}</span>
          <span className="ml-auto shrink-0">{timeAgo(resource.created_at)}</span>
        </div>
        {resource.description ? (
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">{resource.description}</p>
        ) : null}
        <div className="mt-auto flex items-center gap-1 pt-3">
          {resource.tags.slice(0, 3).map((tag) => (
            <TagChip key={tag.id} name={tag.name} />
          ))}
          {resource.tags.length > 3 ? (
            <span className="text-[11px] text-subtle">+{resource.tags.length - 3}</span>
          ) : null}
          {collection && resource.tags.length === 0 ? (
            <span className="inline-flex items-center gap-1 rounded-md border border-line px-1.5 py-0.5 text-[11px] text-muted">
              <Folder className="size-3" />
              <span className="max-w-24 truncate">{collection.name}</span>
            </span>
          ) : null}
        </div>
      </div>
    </motion.article>
  );
}

export function ResourceCardSkeleton({ view }: { view: "grid" | "compact" | "list" }) {
  if (view === "list") {
    return (
      <div className="flex animate-pulse items-center gap-3 rounded-xl border border-line bg-surface px-3.5 py-2.5">
        <div className="size-8 rounded-lg bg-elevated" />
        <div className="flex-1 space-y-1.5">
          <div className="h-3.5 w-2/5 rounded bg-elevated" />
          <div className="h-2.5 w-1/5 rounded bg-elevated" />
        </div>
        <div className="hidden size-5 rounded-full bg-elevated sm:block" />
      </div>
    );
  }
  if (view === "compact") {
    return (
      <div className="animate-pulse rounded-xl border border-line bg-surface p-3">
        <div className="flex items-center gap-2">
          <div className="size-7 rounded-lg bg-elevated" />
          <div className="h-3.5 flex-1 rounded bg-elevated" />
        </div>
        <div className="mt-3 h-3 w-3/4 rounded bg-elevated" />
      </div>
    );
  }
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
      <div className="h-32 bg-elevated" />
      <div className="space-y-2.5 p-3.5">
        <div className="h-3.5 w-3/4 rounded bg-elevated" />
        <div className="h-2.5 w-1/2 rounded bg-elevated" />
        <div className="h-2.5 w-full rounded bg-elevated" />
        <div className="flex gap-1.5 pt-1">
          <div className="h-4 w-12 rounded-md bg-elevated" />
          <div className="h-4 w-14 rounded-md bg-elevated" />
        </div>
      </div>
    </div>
  );
}
