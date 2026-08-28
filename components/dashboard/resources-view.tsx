"use client";

import * as React from "react";
import { AnimatePresence } from "framer-motion";
import { LayoutGrid, List, Rows3, SearchX } from "lucide-react";
import {
  useResourceList,
  useResourceActions,
  notifyResourcesChanged,
  RESOURCE_SELECT,
  mapResourceRow,
} from "@/hooks/use-resources";
import { ResourceCard, ResourceCardSkeleton } from "@/components/resources/resource-card";
import {
  consumePendingResourceAction,
} from "@/components/dashboard/command-palette";
import { useResourceUI } from "@/components/resources/resource-ui-provider";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/select";
import { Tooltip } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { describeSupabaseError } from "@/lib/errors";
import { RESOURCE_TYPE_LIST, SORT_OPTIONS } from "@/lib/constants";
import type { Resource, ResourceType, ViewMode, SortKey } from "@/types/database";
import { cn } from "@/lib/utils";

interface ResourcesViewProps {
  archived?: boolean;
  favoriteOnly?: boolean;
  collectionId?: string;
  tagId?: string;
  showTypeFilter?: boolean;
  showSearch?: boolean;
  sortOverride?: SortKey;
  hideAssignedFromNone?: boolean;
  emptyState: {
    icon: React.ReactNode;
    title: string;
    description: string;
    action?: React.ReactNode;
  };
}

export function ResourcesView({
  archived = false,
  favoriteOnly = false,
  collectionId,
  tagId,
  showTypeFilter = true,
  showSearch = true,
  sortOverride,
  hideAssignedFromNone = false,
  emptyState,
}: ResourcesViewProps) {
  const { toast } = useToast();
  const actions = useResourceActions();
  const { openAddResource, openResourceDetails } = useResourceUI();
  const [viewMode] = useLocalStorage<ViewMode>("webvault-view-mode", "grid");
  const [sortKey, setSortKey] = useLocalStorage<SortKey>("webvault-sort", "newest");
  const [searchInput, setSearchInput] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState<ResourceType[]>([]);

  React.useEffect(() => {
    const timer = window.setTimeout(() => setSearch(searchInput), 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const filters = React.useMemo(
    () => ({
      archived,
      favoriteOnly,
      collectionId: collectionId ?? null,
      tagIds: tagId ? [tagId] : [],
      types: typeFilter,
      sort: sortOverride ?? sortKey,
      search,
    }),
    [archived, favoriteOnly, collectionId, tagId, typeFilter, sortKey, search, sortOverride]
  );

  const { items: rawItems, loading, error, hasMore, loadMore, patchLocal, removeLocal } =
    useResourceList(filters);

  const items = React.useMemo(() => {
    if (hideAssignedFromNone) return rawItems.filter((r) => r.collections.length === 0);
    return rawItems;
  }, [rawItems, hideAssignedFromNone]);

  React.useEffect(() => {
    const pending = consumePendingResourceAction();
    if (!pending) return;
    if (pending.action === "add") {
      openAddResource();
      return;
    }
    if (pending.action === "open" && pending.resourceId) {
      const client = getSupabaseBrowserClient();
      if (!client) return;
      void (async () => {
        const { data } = await client
          .from("resources")
          .select(RESOURCE_SELECT)
          .eq("id", pending.resourceId!)
          .maybeSingle();
        if (data) openResourceDetails(mapResourceRow(data as unknown as Parameters<typeof mapResourceRow>[0]));
      })();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleFavoriteToggle(resource: Resource) {
    patchLocal(resource.id, { is_favorite: !resource.is_favorite });
    try {
      await actions.toggleFavorite(resource.id, resource.is_favorite);
      if (!favoriteOnly) notifyResourcesChanged();
    } catch (err) {
      patchLocal(resource.id, { is_favorite: resource.is_favorite });
      const message = describeSupabaseError(err);
      toast({ ...message, variant: "error" });
    }
  }

  if (error) {
    return (
      <EmptyState
        icon={<SearchX />}
        title="Couldn't load your resources"
        description={describeSupabaseError(new Error(error)).description}
        action={
          <Button variant="primary" onClick={() => notifyResourcesChanged()}>
            Try again
          </Button>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {showSearch ? (
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Filter these resources…"
            aria-label="Filter resources"
            className={cn(
              "h-9 min-w-0 flex-1 basis-48 rounded-lg border border-line bg-surface px-3 text-sm text-fg shadow-sm transition-colors",
              "placeholder:text-subtle focus-visible:border-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/25"
            )}
          />
        ) : null}

        {showTypeFilter ? (
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-thin">
            {RESOURCE_TYPE_LIST.slice(0, 6).map((type) => {
              const active = typeFilter.includes(type.value);
              return (
                <Tooltip key={type.value} content={type.label}>
                  <button
                    onClick={() =>
                      setTypeFilter((prev) =>
                        prev.includes(type.value)
                          ? prev.filter((t) => t !== type.value)
                          : [...prev, type.value]
                      )
                    }
                    aria-pressed={active}
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-lg border transition-all active:scale-95",
                      active
                        ? "border-accent/40 bg-accent/15 text-accent"
                        : "border-line bg-surface text-subtle hover:text-fg"
                    )}
                    aria-label={`Filter by ${type.label}`}
                  >
                    <type.icon className="size-3.5" />
                  </button>
                </Tooltip>
              );
            })}
            {typeFilter.length > 0 ? (
              <button
                onClick={() => setTypeFilter([])}
                className="shrink-0 rounded-lg px-2 py-1.5 text-xs font-medium text-accent hover:underline"
              >
                Clear
              </button>
            ) : null}
          </div>
        ) : null}

        <div className="ml-auto flex shrink-0 items-center gap-2">
          {sortOverride ? null : (
            <Select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
              options={SORT_OPTIONS}
              aria-label="Sort resources"
              className="w-36"
            />
          )}
          <ViewSwitcher />
        </div>
      </div>

      {!loading && items.length === 0 ? (
        <EmptyState
          icon={emptyState.icon}
          title={emptyState.title}
          description={emptyState.description}
          action={emptyState.action}
        />
      ) : (
        <>
          <AnimatePresence mode="popLayout">
            <div
              key={viewMode}
              className={
                viewMode === "grid"
                  ? "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
                  : viewMode === "compact"
                    ? "grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                    : "flex flex-col gap-2"
              }
            >
              {items.map((resource, index) => (
                <ResourceCard
                  key={resource.id}
                  resource={resource}
                  view={viewMode}
                  index={index}
                  onFavoriteToggle={(r) => void handleFavoriteToggle(r)}
                  onLocalPatch={patchLocal}
                  onLocalRemove={removeLocal}
                />
              ))}
              {loading
                ? Array.from({ length: viewMode === "list" ? 6 : 8 }).map((_, i) => (
                    <ResourceCardSkeleton key={`skeleton-${i}`} view={viewMode} />
                  ))
                : null}
            </div>
          </AnimatePresence>

          {hasMore && !loading ? (
            <div className="mt-2 flex justify-center">
              <Button variant="secondary" onClick={loadMore}>
                Load more
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

function ViewSwitcher() {
  const [viewMode, setViewMode, hydrated] = useLocalStorage<ViewMode>("webvault-view-mode", "grid");

  const modes: { value: ViewMode; icon: typeof LayoutGrid; label: string }[] = [
    { value: "grid", icon: LayoutGrid, label: "Grid" },
    { value: "compact", icon: Rows3, label: "Compact" },
    { value: "list", icon: List, label: "List" },
  ];

  return (
    <div
      role="radiogroup"
      aria-label="View mode"
      className="flex h-9 items-center rounded-lg border border-line bg-surface p-0.5 shadow-sm"
    >
      {modes.map((mode) => {
        const active = hydrated && viewMode === mode.value;
        return (
          <Tooltip key={mode.value} content={mode.label}>
            <button
              role="radio"
              aria-checked={active}
              aria-label={`${mode.label} view`}
              onClick={() => setViewMode(mode.value)}
              className={cn(
                "flex size-7 items-center justify-center rounded-md transition-all",
                active ? "bg-elevated text-fg shadow-sm" : "text-subtle hover:text-fg"
              )}
            >
              <mode.icon className="size-3.5" />
            </button>
          </Tooltip>
        );
      })}
    </div>
  );
}

