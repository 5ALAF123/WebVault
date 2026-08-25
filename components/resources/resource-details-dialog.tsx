"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Archive,
  ArchiveRestore,
  CalendarDays,
  ExternalLink,
  Eye,
  Folder,
  Pencil,
} from "lucide-react";
import { useVault } from "@/components/providers/vault-provider";
import { FavoriteButton } from "@/components/resources/favorite-button";
import { CopyButton } from "@/components/resources/copy-button";
import { TagChip, TypeBadge } from "@/components/resources/type-badge";
import { ResourceActionsMenu } from "@/components/resources/resource-actions-menu";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { useResourceActions, notifyResourcesChanged } from "@/hooks/use-resources";
import { describeSupabaseError } from "@/lib/errors";
import type { Resource } from "@/types/database";
import { formatDate, formatDateTime, timeAgo } from "@/lib/utils";

interface ResourceDetailsDialogProps {
  resource: Resource | null;
  onOpenChange: (open: boolean) => void;
  onEdit: (resource: Resource) => void;
}

export function ResourceDetailsDialog({ resource, onOpenChange, onEdit }: ResourceDetailsDialogProps) {
  const { supabase } = useVault();
  const { toast } = useToast();
  const actions = useResourceActions();
  const [viewCount, setViewCount] = React.useState<number | null>(null);
  const [notes, setNotes] = React.useState("");
  const [notesDirty, setNotesDirty] = React.useState(false);
  const [savingNotes, setSavingNotes] = React.useState(false);

  React.useEffect(() => {
    if (!resource) return;
    setNotes(resource.notes ?? "");
    setNotesDirty(false);
    setViewCount(null);
    async function loadViews() {
      if (!supabase || !resource) return;
      const { count } = await supabase
        .from("resource_views")
        .select("*", { count: "exact", head: true })
        .eq("resource_id", resource.id);
      setViewCount(count ?? 0);
    }
    void loadViews();
  }, [resource, supabase]);

  if (!resource) return null;

  async function openResource() {
    try {
      await actions.markOpened(resource!.id);
      notifyResourcesChanged();
    } catch {
      return;
    }
    window.open(resource!.url, "_blank", "noopener,noreferrer");
  }

  async function saveNotes() {
    if (!resource || !notesDirty) return;
    setSavingNotes(true);
    try {
      await actions.saveNotes(resource.id, notes.trim());
      toast({ title: "Notes saved", variant: "success" });
      setNotesDirty(false);
      notifyResourcesChanged();
    } catch (error) {
      const message = describeSupabaseError(error);
      toast({ ...message, variant: "error" });
    } finally {
      setSavingNotes(false);
    }
  }

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[65] overflow-y-auto bg-black/60 backdrop-blur-[2px]"
        style={{ animation: "fadeIn 150ms ease forwards" }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onOpenChange(false);
        }}
        role="dialog"
        aria-modal="true"
        aria-label={resource.title}
      >
        <div className="flex min-h-full items-start justify-center p-4 sm:items-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-lg rounded-2xl border border-line bg-surface shadow-pop"
          >
            <div className="relative h-36 overflow-hidden rounded-t-2xl border-b border-line bg-gradient-to-br from-elevated to-surface">
              {resource.thumbnail_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={resource.thumbnail_url}
                  alt=""
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                  onError={(e) => e.currentTarget.remove()}
                />
              ) : null}
            </div>

            <div className="space-y-4 p-5">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-semibold leading-snug text-fg">{resource.title}</h2>
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      e.preventDefault();
                      void openResource();
                    }}
                    className="mt-1 flex items-center gap-1 text-xs text-accent hover:underline"
                  >
                    <ExternalLink className="size-3 shrink-0" />
                    <span className="truncate">{resource.domain}</span>
                  </a>
                </div>
                <FavoriteButton
                  isFavorite={resource.is_favorite}
                  size="md"
                  label={resource.title}
                  onToggle={() => {
                    actions
                      .toggleFavorite(resource.id, resource.is_favorite)
                      .then(() => notifyResourcesChanged())
                      .catch((error: unknown) => {
                        const message = describeSupabaseError(error);
                        toast({ ...message, variant: "error" });
                      });
                  }}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <TypeBadge type={resource.resource_type} />
                {resource.collections[0] ? (
                  <span className="inline-flex items-center gap-1 rounded-md border border-line bg-elevated px-1.5 py-0.5 text-[11px] text-muted">
                    <Folder className="size-3" />
                    {resource.collections[0].name}
                  </span>
                ) : null}
                {resource.tags.map((tag) => (
                  <TagChip key={tag.id} name={tag.name} />
                ))}
              </div>

              {resource.description ? (
                <p className="text-sm leading-relaxed text-muted">{resource.description}</p>
              ) : null}

              <div className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-xl border border-line bg-background/60 p-3 text-xs">
                <DetailRow icon={<CalendarDays className="size-3" />} label="Added">
                  {formatDate(resource.created_at)}
                </DetailRow>
                <DetailRow icon={<Eye className="size-3" />} label="Opens">
                  {viewCount === null ? <Skeleton className="h-3 w-6" /> : viewCount}
                </DetailRow>
                <DetailRow icon={<ExternalLink className="size-3" />} label="Last opened">
                  {resource.last_opened_at ? timeAgo(resource.last_opened_at) : "Never"}
                </DetailRow>
                <DetailRow icon={<CalendarDays className="size-3" />} label="Updated">
                  {formatDateTime(resource.updated_at)}
                </DetailRow>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <p className="text-xs font-medium tracking-wide text-muted">NOTES</p>
                  {notesDirty ? (
                    <Button size="sm" variant="secondary" loading={savingNotes} onClick={() => void saveNotes()}>
                      Save notes
                    </Button>
                  ) : null}
                </div>
                <Textarea
                  value={notes}
                  onChange={(e) => {
                    setNotes(e.target.value);
                    setNotesDirty(true);
                  }}
                  placeholder="Add a personal note for future-you…"
                  className="min-h-20"
                  maxLength={5000}
                />
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-line pt-4">
                <CopyButton value={resource.url} />
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="ghost" aria-label="Edit resource" onClick={() => onEdit(resource)}>
                    <Pencil />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      actions
                        .toggleArchive(resource.id, resource.is_archived)
                        .then(() => {
                          toast({
                            title: resource.is_archived ? "Restored" : "Archived",
                            variant: "success",
                          });
                          notifyResourcesChanged();
                          onOpenChange(false);
                        })
                        .catch((error: unknown) => {
                          const message = describeSupabaseError(error);
                          toast({ ...message, variant: "error" });
                        });
                    }}
                  >
                    {resource.is_archived ? <ArchiveRestore /> : <Archive />}
                    {resource.is_archived ? "Restore" : "Archive"}
                  </Button>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => void openResource()}
                  >
                    <ExternalLink />
                    Open
                  </Button>
                  <ResourceActionsMenu
                    resource={resource}
                    onLocalRemove={() => onOpenChange(false)}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
}

function DetailRow({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-subtle">{icon}</span>
      <span className="text-subtle">{label}:</span>
      <span className="truncate font-medium text-fg">{children}</span>
    </div>
  );
}
