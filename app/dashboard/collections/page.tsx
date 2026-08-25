"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { useVault } from "@/components/providers/vault-provider";
import { useCollectionActions } from "@/hooks/use-collections";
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

export default function CollectionsPage() {
  const { collections, status } = useVault();
  const { createCollection, updateCollection, deleteCollection } = useCollectionActions();
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<CollectionRow | null>(null);

  const loading = status !== "ready" && collections.length === 0;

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
          {collections.map((collection, index) => (
            <CollectionCard
              key={collection.id}
              collection={collection}
              index={index}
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
