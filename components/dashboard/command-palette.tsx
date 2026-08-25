"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { AnimatePresence, motion } from "framer-motion";
import {
  Archive,
  BarChart3,
  Clock,
  FileText,
  Folder,
  Globe,
  MoonStar,
  Plus,
  Search,
  Settings,
  Star,
  Layers,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useVault } from "@/components/providers/vault-provider";
import { collectionIconFor, typeMeta } from "@/lib/constants";
import { useDebouncedValue } from "@/hooks/use-debounce";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { mapResourceRow, RESOURCE_SELECT } from "@/hooks/use-resources";

export interface PendingResourceAction {
  action: "add" | "open";
  resourceId?: string;
}

export function setPendingResourceAction(pending: PendingResourceAction) {
  try {
    window.sessionStorage.setItem("webvault-pending-action", JSON.stringify(pending));
    window.sessionStorage.setItem("webvault-pending-ts", String(Date.now()));
  } catch {
    return;
  }
}

export function consumePendingResourceAction(): PendingResourceAction | null {
  try {
    const ts = Number(window.sessionStorage.getItem("webvault-pending-ts") ?? 0);
    if (Date.now() - ts > 15000) {
      window.sessionStorage.removeItem("webvault-pending-action");
      window.sessionStorage.removeItem("webvault-pending-ts");
      return null;
    }
    const raw = window.sessionStorage.getItem("webvault-pending-action");
    if (!raw) return null;
    window.sessionStorage.removeItem("webvault-pending-action");
    window.sessionStorage.removeItem("webvault-pending-ts");
    return JSON.parse(raw) as PendingResourceAction;
  } catch {
    return null;
  }
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter();
  const { collections, tags } = useVault();
  const { setTheme } = useTheme();
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<ReturnType<typeof mapResourceRow>[]>([]);
  const [searching, setSearching] = React.useState(false);
  const debounced = useDebouncedValue(query, 180);

  React.useEffect(() => {
    if (!open) {
      setQuery("");
      setResults([]);
    }
  }, [open]);

  React.useEffect(() => {
    const trimmed = debounced.trim();
    if (!trimmed || trimmed.length < 2 || !open) {
      setResults([]);
      return;
    }
    let active = true;
    async function run() {
      const client = getSupabaseBrowserClient();
      if (!client || !active) return;
      setSearching(true);
      const pattern = `%${trimmed.replace(/[%,()]/g, " ").trim()}%`;
      const { data } = await client
        .from("resources")
        .select(RESOURCE_SELECT)
        .eq("is_archived", false)
        .or(
          [
            `title.ilike.${pattern}`,
            `description.ilike.${pattern}`,
            `domain.ilike.${pattern}`,
            `notes.ilike.${pattern}`,
          ].join(",")
        )
        .order("created_at", { ascending: false })
        .limit(8);
      if (!active) return;
      setResults(((data ?? []) as never[]).map(mapResourceRow));
      setSearching(false);
    }
    void run();
    return () => {
      active = false;
    };
  }, [debounced, open]);

  function go(href: string) {
    onOpenChange(false);
    router.push(href);
  }

  function toggleTheme() {
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "light" : "dark");
  }

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="Command palette">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
            onClick={() => onOpenChange(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-1/2 top-[12vh] w-[calc(100vw-1.5rem)] max-w-xl -translate-x-1/2"
          >
            <Command
              loop
              className="overflow-hidden rounded-2xl border border-line bg-surface shadow-pop [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-subtle"
            >
              <div className="flex items-center gap-2.5 border-b border-line px-4">
                <Search className="size-4 shrink-0 text-subtle" />
                <Command.Input
                  autoFocus
                  value={query}
                  onValueChange={setQuery}
                  placeholder="Search resources, collections, actions…"
                  aria-label="Search your vault"
                  className="h-12 w-full bg-transparent text-sm text-fg placeholder:text-subtle focus:outline-none"
                />
                <kbd className="rounded border border-line bg-elevated px-1 font-mono text-[10px] text-subtle">esc</kbd>
              </div>
              <Command.List className="scrollbar-thin max-h-[50vh] overflow-y-auto p-1.5">
                <Command.Empty className="py-8 text-center text-sm text-subtle">
                  {searching ? "Searching…" : "No results found."}
                </Command.Empty>

                <Command.Group heading="Actions">
                  <PaletteItem
                    icon={<Plus />}
                    value="action-add-resource"
                    keywords="new save link create"
                    onSelect={() => {
                      setPendingResourceAction({ action: "add" });
                      go("/dashboard/resources");
                    }}
                  >
                    Add new resource
                  </PaletteItem>
                  <PaletteItem
                    icon={<MoonStar />}
                    value="action-toggle-theme"
                    keywords="dark light appearance"
                    onSelect={toggleTheme}
                  >
                    Toggle theme
                  </PaletteItem>
                </Command.Group>

                <Command.Group heading="Navigate">
                  <PaletteItem icon={<Layers />} onSelect={() => go("/dashboard")}>Overview</PaletteItem>
                  <PaletteItem icon={<Globe />} onSelect={() => go("/dashboard/resources")}>All Resources</PaletteItem>
                  <PaletteItem icon={<Star />} onSelect={() => go("/dashboard/favorites")}>Favorites</PaletteItem>
                  <PaletteItem icon={<Clock />} onSelect={() => go("/dashboard/recent")}>Recent</PaletteItem>
                  <PaletteItem icon={<Archive />} onSelect={() => go("/dashboard/archive")}>Archive</PaletteItem>
                  <PaletteItem icon={<BarChart3 />} onSelect={() => go("/dashboard/analytics")}>Analytics</PaletteItem>
                  <PaletteItem icon={<Folder />} onSelect={() => go("/dashboard/collections")}>Collections</PaletteItem>
                  <PaletteItem icon={<FileText />} onSelect={() => go("/dashboard/tags")}>Tags</PaletteItem>
                  <PaletteItem icon={<Settings />} onSelect={() => go("/dashboard/settings")}>Settings</PaletteItem>
                </Command.Group>

                {collections.length > 0 ? (
                  <Command.Group heading="Collections">
                    {collections.map((collection) => {
                      const Icon = collectionIconFor(collection);
                      return (
                        <PaletteItem
                          key={collection.id}
                          value={`collection-${collection.name}`}
                          icon={<Icon />}
                          onSelect={() => go(`/dashboard/collections/${collection.id}`)}
                        >
                          {collection.name}
                        </PaletteItem>
                      );
                    })}
                  </Command.Group>
                ) : null}

                {results.length > 0 ? (
                  <Command.Group heading="Resources">
                    {results.map((resource) => {
                      const meta = typeMeta(resource.resource_type);
                      return (
                        <PaletteItem
                          key={resource.id}
                          value={`resource-${resource.title}-${resource.id}`}
                          icon={<meta.icon />}
                          onSelect={() => {
                            setPendingResourceAction({ action: "open", resourceId: resource.id });
                            go("/dashboard/resources");
                          }}
                        >
                          <span className="min-w-0 flex-1 truncate">{resource.title}</span>
                          <span className="shrink-0 text-xs text-subtle">{resource.domain}</span>
                        </PaletteItem>
                      );
                    })}
                  </Command.Group>
                ) : null}

                {tags.length > 0 && debounced.trim().length >= 2 ? (
                  <Command.Group heading="Tags">
                    {tags
                      .filter((tag) => tag.name.toLowerCase().includes(debounced.trim().toLowerCase()))
                      .slice(0, 5)
                      .map((tag) => (
                        <PaletteItem
                          key={tag.id}
                          value={`tag-${tag.name}`}
                          icon={<FileText />}
                          onSelect={() => go("/dashboard/tags")}
                        >
                          #{tag.name}
                        </PaletteItem>
                      ))}
                  </Command.Group>
                ) : null}
              </Command.List>
            </Command>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}

function PaletteItem({
  children,
  icon,
  value,
  keywords,
  onSelect,
}: {
  children: React.ReactNode;
  icon: React.ReactNode;
  value?: string;
  keywords?: string;
  onSelect: () => void;
}) {
  return (
    <Command.Item
      value={value}
      keywords={keywords ? [keywords] : undefined}
      onSelect={onSelect}      className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted outline-none data-[selected=true]:bg-elevated data-[selected=true]:text-fg [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-subtle"
    >
      {icon}
      <span className="flex min-w-0 flex-1 items-center gap-2">{children}</span>
    </Command.Item>
  );
}
