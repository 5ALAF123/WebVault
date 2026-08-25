"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { COLLECTION_ICONS, collectionIconColor } from "@/lib/constants";
import { describeSupabaseError } from "@/lib/errors";
import type { CollectionFormValues } from "@/lib/validations";
import type { CollectionRow } from "@/types/database";
import { cn } from "@/lib/utils";

interface CollectionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  collection?: CollectionRow | null;
  onSubmit: (values: CollectionFormValues) => Promise<void>;
}

export function CollectionModal({ open, onOpenChange, collection, onSubmit }: CollectionModalProps) {
  const isEdit = Boolean(collection);
  const { toast } = useToast();
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [icon, setIcon] = React.useState("folder");
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setError(null);
    setName(collection?.name ?? "");
    setDescription(collection?.description ?? "");
    setIcon(collection?.icon ?? "folder");
  }, [open, collection]);

  if (!open) return null;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim()) {
      setError("Give your collection a name");
      return;
    }
    setSaving(true);
    try {
      await onSubmit({ name: name.trim(), description: description.trim(), icon });
      onOpenChange(false);
    } catch (err) {
      const message = describeSupabaseError(err);
      toast({ ...message, variant: "error" });
      setError(message.description ?? message.title);
    } finally {
      setSaving(false);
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
        aria-label={isEdit ? "Edit collection" : "New collection"}
      >
        <div className="flex min-h-full items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-md rounded-2xl border border-line bg-surface shadow-pop"
          >
            <form onSubmit={handleSubmit} noValidate>
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <h2 className="text-sm font-semibold text-fg">
                  {isEdit ? "Edit collection" : "New collection"}
                </h2>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => onOpenChange(false)}
                  className="rounded-md p-1 text-subtle transition-colors hover:bg-elevated hover:text-fg"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="space-y-4 px-5 py-4">
                <div>
                  <Label htmlFor="collection-name">Name</Label>
                  <Input
                    id="collection-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder='e.g. "AI Tools"'
                    maxLength={60}
                    autoFocus
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="collection-description">Description</Label>
                  <Textarea
                    id="collection-description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Optional — what belongs in here?"
                    maxLength={300}
                    className="mt-1.5 min-h-16"
                  />
                </div>
                <div>
                  <Label>Icon</Label>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {COLLECTION_ICONS.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        aria-label={`Icon ${option.label}`}
                        aria-pressed={icon === option.value}
                        onClick={() => setIcon(option.value)}
                        className={cn(
                          "flex size-9 items-center justify-center rounded-lg border transition-all active:scale-95 [&_svg]:size-4",
                          icon === option.value
                            ? "border-accent/50 bg-accent/15 text-accent"
                            : "border-line bg-surface text-subtle hover:text-fg"
                        )}
                      >
                        <option.icon />
                      </button>
                    ))}
                  </div>
                  <div className="sr-only" aria-hidden="true">
                    <span className={cn(collectionIconColor(0))}>preview</span>
                  </div>
                </div>
                {error ? (
                  <p role="alert" className="text-xs font-medium text-red-400">
                    {error}
                  </p>
                ) : null}
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-line px-5 py-4">
                <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" loading={saving}>
                  {isEdit ? "Save changes" : "Create collection"}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
}
