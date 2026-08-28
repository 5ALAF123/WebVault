"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Loader2, Plus, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useVault } from "@/components/providers/vault-provider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { RESOURCE_SELECT, mapResourceRow, notifyResourcesChanged } from "@/hooks/use-resources";
import { typeMeta } from "@/lib/constants";
import { useToast } from "@/components/ui/toast";
import type { Resource } from "@/types/database";
import { cn } from "@/lib/utils";

interface AddResourcesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  collectionId: string;
  collectionName: string;
}

export function AddResourcesDialog({ open, onOpenChange, collectionId, collectionName }: AddResourcesDialogProps) {
  const { toast } = useToast();
  const { refreshCollections } = useVault();
  const [resources, setResources] = React.useState<Resource[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [addingId, setAddingId] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    let active = true;
    async function load() {
      const client = getSupabaseBrowserClient();
      if (!client) return;
      setLoading(true);
      const { data } = await client
        .from("resources")
        .select(RESOURCE_SELECT)
        .eq("is_archived", false)
        .order("created_at", { ascending: false })
        .limit(100);
      if (!active) return;
      const all = ((data ?? []) as unknown as Parameters<typeof mapResourceRow>[0][]).map(mapResourceRow);
      setResources(all);
      setLoading(false);
    }
    void load();
    return () => {
      active = false;
    };
  }, [open, collectionId]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources.filter((r) => {
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.domain?.toLowerCase().includes(q) ||
        r.description?.toLowerCase().includes(q)
      );
    });
  }, [resources, query]);

  async function addHere(resource: Resource) {
    const client = getSupabaseBrowserClient();
    if (!client) return;
    const already = resource.collections.some((c) => c.id === collectionId);
    if (already) return;
    setAddingId(resource.id);
    try {
      const { error } = await client.from("collection_resources").insert({
        collection_id: collectionId,
        resource_id: resource.id,
      });
      if (error) throw error;
      setResources((prev) =>
        prev.map((r) => (r.id === resource.id ? { ...r, collections: [...r.collections, { id: collectionId, name: collectionName } as never] } : r))
      );
      await refreshCollections();
      notifyResourcesChanged();
      toast({ title: `Added to "${collectionName}"`, variant: "success" });
    } catch {
      toast({ title: "Could not add — already in collection?", variant: "error" });
    } finally {
      setAddingId(null);
    }
  }

  if (!open) return null;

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
        aria-label={`Add resources to ${collectionName}`}
      >
        <div className="flex min-h-full items-start justify-center p-4 sm:items-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="flex max-h-[80vh] w-full max-w-xl flex-col rounded-2xl border border-line bg-surface shadow-pop"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-fg">Add to &ldquo;{collectionName}&rdquo;</h2>
                <p className="text-xs text-muted">Pick from your vault — each gets an &ldquo;Add it here&rdquo; button.</p>
              </div>
              <button
                onClick={() => onOpenChange(false)}
                aria-label="Close"
                className="rounded-md p-1 text-subtle transition-colors hover:bg-elevated hover:text-fg"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="border-b border-line px-5 py-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-subtle" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter your resources…"
                  className="pl-9"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-3 scrollbar-thin">
              {loading ? (
                <div className="space-y-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-16 animate-pulse rounded-xl border border-line bg-elevated" />
                  ))}
                </div>
              ) : filtered.length === 0 ? (
                <p className="py-10 text-center text-sm text-subtle">
                  {resources.length === 0 ? "No resources yet — save some first." : "No match for that search."}
                </p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {filtered.map((resource) => {
                    const meta = typeMeta(resource.resource_type);
                    const already = resource.collections.some((c) => c.id === collectionId);
                    return (
                      <li
                        key={resource.id}
                        className="flex items-center gap-3 rounded-xl border border-line bg-background/60 p-3"
                      >
                        <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", meta.iconClass)}>
                          <meta.icon className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-fg">{resource.title}</span>
                          <span className="block truncate text-xs text-subtle">{resource.domain}</span>
                        </span>
                        {already ? (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-300">
                            <Check className="size-3.5" /> Added
                          </span>
                        ) : (
                          <Button
                            size="sm"
                            variant="primary"
                            disabled={addingId === resource.id}
                            onClick={() => void addHere(resource)}
                          >
                            {addingId === resource.id ? <Loader2 className="size-3.5 animate-spin" /> : <Plus className="size-3.5" />}
                            Add it here
                          </Button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-end border-t border-line px-5 py-3">
              <Button variant="secondary" onClick={() => onOpenChange(false)}>
                Done
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
}
