"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/ui/toast";
import { collectionIconFor, collectionIconColor } from "@/lib/constants";
import type { CollectionWithCount } from "@/types/database";

interface CollectionCardProps {
  collection: CollectionWithCount;
  index: number;
  onEdit: (collection: CollectionWithCount) => void;
  onDelete: (id: string) => Promise<void>;
}

export function CollectionCard({ collection, index, onEdit, onDelete }: CollectionCardProps) {
  const Icon = collectionIconFor(collection);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  async function handleDelete() {
    setDeleting(true);
    try {
      await onDelete(collection.id);
    } finally {
      setDeleting(false);
      setConfirmOpen(false);
    }
  }

  return (
    <>
      <motion.a
        href={`/dashboard/collections/${collection.id}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.3), ease: [0.16, 1, 0.3, 1] }}
        whileHover={{ y: -2 }}
        className="group relative flex flex-col rounded-2xl border border-line bg-surface p-4 shadow-card transition-colors hover:border-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
      >
        <div className="flex items-start gap-3">
          <span
            className={`flex size-10 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105 ${collectionIconColor(index)}`}
          >
            <Icon className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-semibold text-fg">{collection.name}</h3>
            <p className="text-xs text-subtle">
              {collection.resource_count} {collection.resource_count === 1 ? "resource" : "resources"}
            </p>
          </div>
          <div onClick={(e) => e.preventDefault()} role="presentation">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  aria-label={`Actions for ${collection.name}`}
                  className="rounded-lg p-1 text-subtle opacity-0 transition-opacity hover:bg-elevated hover:text-fg focus-visible:opacity-100 group-hover:opacity-100"
                >
                  <MoreHorizontal className="size-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => onEdit(collection)}>
                  <Pencil />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem destructive onSelect={() => setConfirmOpen(true)}>
                  <Trash2 />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        {collection.description ? (
          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-muted">
            {collection.description}
          </p>
        ) : null}
      </motion.a>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete this collection?"
        description={`"${collection.name}" will be removed. Resources inside are kept and simply lose their collection.`}
        confirmLabel="Delete collection"
        loading={deleting}
        onConfirm={() => void handleDelete()}
      />
    </>
  );
}

export function CollectionCardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-line bg-surface p-4">
      <div className="flex items-center gap-3">
        <div className="size-10 rounded-xl bg-elevated" />
        <div className="flex-1 space-y-1.5">
          <div className="h-3.5 w-1/2 rounded bg-elevated" />
          <div className="h-2.5 w-1/3 rounded bg-elevated" />
        </div>
      </div>
    </div>
  );
}
