"use client";

import * as React from "react";
import { Check, Hash, Pencil, Plus, Tag as TagIcon, Trash2, X } from "lucide-react";
import { useVault } from "@/components/providers/vault-provider";
import { useTagActions } from "@/hooks/use-tags";
import { ResourcesView } from "@/components/dashboard/resources-view";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog, useToast } from "@/components/ui/toast";
import { describeSupabaseError } from "@/lib/errors";
import { TAG_COLORS, tagColor, cn, TAG_NAME_MAX } from "@/lib/tag-helpers";
import type { TagWithCount } from "@/types/database";

export default function TagsPage() {
  const { tags, status } = useVault();
  const { toast } = useToast();
  const { renameTag, deleteTag, findOrCreateTags } = useTagActions();
  const [selectedTagId, setSelectedTagId] = React.useState<string | null>(null);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editValue, setEditValue] = React.useState("");
  const [newName, setNewName] = React.useState("");
  const [creating, setCreating] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<TagWithCount | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const selectedTag = tags.find((t) => t.id === selectedTagId) ?? null;
  const loading = status !== "ready" && tags.length === 0;

  async function handleCreate() {
    if (!newName.trim() || creating) return;
    setCreating(true);
    try {
      await findOrCreateTags([newName]);
      setNewName("");
    } catch (error) {
      const message = describeSupabaseError(error);
      toast({ ...message, variant: "error" });
    } finally {
      setCreating(false);
    }
  }

  async function handleRename(tag: TagWithCount) {
    const name = editValue.trim();
    if (!name || name === tag.name) {
      setEditingId(null);
      return;
    }
    try {
      await renameTag(tag.id, name.slice(0, TAG_NAME_MAX));
    } catch (error) {
      const message = describeSupabaseError(error);
      toast({ ...message, variant: "error" });
    } finally {
      setEditingId(null);
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteTag(deleteTarget.id);
      if (selectedTagId === deleteTarget.id) setSelectedTagId(null);
    } catch (error) {
      const message = describeSupabaseError(error);
      toast({ ...message, variant: "error" });
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title="Tags"
        description="A controlled, color-coded system for labeling everything."
        action={
          <div className="flex items-center gap-2">
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void handleCreate();
              }}
              placeholder="New tag name…"
              maxLength={TAG_NAME_MAX}
              aria-label="New tag name"
              className="w-40 sm:w-52"
            />
            <Button variant="primary" onClick={() => void handleCreate()} loading={creating} disabled={!newName.trim()}>
              <Plus />
              Add tag
            </Button>
          </div>
        }
      />

      {loading ? (
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-7 w-20 rounded-md" />
          ))}
        </div>
      ) : tags.length === 0 ? (
        <EmptyState
          icon={<TagIcon />}
          title="No tags yet"
          description="Create tags like #ai, #frontend or #read-later to slice your vault by topic."
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            {tags.map((tag) => {
              const color = TAG_COLORS[tagColor(tag.name)];
              const active = selectedTagId === tag.id;
              return (
                <span
                  key={tag.id}
                  className={cn(
                    "inline-flex h-7 items-center overflow-hidden rounded-md border text-xs font-medium transition-all",
                    active ? color.active : color.chip
                  )}
                >
                  {editingId === tag.id ? (
                    <span className="flex items-center">
                      <input
                        value={editValue}
                        autoFocus
                        maxLength={TAG_NAME_MAX}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") void handleRename(tag);
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        className="w-24 bg-transparent px-1.5 text-xs outline-none placeholder:text-subtle"
                        aria-label={`Rename tag ${tag.name}`}
                      />
                      <button
                        onClick={() => void handleRename(tag)}
                        aria-label="Save tag name"
                        className="px-1 hover:text-white"
                      >
                        <Check className="size-3" />
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        aria-label="Cancel renaming"
                        className="px-1 hover:text-white"
                      >
                        <X className="size-3" />
                      </button>
                    </span>
                  ) : (
                    <>
                      <button
                        onClick={() => setSelectedTagId(active ? null : tag.id)}
                        aria-pressed={active}
                        className="flex items-center gap-1 px-1.5 py-1"
                      >
                        <Hash className="size-3 opacity-70" />
                        {tag.name}
                        <span className="rounded bg-black/10 px-1 text-[10px] leading-4">
                          {tag.resource_count}
                        </span>
                      </button>
                      <button
                        onClick={() => {
                          setEditingId(tag.id);
                          setEditValue(tag.name);
                        }}
                        aria-label={`Rename ${tag.name}`}
                        className="border-l border-current/20 px-1 py-1 opacity-60 hover:opacity-100"
                      >
                        <Pencil className="size-3" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(tag)}
                        aria-label={`Delete ${tag.name}`}
                        className="px-1 py-1 opacity-60 hover:opacity-100"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    </>
                  )}
                </span>
              );
            })}
          </div>

          <div className="mt-6">
            {selectedTag ? (
              <>
                <h2 className="mb-3 text-sm font-semibold text-fg">
                  Resources tagged{" "}
                  <span className={cn("rounded border px-1.5 py-0.5", TAG_COLORS[tagColor(selectedTag.name)].chip)}>
                    #{selectedTag.name}
                  </span>
                </h2>
                <ResourcesView
                  key={selectedTag.id}
                  tagId={selectedTag.id}
                  showTypeFilter={false}
                  emptyState={{
                    icon: <Hash />,
                    title: `Nothing tagged #${selectedTag.name}`,
                    description: "Open any resource's menu to assign this tag.",
                  }}
                />
              </>
            ) : (
              <p className="text-sm text-muted">
                Select a tag above to browse the resources inside it.
              </p>
            )}
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete this tag?"
        description={
          deleteTarget
            ? `"#${deleteTarget.name}" will be removed from all ${deleteTarget.resource_count} resources using it.`
            : ""
        }
        confirmLabel="Delete tag"
        loading={deleting}
        onConfirm={() => void handleDeleteConfirm()}
      />
    </div>
  );
}
