"use client";

import * as React from "react";
import {
  AlertTriangle,
  Check,
  FolderPlus,
  Globe,
  Hash,
  Loader2,
  Plus,
  RefreshCw,
  Sparkles,
  X,
} from "lucide-react";
import { useVault } from "@/components/providers/vault-provider";
import { useResourceActions, notifyResourcesChanged } from "@/hooks/use-resources";
import { useTagActions } from "@/hooks/use-tags";
import { useCollectionActions } from "@/hooks/use-collections";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Tooltip } from "@/components/ui/tooltip";
import { useToast } from "@/components/ui/toast";
import { detectResourceType } from "@/lib/metadata/detect-type";
import { describeSupabaseError } from "@/lib/errors";
import { RESOURCE_TYPE_LIST } from "@/lib/constants";
import type { MetadataResult, Resource } from "@/types/database";
import { cn, getDomain, isValidUrl, normalizeUrl, tagColor, TAG_COLORS } from "@/lib/utils";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

interface ResourceModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  resource?: Resource | null;
}

type FetchState = "idle" | "loading" | "done" | "failed";

export function ResourceModal({ open, onOpenChange, resource }: ResourceModalProps) {
  const isEdit = Boolean(resource);
  return (
    <ModalShell open={open} onOpenChange={onOpenChange}>
      <ResourceModalInner
        open={open}
        onOpenChange={onOpenChange}
        resource={resource ?? null}
        isEdit={isEdit}
      />
    </ModalShell>
  );
}

function ModalShell({
  open,
  onOpenChange,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[65] overflow-y-auto bg-black/60 backdrop-blur-[2px]"
      style={{ animation: "fadeIn 150ms ease forwards" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className="flex min-h-full items-start justify-center p-4 sm:items-center">{children}</div>
    </div>
  );
}

function ResourceModalInner({
  open,
  onOpenChange,
  resource,
  isEdit,
}: ResourceModalProps & { resource: Resource | null; isEdit: boolean }) {
  const { tags, collections } = useVault();
  const { toast } = useToast();
  const actions = useResourceActions();
  const { findOrCreateTags } = useTagActions();
  const { createCollection } = useCollectionActions();

  const [url, setUrl] = React.useState("");
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [resourceType, setResourceType] = React.useState("website");
  const [selectedTagIds, setSelectedTagIds] = React.useState<string[]>([]);
  const [newTagsInput, setNewTagsInput] = React.useState("");
  const [collectionId, setCollectionId] = React.useState<string>("");
  const [faviconUrl, setFaviconUrl] = React.useState<string | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = React.useState<string | null>(null);
  const [metaState, setMetaState] = React.useState<FetchState>("idle");
  const [submitting, setSubmitting] = React.useState(false);
  const [errors, setErrors] = React.useState<{ url?: string; title?: string }>({});
  const [showNewCollection, setShowNewCollection] = React.useState(false);
  const [newCollectionName, setNewCollectionName] = React.useState("");
  const [creatingCollection, setCreatingCollection] = React.useState(false);
  const [aiSuggestedTags, setAiSuggestedTags] = React.useState<string[]>([]);
  const [duplicate, setDuplicate] = React.useState<{ id: string; title: string } | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setErrors({});
    setMetaState("idle");
    setAiSuggestedTags([]);
    setDuplicate(null);
    if (resource) {
      setUrl(resource.url);
      setTitle(resource.title);
      setDescription(resource.description ?? "");
      setNotes(resource.notes ?? "");
      setResourceType(resource.resource_type);
      setSelectedTagIds(resource.tags.map((t) => t.id));
      setCollectionId(resource.collections[0]?.id ?? "");
      setFaviconUrl(resource.favicon_url);
      setThumbnailUrl(resource.thumbnail_url);
    } else {
      setUrl("");
      setTitle("");
      setDescription("");
      setNotes("");
      setResourceType("website");
      setSelectedTagIds([]);
      setNewTagsInput("");
      setCollectionId("");
      setFaviconUrl(null);
      setThumbnailUrl(null);
    }
  }, [open, resource]);

  React.useEffect(() => {
    if (!open || isEdit || !isValidUrl(url)) {
      if (!isValidUrl(url)) setDuplicate(null);
      return;
    }
    const normalized = normalizeUrl(url).replace(/\/$/, "").toLowerCase();
    const timer = window.setTimeout(async () => {
      const client = getSupabaseBrowserClient();
      if (!client) return;
      const { data } = await client.from("resources").select("id,title,url").limit(2000);
      const match = (data ?? []).find((r) => normalizeUrl(r.url as string).replace(/\/$/, "").toLowerCase() === normalized);
      if (match) setDuplicate({ id: match.id as string, title: match.title as string });
      else setDuplicate(null);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [url, open, isEdit]);

  async function fetchMetadata(targetUrl: string, manual: boolean) {
    if (!isValidUrl(targetUrl)) {
      if (manual) toast({ title: "Enter a valid URL first", variant: "error" });
      return;
    }
    setMetaState("loading");
    setAiSuggestedTags([]);
    try {
      const response = await fetch("/api/metadata", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: normalizeUrl(targetUrl) }),
      });
      const data = (await response.json()) as Partial<MetadataResult> & {
        error?: string;
        suggestedTags?: string[];
        aiGenerated?: boolean;
      };
      if (!response.ok || !data.title) throw new Error(data.error ?? "Metadata unavailable");
      applyMetadata(data as MetadataResult, targetUrl, manual);
      if (data.suggestedTags?.length) setAiSuggestedTags(data.suggestedTags);
      setMetaState("done");
    } catch {
      const domain = getDomain(normalizeUrl(targetUrl));
      setTitle((prev) => prev || prettify(domain));
      setResourceType(detectResourceType(normalizeUrl(targetUrl)));
      setFaviconUrl(`https://${domain}/favicon.ico`);
      setMetaState("failed");
    }
  }

  function applyMetadata(meta: MetadataResult, originalUrl: string, manual: boolean) {
    if (manual || !isEdit) {
      if (manual || !title.trim()) setTitle(meta.title || title);
    }
    setDescription(meta.description ?? "");
    setResourceType(meta.resource_type ?? detectResourceType(originalUrl));
    setFaviconUrl(meta.favicon_url);
    setThumbnailUrl(meta.thumbnail_url);
  }

  const urlChangedRef = React.useRef("");
  React.useEffect(() => {
    if (!open || isEdit) return;
    const normalized = normalizeUrl(url.trim());
    if (!isValidUrl(normalized) || normalized === urlChangedRef.current) return;
    urlChangedRef.current = normalized;
    const timer = window.setTimeout(() => void fetchMetadata(normalized, false), 500);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, open, isEdit]);

  function toggleTag(id: string) {
    setSelectedTagIds((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  }

  async function handleCreateTagsFromInput() {
    const names = newTagsInput
      .split(",")
      .map((n) => n.trim())
      .filter(Boolean)
      .slice(0, 8);
    if (names.length === 0) return;
    try {
      const ids = await findOrCreateTags(names);
      setSelectedTagIds((prev) => Array.from(new Set([...prev, ...ids])));
      setNewTagsInput("");
    } catch (error) {
      const message = describeSupabaseError(error);
      toast({ ...message, variant: "error" });
    }
  }

  async function handleCreateCollection() {
    const name = newCollectionName.trim();
    if (!name) return;
    setCreatingCollection(true);
    try {
      const created = await createCollection({ name, icon: "folder" });
      setCollectionId(created.id);
      setShowNewCollection(false);
      setNewCollectionName("");
      toast({ title: `Collection "${name}" created`, variant: "success" });
    } catch (error) {
      const message = describeSupabaseError(error);
      toast({ ...message, variant: "error" });
    } finally {
      setCreatingCollection(false);
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors: typeof errors = {};
    if (!isValidUrl(url)) nextErrors.url = "Enter a valid URL";
    if (!title.trim()) nextErrors.title = "A title is required";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      let finalTagIds = selectedTagIds;
      const pendingNames = newTagsInput.split(",").map((n) => n.trim()).filter(Boolean);
      if (pendingNames.length > 0) {
        const ids = await findOrCreateTags(pendingNames.slice(0, 8));
        finalTagIds = Array.from(new Set([...finalTagIds, ...ids]));
        setNewTagsInput("");
      }

      if (isEdit && resource) {
        await actions.updateResource(resource.id, {
          title: title.trim(),
          url: normalizeUrl(url.trim()),
          description: description.trim() || null,
          notes: notes.trim() || null,
          resource_type: resourceType as Resource["resource_type"],
          favicon_url: faviconUrl,
          thumbnail_url: thumbnailUrl,
          tagIds: finalTagIds,
          collectionId: collectionId || null,
        });
        toast({ title: "Resource updated", variant: "success" });
      } else {
        const parsed = new URL(normalizeUrl(url.trim()));
        await actions.createResource({
          url: parsed.toString(),
          title: title.trim(),
          description: description.trim() || null,
          domain: getDomain(parsed.toString()),
          resource_type: resourceType as Resource["resource_type"],
          favicon_url: faviconUrl,
          thumbnail_url: thumbnailUrl,
          notes: notes.trim() || null,
          tagIds: finalTagIds,
          collectionId: collectionId || null,
        });
        toast({ title: "Saved to your vault", variant: "success" });
      }
      notifyResourcesChanged();
      onOpenChange(false);
    } catch (error) {
      const message = describeSupabaseError(error);
      toast({ ...message, variant: "error" });
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) return null;

  return (
    <div className="w-full max-w-xl rounded-2xl border border-line bg-surface shadow-pop">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 className="text-sm font-semibold text-fg">
          {isEdit ? "Edit resource" : "Save a new resource"}
        </h2>
        <button
          onClick={() => onOpenChange(false)}
          aria-label="Close"
          className="rounded-md p-1 text-subtle transition-colors hover:bg-elevated hover:text-fg"
        >
          <X className="size-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex max-h-[85vh] flex-col">
        <div className="space-y-4 overflow-y-auto px-5 py-4 scrollbar-thin">
        <div>
          <Label htmlFor="resource-url">URL</Label>
          <div className="relative mt-1.5">
            <Globe className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-subtle" />
            <Input
              id="resource-url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://github.com/user/project"
              className="pl-9 pr-10"
              inputMode="url"
              autoComplete="off"
              autoFocus={!isEdit}
            />
            {url.trim() && isValidUrl(url) ? (
              <Tooltip content="Re-fetch metadata">
                <button
                  type="button"
                  onClick={() => void fetchMetadata(normalizeUrl(url), true)}
                  aria-label="Fetch metadata for this URL"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-subtle transition-colors hover:bg-elevated hover:text-fg"
                >
                  {metaState === "loading" ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="size-3.5" />
                  )}
                </button>
              </Tooltip>
            ) : null}
          </div>
          {errors.url ? (
            <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
              {errors.url}
            </p>
          ) : metaState === "failed" ? (
            <p className="mt-1.5 text-xs text-subtle">
              Couldn&apos;t fetch metadata — you can still save this link and edit details manually.
            </p>
          ) : metaState === "done" ? (
            <p className="mt-1.5 flex items-center gap-1 text-xs text-emerald-400">
              <Sparkles className="size-3" /> Metadata applied automatically
            </p>
          ) : null}
          {duplicate && !isEdit ? (
            <div className="mt-2 flex items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
              <AlertTriangle className="size-3.5 shrink-0" /> Already saved as &ldquo;{duplicate.title}&rdquo; — saving again will create a duplicate.
            </div>
          ) : null}
        </div>

        <div>
          <Label htmlFor="resource-title">Title</Label>
          <Input
            id="resource-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What is this?"
            className="mt-1.5"
            maxLength={200}
          />
          {errors.title ? (
            <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
              {errors.title}
            </p>
          ) : null}
        </div>

        {thumbnailUrl ? (
          <div className="relative h-36 w-full overflow-hidden rounded-lg border border-line bg-elevated">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={thumbnailUrl}
              alt=""
              className="h-full w-full object-cover opacity-90"
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={(e) => e.currentTarget.parentElement?.remove()}
            />
          </div>
        ) : null}

        <div>
          <Label htmlFor="resource-type">Type</Label>
          <Select
            id="resource-type"
            value={resourceType}
            onChange={(e) => setResourceType(e.target.value)}
            options={RESOURCE_TYPE_LIST.map((t) => ({ value: t.value, label: t.label }))}
            className="mt-1.5"
          />
        </div>

        <div>
          <Label htmlFor="resource-description">Description</Label>
          <Textarea
            id="resource-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional — what makes this worth keeping?"
            className="mt-1.5 min-h-16"
            maxLength={500}
          />
        </div>

        <div>
          <Label htmlFor="resource-tags">Tags</Label>
          <div className="mt-1.5 flex gap-2">
            <Input
              id="resource-tags"
              value={newTagsInput}
              onChange={(e) => setNewTagsInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void handleCreateTagsFromInput();
                }
              }}
              placeholder="Add tags, comma separated"
            />
            <Button type="button" variant="secondary" size="md" onClick={() => void handleCreateTagsFromInput()}>
              <Hash />
              Add
            </Button>
          </div>
          {tags.length > 0 || selectedTagIds.length > 0 ? (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {tags.map((tag) => {
                const active = selectedTagIds.includes(tag.id);
                const color = TAG_COLORS[tagColor(tag.name)];
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => toggleTag(tag.id)}
                    aria-pressed={active}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium transition-all active:scale-95",
                      active ? color.active : color.chip
                    )}
                  >
                    #{tag.name}
                    {active ? <Check className="size-3" /> : null}
                  </button>
                );
              })}
            </div>
          ) : null}
          {aiSuggestedTags.length > 0 ? (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="flex items-center gap-1 text-xs text-muted">
                <Sparkles className="size-3" /> AI suggests:
              </span>
              {aiSuggestedTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={async () => {
                    const ids = await findOrCreateTags([tag]);
                    setSelectedTagIds((prev) => Array.from(new Set([...prev, ...ids])));
                    setAiSuggestedTags((prev) => prev.filter((t) => t !== tag));
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-accent/30 bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent transition-colors hover:bg-accent/20"
                >
                  #{tag} <Plus className="size-3" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div>
          <Label htmlFor="resource-collection">Collection</Label>
          <div className="mt-1.5 flex gap-2">
            <Select
              id="resource-collection"
              value={collectionId}
              onChange={(e) => setCollectionId(e.target.value)}
              options={[
                { value: "", label: "No collection" },
                ...collections.map((c) => ({ value: c.id, label: c.name })),
              ]}
            />
            <Tooltip content="New collection">
              <Button
                type="button"
                variant="secondary"
                size="icon"
                aria-label="Create new collection"
                onClick={() => setShowNewCollection((v) => !v)}
              >
                <FolderPlus />
              </Button>
            </Tooltip>
          </div>
          {showNewCollection ? (
            <div className="mt-2 flex gap-2">
              <Input
                value={newCollectionName}
                onChange={(e) => setNewCollectionName(e.target.value)}
                placeholder="Collection name"
                maxLength={60}
              />
              <Button
                type="button"
                variant="secondary"
                loading={creatingCollection}
                disabled={!newCollectionName.trim()}
                onClick={() => void handleCreateCollection()}
              >
                Create
              </Button>
            </div>
          ) : null}
        </div>

        <div>
          <Label htmlFor="resource-notes">Notes</Label>
          <Textarea
            id="resource-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Personal notes — why did you save this? When should future-you revisit it?"
            className="mt-1.5"
            maxLength={5000}
          />
        </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-line px-5 py-4">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={submitting}>
            {isEdit ? "Save changes" : "Save to vault"}
          </Button>
        </div>
      </form>
    </div>
  );
}

function prettify(domain: string): string {
  const base = domain.split(".")[0] ?? domain;
  return base.charAt(0).toUpperCase() + base.slice(1);
}
