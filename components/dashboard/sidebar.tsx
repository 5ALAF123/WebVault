"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Archive,
  BarChart3,
  Clock,
  FolderPlus,
  Globe,
  Hash,
  LayoutGrid,
  MoonStar,
  Plus,
  Search,
  Settings,
  Star,
  Tag,
} from "lucide-react";
import { useTheme } from "next-themes";
import { Logo } from "@/components/logo";
import { useVault } from "@/components/providers/vault-provider";
import { Tooltip } from "@/components/ui/tooltip";
import { collectionIconFor } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutGrid, exact: true },
  { href: "/dashboard/resources", label: "All Resources", icon: Globe },
  { href: "/dashboard/favorites", label: "Favorites", icon: Star },
  { href: "/dashboard/recent", label: "Recent", icon: Clock },
  { href: "/dashboard/archive", label: "Archive", icon: Archive },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
];

interface SidebarContentProps {
  collapsed: boolean;
  onOpenSearch?: () => void;
  onOpenAddResource?: () => void;
  onNavigate?: () => void;
}

export function SidebarContent({
  collapsed,
  onOpenSearch,
  onOpenAddResource,
  onNavigate,
}: SidebarContentProps) {
  const pathname = usePathname();
  const { collections, tags } = useVault();

  const popularTags = [...tags].sort((a, b) => b.resource_count - a.resource_count).slice(0, 8);

  return (
    <div className={cn("flex h-full flex-col", collapsed ? "px-3" : "px-4")}>
      <div className={cn("flex h-14 items-center", collapsed ? "justify-center" : "justify-between")}>
        {collapsed ? (
          <Logo href="/dashboard" className="[&>span:last-child]:hidden" />
        ) : (
          <Logo href="/dashboard" />
        )}
      </div>

      {!collapsed ? (
        <div className="flex flex-col gap-2 pb-3">
          <button
            onClick={onOpenSearch}
            className="flex h-9 w-full items-center gap-2 rounded-lg border border-line bg-surface px-3 text-sm text-subtle shadow-sm transition-colors hover:border-line-strong hover:text-muted"
          >
            <Search className="size-3.5" />
            Search vault…
            <kbd className="ml-auto rounded border border-line bg-elevated px-1 font-mono text-[10px]">
              ⌘K
            </kbd>
          </button>
          <button
            onClick={onOpenAddResource}
            className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-b from-accent to-accent-strong text-sm font-medium text-white shadow-[0_2px_10px_-2px_var(--accent-glow)] transition-all hover:brightness-110 active:scale-[0.98]"
          >
            <Plus className="size-4" />
            Add Resource
          </button>
        </div>
      ) : null}

      <nav aria-label="Main" className="flex flex-col gap-0.5">
        {!collapsed ? (
          <p className="px-2 pb-1 pt-2 text-[11px] font-medium uppercase tracking-wider text-subtle">
            Main
          </p>
        ) : null}
        {NAV_ITEMS.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          const link = (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/50",
                collapsed && "justify-center px-0",
                active
                  ? "bg-elevated text-fg"
                  : "text-muted hover:bg-elevated/60 hover:text-fg"
              )}
            >
              <item.icon className={cn("size-4 shrink-0", active && "text-accent")} />
              {!collapsed ? item.label : null}
            </Link>
          );
          return collapsed ? (
            <Tooltip key={item.href} content={item.label} side="right">
              {link}
            </Tooltip>
          ) : (
            link
          );
        })}
      </nav>

      <div className="scrollbar-thin mt-4 min-h-0 flex-1 overflow-y-auto">
        <div className="flex items-center justify-between px-2 pb-1">
          {!collapsed ? (
            <>
              <p className="text-[11px] font-medium uppercase tracking-wider text-subtle">
                Collections
              </p>
              <Link
                href="/dashboard/collections"
                className="rounded p-0.5 text-subtle transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
                aria-label="Manage collections"
              >
                <FolderPlus className="size-3.5" />
              </Link>
            </>
          ) : null}
        </div>
        <div className="flex flex-col gap-0.5">
          {collections.slice(0, 6).map((collection) => {
            const Icon = collectionIconFor(collection);
            const active = pathname === `/dashboard/collections/${collection.id}`;
            const link = (
              <Link
                key={collection.id}
                href={`/dashboard/collections/${collection.id}`}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
                  collapsed && "justify-center px-0",
                  active ? "bg-elevated text-fg" : "text-muted hover:bg-elevated/60 hover:text-fg"
                )}
              >
                <Icon
                  className={cn(
                    "size-4 shrink-0",
                    active ? "text-accent" : "text-subtle"
                  )}
                />
                {!collapsed ? (
                  <>
                    <span className="min-w-0 flex-1 truncate">{collection.name}</span>
                    <span className="shrink-0 rounded-full bg-elevated px-1.5 text-[10px] font-medium text-subtle">
                      {collection.resource_count}
                    </span>
                  </>
                ) : null}
              </Link>
            );
            return collapsed ? (
              <Tooltip key={collection.id} content={collection.name} side="right">
                {link}
              </Tooltip>
            ) : (
              link
            );
          })}
          {collections.length === 0 && !collapsed ? (
            <p className="px-2 py-1 text-xs leading-relaxed text-subtle">
              No collections yet. Create one to group related resources.
            </p>
          ) : null}
        </div>

        {!collapsed && popularTags.length > 0 ? (
          <>
            <div className="mt-5 flex items-center justify-between px-2 pb-1">
              <p className="text-[11px] font-medium uppercase tracking-wider text-subtle">Tags</p>
              <Tag className="size-3.5 text-subtle" />
            </div>
            <div className="flex flex-wrap gap-1.5 px-1 pt-1">
              {popularTags.map((tag) => (
                <Link
                  key={tag.id}
                  href="/dashboard/tags"
                  className="inline-flex items-center gap-1 rounded-md border border-line px-1.5 py-0.5 text-xs text-muted transition-colors hover:bg-elevated hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
                >
                  <Hash className="size-3 text-subtle" />
                  {tag.name}
                  <span className="text-[10px] text-subtle">{tag.resource_count}</span>
                </Link>
              ))}
            </div>
          </>
        ) : null}
      </div>

      <div className="flex flex-col gap-0.5 border-t border-line py-3">
        <ThemeToggle collapsed={collapsed} />
        <SettingsLinks collapsed={collapsed} onNavigate={onNavigate} />
      </div>
    </div>
  );
}

function ThemeToggle({ collapsed }: { collapsed: boolean }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const isDark = mounted ? resolvedTheme === "dark" : true;

  const button = (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm font-medium text-muted transition-colors hover:bg-elevated/60 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
        collapsed && "justify-center px-0"
      )}
    >
      <MoonStar className={cn("size-4 shrink-0", isDark && "text-accent")} />
      {!collapsed ? "Appearance" : null}
    </button>
  );

  return collapsed ? <Tooltip content="Toggle theme" side="right">{button}</Tooltip> : button;
}

function SettingsLinks({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const settingsActive = pathname.startsWith("/dashboard/settings");
  const link = (
    <Link
      href="/dashboard/settings"
      onClick={onNavigate}
      aria-current={settingsActive ? "page" : undefined}
      className={cn(
        "flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
        collapsed && "justify-center px-0",
        settingsActive ? "bg-elevated text-fg" : "text-muted hover:bg-elevated/60 hover:text-fg"
      )}
    >
      <Settings className="size-4 shrink-0" />
      {!collapsed ? "Settings" : null}
    </Link>
  );
  return collapsed ? <Tooltip content="Settings" side="right">{link}</Tooltip> : link;
}
