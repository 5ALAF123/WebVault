"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, FileUp, Upload, X, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useResourceActions, notifyResourcesChanged } from "@/hooks/use-resources";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { detectResourceType } from "@/lib/metadata/detect-type";
import { getDomain, normalizeUrl } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";

interface ParsedBookmark {
  url: string;
  title: string;
  tags: string[];
}

function parseBookmarksHtml(text: string): ParsedBookmark[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(text, "text/html");
  const anchors = Array.from(doc.querySelectorAll("a[href]"));
  return anchors
    .map((a) => {
      const href = a.getAttribute("href")?.trim() ?? "";
      if (!href || href.startsWith("javascript:") || href.startsWith("place:")) return null;
      try {
        const u = new URL(/^https?:\/\//i.test(href) ? href : `https://${href}`);
        if (!u.hostname.includes(".")) return null;
      } catch {
        return null;
      }
      const title = (a.textContent?.trim() || href).slice(0, 200);
      const tagsAttr = a.getAttribute("tags") ?? a.getAttribute("TAGS") ?? "";
      const tags = tagsAttr
        .split(",")
        .map((t) => t.trim().toLowerCase().slice(0, 32))
        .filter(Boolean)
        .slice(0, 5);
      return { url: href, title, tags } as ParsedBookmark;
    })
    .filter(Boolean) as ParsedBookmark[];
}

export function ImportDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { toast } = useToast();
  const actions = useResourceActions();
  const [parsed, setParsed] = React.useState<ParsedBookmark[]>([]);
  const [selected, setSelected] = React.useState<Set<number>>(new Set());
  const [importing, setImporting] = React.useState(false);
  const [progress, setProgress] = React.useState({ done: 0, total: 0 });
  const [dragOver, setDragOver] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!open) {
      setParsed([]);
      setSelected(new Set());
      setProgress({ done: 0, total: 0 });
    }
  }, [open]);

  async function handleFile(file: File) {
    if (!file.name.endsWith(".html") && file.type !== "text/html") {
      toast({ title: "Pick a bookmarks.html file", variant: "error" });
      return;
    }
    const text = await file.text();
    const bookmarks = parseBookmarksHtml(text);
    if (bookmarks.length === 0) {
      toast({ title: "No links found", description: "Make sure it's a browser bookmarks export.", variant: "error" });
      return;
    }
    const limited = bookmarks.slice(0, 200);
    setParsed(limited);
    setSelected(new Set(limited.map((_, i) => i)));
    if (bookmarks.length > 200) toast({ title: `Found ${bookmarks.length} links — showing first 200`, variant: "info" });
  }

  async function handleImport() {
    const toImport = Array.from(selected).map((i) => parsed[i]);
    if (toImport.length === 0) return;
    setImporting(true);
    setProgress({ done: 0, total: toImport.length });
    const client = getSupabaseBrowserClient();
    if (!client) return;
    const { data: existing } = await client.from("resources").select("url").limit(2000);
    const existingSet = new Set((existing ?? []).map((r) => normalizeUrl(r.url as string).replace(/\/$/, "")));
    let imported = 0;
    let skipped = 0;
    for (let i = 0; i < toImport.length; i++) {
      const b = toImport[i];
      const normalized = normalizeUrl(b.url).replace(/\/$/, "");
      if (existingSet.has(normalized) || existingSet.has(normalized + "/")) {
        skipped++;
        setProgress({ done: i + 1, total: toImport.length });
        continue;
      }
      try {
        await actions.createResource({
          url: b.url,
          title: b.title,
          domain: getDomain(b.url),
          resource_type: detectResourceType(b.url),
          tagIds: [],
        });
        existingSet.add(normalized);
        imported++;
      } catch {
        skipped++;
      }
      setProgress({ done: i + 1, total: toImport.length });
    }
    notifyResourcesChanged();
    toast({ title: `Imported ${imported}`, description: skipped ? `Skipped ${skipped} duplicates/failures` : undefined, variant: "success" });
    setImporting(false);
    onOpenChange(false);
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
        aria-label="Import bookmarks"
      >
        <div className="flex min-h-full items-start justify-center p-4 sm:items-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-xl rounded-2xl border border-line bg-surface shadow-pop"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="text-sm font-semibold text-fg">Import bookmarks</h2>
              <button onClick={() => onOpenChange(false)} aria-label="Close" className="rounded-md p-1 text-subtle hover:bg-elevated hover:text-fg">
                <X className="size-4" />
              </button>
            </div>

            <div className="space-y-4 px-5 py-4">
              {parsed.length === 0 ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    const file = e.dataTransfer.files[0];
                    if (file) void handleFile(file);
                  }}
                  className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${dragOver ? "border-accent bg-accent/10" : "border-line bg-background/40"}`}
                >
                  <FileUp className="size-8 text-subtle" />
                  <p className="mt-3 text-sm font-medium text-fg">Drop your bookmarks.html here</p>
                  <p className="mt-1 text-xs text-muted">From Chrome/Firefox/Brave: Bookmarks → Export</p>
                  <input ref={fileRef} type="file" accept=".html,text/html" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleFile(f); }} />
                  <Button variant="secondary" size="sm" className="mt-4" onClick={() => fileRef.current?.click()}>
                    <Upload /> Choose file
                  </Button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted">
                      Found <span className="font-medium text-fg">{parsed.length}</span> links — {selected.size} selected
                    </p>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => setSelected(new Set(parsed.map((_, i) => i)))}>All</Button>
                      <Button variant="ghost" size="sm" onClick={() => setSelected(new Set())}>None</Button>
                    </div>
                  </div>
                  <div className="max-h-64 overflow-y-auto rounded-xl border border-line scrollbar-thin">
                    {parsed.map((b, i) => (
                      <label key={i} className="flex items-center gap-3 border-b border-line px-3 py-2 last:border-0 hover:bg-elevated/40">
                        <input
                          type="checkbox"
                          checked={selected.has(i)}
                          onChange={(e) => {
                            const next = new Set(selected);
                            if (e.target.checked) next.add(i);
                            else next.delete(i);
                            setSelected(next);
                          }}
                          className="size-4 rounded border-line"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-fg">{b.title}</span>
                          <span className="block truncate text-xs text-subtle">{b.url}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                  {importing && (
                    <div className="space-y-1">
                      <div className="h-2 overflow-hidden rounded-full bg-elevated">
                        <div className="h-full bg-accent transition-all" style={{ width: `${(progress.done / progress.total) * 100}%` }} />
                      </div>
                      <p className="text-xs text-subtle">
                        {progress.done} / {progress.total}
                      </p>
                    </div>
                  )}
                  <div className="flex items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
                    <AlertTriangle className="size-3.5 shrink-0" /> Duplicates by URL are skipped automatically.
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-line px-5 py-3">
              <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
              {parsed.length > 0 && (
                <Button variant="primary" loading={importing} disabled={selected.size === 0} onClick={() => void handleImport()}>
                  <Check /> Import {selected.size}
                </Button>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
}
