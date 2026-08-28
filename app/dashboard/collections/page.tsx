"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { useVault } from "@/components/providers/vault-provider";
import { useCollectionActions } from "@/hooks/use-collections";
import Link from "next/link";
import { Layers } from "lucide-react";
import {
  CollectionCard,
  CollectionCardSkeleton,
} from "@/components/collections/collection-card";
import { CollectionModal } from "@/components/collections/collection-modal";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import type { CollectionFormValues } from "@/lib/validations";
import type { CollectionRow } from "@/types/database";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { RESOURCE_SELECT, mapResourceRow } from "@/hooks/use-resources";

export default function CollectionsPage() {
  const { collections, status } = useVault();
  const { createCollection, updateCollection, deleteCollection } = useCollectionActions();
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<CollectionRow | null>(null);

  const loading = status !== "ready" && collections.length === 0;
  const [noneCount, setNoneCount] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (status !== "ready") return;
    let active = true;
    async function loadNoneCount() {
      const client = getSupabaseBrowserClient();
      if (!client) return;
      const { data } = await client.from("resources").select(RESOURCE_SELECT).eq("is_archived", false).limit(200);
      if (!active) return;
      const all = ((data ?? []) as unknown as Parameters<typeof mapResourceRow>[0][]).map(mapResourceRow);
      setNoneCount(all.filter((r) => r.collections.length === 0).length);
    }
    void loadNoneCount();
    const handler = () => void loadNoneCount();
    window.addEventListener("webvault:resources-changed", handler);
    return () => {
      active = false;
      window.removeEventListener("webvault:resources-changed", handler);
    };
  }, [status, collections]);

  async function handleSubmit(values: CollectionFormValues) {
    if (editTarget) await updateCollection(editTarget.id, values);
    else await createCollection({ ...values });
    setEditTarget(null);
  }

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title="Collections"
        description="Group related resources into focused spaces."
        action={
          <Button
            variant="primary"
            onClick={() => {
              setEditTarget(null);
              setModalOpen(true);
            }}
          >
            <Plus />
            New collection
          </Button>
        }
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <CollectionCardSkeleton key={i} />
          ))}
        </div>
      ) : collections.length === 0 ? (
        <EmptyState
          icon={<Plus />}
          title="Create your first collection"
          description='Collections are folders for your vault — try "AI Tools", "Web Development", or "Design Inspiration".'
          action={
            <Button variant="primary" onClick={() => setModalOpen(true)}>
              <Plus />
              New collection
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            href="/dashboard/collections/none"
            className="group relative flex flex-col rounded-2xl border border-dashed border-line bg-surface/50 p-4 shadow-sm transition-colors hover:border-line-strong hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-zinc-500/10 text-zinc-400">
                <Layers className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-semibold text-fg">No collection</h3>
                <p className="text-xs text-subtle">
                  {noneCount === null ? "…" : `${noneCount} ${noneCount === 1 ? "resource" : "resources"}`}
                </p>
              </div>
            </div>
            <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-muted">
              Resources not in any collection — add them to a collection to organize them.
            </p>
          </Link>
          {collections.map((collection, index) => (
            <CollectionCard
              key={collection.id}
              collection={collection}
              index={index + 1}
              onEdit={(c) => {
                setEditTarget(c);
                setModalOpen(true);
              }}
              onDelete={deleteCollection}
            />
          ))}
        </div>
      )}

      <CollectionModal
        open={modalOpen}
        onOpenChange={(open) => {
          setModalOpen(open);
          if (!open) setEditTarget(null);
        }}
        collection={editTarget}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
