"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  ArchiveRestore,
  ExternalLink,
  FolderInput,
  MoreHorizontal,
  Tags as TagsIcon,
  Pencil,
  Trash2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmDialog, useToast } from "@/components/ui/toast";
import { useVault } from "@/components/providers/vault-provider";
import { useResourceActions, notifyResourcesChanged } from "@/hooks/use-resources";
import { useResourceUI } from "@/components/resources/resource-ui-provider";
import { describeSupabaseError } from "@/lib/errors";
import type { Resource, TagRow, CollectionWithCount } from "@/types/database";

interface ResourceActionsMenuProps {
  resource: Resource;
  onLocalPatch?: (id: string, patch: Partial<Resource>) => void;
  onLocalRemove?: (id: string) => void;
}

export function ResourceActionsMenu({ resource, onLocalPatch, onLocalRemove }: ResourceActionsMenuProps) {
  const { toast } = useToast();
  const actions = useResourceActions();
  const { openEditResource } = useResourceUI();
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  async function handleOpen() {
    try {
      await actions.markOpened(resource.id);
    } catch {
      return;
    }
    window.open(resource.url, "_blank", "noopener,noreferrer");
    onLocalPatch?.(resource.id, { last_opened_at: new Date().toISOString() });
  }

  async function handleArchiveToggle() {
    try {
      await actions.toggleArchive(resource.id, resource.is_archived);
      onLocalRemove?.(resource.id);
      toast({
        title: resource.is_archived ? "Restored from archive" : "Moved to archive",
        variant: "success",
      });
      notifyResourcesChanged();
    } catch (error) {
      const message = describeSupabaseError(error);
      toast({ ...message, variant: "error" });
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await actions.deleteResource(resource.id);
      onLocalRemove?.(resource.id);
      toast({ title: "Resource deleted", variant: "success" });
      notifyResourcesChanged();
    } catch (error) {
      const message = describeSupabaseError(error);
      toast({ ...message, variant: "error" });
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            aria-label={`More actions for ${resource.title}`}
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
            }}
            className="flex size-7 items-center justify-center rounded-lg text-subtle transition-colors hover:bg-elevated hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <MoreHorizontal className="size-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
          <DropdownMenuItem onSelect={() => void handleOpen()}>
            <ExternalLink />
            Open
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => openEditResource(resource)}>
            <Pencil />
            Edit
          </DropdownMenuItem>
          <CollectionSubmenu resource={resource} />
          <TagsSubmenu resource={resource} />
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => void handleArchiveToggle()}>
            {resource.is_archived ? <ArchiveRestore /> : <Archive />}
            {resource.is_archived ? "Restore" : "Archive"}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem destructive onSelect={() => setConfirmDelete(true)}>
            <Trash2 />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete this resource?"
        description={`"${resource.title}" will be permanently removed from your vault. This cannot be undone.`}
        confirmLabel="Delete forever"
        loading={deleting}
        onConfirm={() => void handleDelete()}
      />
    </>
  );
}

function CollectionSubmenu({ resource }: { resource: Resource }) {
  const router = useRouter();
  const { supabase, collections, refreshCollections } = useVault();
  const { toast } = useToast();

  async function assign(collectionId: string | null) {
    if (!supabase) return;
    const { error } = await supabase.from("collection_resources").delete().eq("resource_id", resource.id);
    if (error) {
      const message = describeSupabaseError(error);
      toast({ ...message, variant: "error" });
      return;
    }
    if (collectionId) {
      const { error: insertError } = await supabase
        .from("collection_resources")
        .insert({ collection_id: collectionId, resource_id: resource.id });
      if (insertError) {
        const message = describeSupabaseError(insertError);
        toast({ ...message, variant: "error" });
        return;
      }
    }
    await refreshCollections();
    notifyResourcesChanged();
    toast({
      title: collectionId ? "Added to collection" : "Removed from collection",
      variant: "success",
    });
  }

  const currentId = resource.collections[0]?.id ?? null;

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <FolderInput />
        Collection
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent className="max-h-64 overflow-y-auto scrollbar-thin">
        <DropdownMenuLabel>Move to</DropdownMenuLabel>
        <DropdownMenuItem
          onSelect={() => void assign(null)}
          className={currentId === null ? "text-accent" : undefined}
        >
          None
        </DropdownMenuItem>
        {(collections as CollectionWithCount[]).map((collection) => (
          <DropdownMenuItem
            key={collection.id}
            onSelect={() => void assign(collection.id)}
            className={currentId === collection.id ? "text-accent" : undefined}
          >
            {collection.name}
          </DropdownMenuItem>
        ))}
        {collections.length === 0 ? (
          <button
            onClick={() => router.push("/dashboard/collections")}
            className="w-full px-2 py-1.5 text-left text-xs text-subtle hover:text-fg"
          >
            Create a collection first →
          </button>
        ) : null}
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}

function TagsSubmenu({ resource }: { resource: Resource }) {
  const { supabase, tags, refreshTags } = useVault();
  const { toast } = useToast();

  async function toggle(tagId: string) {
    if (!supabase) return;
    const has = resource.tags.some((t) => t.id === tagId);
    if (has) {
      const { error } = await supabase
        .from("resource_tags")
        .delete()
        .eq("resource_id", resource.id)
        .eq("tag_id", tagId);
      if (error) {
        const message = describeSupabaseError(error);
        toast({ ...message, variant: "error" });
        return;
      }
    } else {
      const { error } = await supabase
        .from("resource_tags")
        .insert({ resource_id: resource.id, tag_id: tagId });
      if (error && error.code !== "23505") {
        const message = describeSupabaseError(error);
        toast({ ...message, variant: "error" });
        return;
      }
    }
    await refreshTags();
    notifyResourcesChanged();
  }

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <TagsIcon />
        Tags
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent className="max-h-64 overflow-y-auto scrollbar-thin">
        {tags.length === 0 ? (
          <p className="px-2 py-1.5 text-xs leading-relaxed text-subtle">
            No tags yet — add some while editing a resource.
          </p>
        ) : null}
        {(tags as TagRow[]).map((tag) => (
          <DropdownMenuItem key={tag.id} onSelect={() => void toggle(tag.id)}>
            <span className="flex w-full items-center justify-between">
              #{tag.name}
              {resource.tags.some((t) => t.id === tag.id) ? (
                <span className="text-[10px] text-accent">added</span>
              ) : null}
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}
