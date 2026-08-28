"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Folder, Pencil, Plus, Layers } from "lucide-react";
import { useVault } from "@/components/providers/vault-provider";
import { useCollectionActions } from "@/hooks/use-collections";
import { ResourcesView } from "@/components/dashboard/resources-view";
import { CollectionModal } from "@/components/collections/collection-modal";
import { AddResourcesDialog } from "@/components/collections/add-resources-dialog";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { collectionIconFor, collectionIconColor } from "@/lib/constants";
import type { CollectionFormValues } from "@/lib/validations";

export default function CollectionDetailPage() {
  const params = useParams<{ id: string }>();
  const collectionId = params?.id;
  const { collections, status } = useVault();
  const { updateCollection } = useCollectionActions();
  const [modalOpen, setModalOpen] = React.useState(false);
  const [addOpen, setAddOpen] = React.useState(false);

  const isNone = collectionId === "none";
  const loading = status !== "ready";
  const collection = isNone ? null : collections.find((c) => c.id === collectionId);

  if (!loading && !collection && !isNone) {
    return (
      <div className="mx-auto max-w-3xl pt-10">
        <EmptyState
          icon={<Folder />}
          title="Collection not found"
          description="This collection doesn't exist or was deleted."
          action={
            <Button variant="secondary" asChild>
              <Link href="/dashboard/collections">
                <ArrowLeft />
                Back to collections
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  const Icon = isNone ? Layers : collection ? collectionIconFor(collection) : Folder;

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-6">
        <Link
          href="/dashboard/collections"
          className="inline-flex items-center gap-1 text-xs text-subtle transition-colors hover:text-fg"
        >
          <ArrowLeft className="size-3" />
          All collections
        </Link>

        {loading || (!collection && !isNone) ? (
          <div className="mt-4 flex items-center gap-4">
            <Skeleton className="size-14 rounded-2xl" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-3.5 w-24" />
            </div>
          </div>
        ) : isNone ? (
          <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-4">
              <span className="flex size-13 shrink-0 items-center justify-center rounded-2xl bg-zinc-500/10 text-zinc-400">
                <Icon className="size-6" />
              </span>
              <div>
                <h1 className="text-xl font-semibold tracking-tight text-fg sm:text-2xl">No collection</h1>
                <p className="mt-0.5 text-sm text-muted">Resources not assigned to any collection.</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-4">
              <span
                className={`flex size-13 shrink-0 items-center justify-center rounded-2xl ${collectionIconColor(0)}`}
              >
                <Icon className="size-6" />
              </span>
              <div>
                <h1 className="text-xl font-semibold tracking-tight text-fg sm:text-2xl">
                  {collection!.name}
                </h1>
                <p className="mt-0.5 text-sm text-muted">
                  {collection!.resource_count}{" "}
                  {collection!.resource_count === 1 ? "resource" : "resources"}
                  {collection!.description ? <span className="text-subtle"> · {collection!.description}</span> : null}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="primary" onClick={() => setAddOpen(true)}>
                <Layers />
                Add resources
              </Button>
              <Button variant="secondary" onClick={() => setModalOpen(true)}>
                <Pencil />
                Edit collection
              </Button>
            </div>
          </div>
        )}
      </div>

      {isNone ? (
        <ResourcesView
          key="none"
          hideAssignedFromNone
          emptyState={{
            icon: <Folder />,
            title: "No unassigned resources",
            description: "Everything is organized — all resources are in a collection.",
          }}
        />
      ) : collection ? (
        <ResourcesView
          key={collection.id}
          collectionId={collection.id}
          emptyState={{
            icon: <Plus />,
            title: "Bring something here",
            description: `This collection is empty — open any resource's ••• menu → Collection → "${collection!.name}" to add it, or use "Add resources".`,
          }}
        />
      ) : null}

      {collection && !isNone ? (
        <>
          <CollectionModal
            open={modalOpen}
            onOpenChange={setModalOpen}
            collection={collection}
            onSubmit={async (values: CollectionFormValues) => {
              await updateCollection(collection.id, values);
            }}
          />
          <AddResourcesDialog
            open={addOpen}
            onOpenChange={setAddOpen}
            collectionId={collection.id}
            collectionName={collection.name}
          />
        </>
      ) : null}
    </div>
  );
}
