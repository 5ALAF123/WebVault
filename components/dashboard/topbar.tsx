"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { LogOut, Menu, Plus, Search, Settings, SunMoon, UserRound } from "lucide-react";
import { useTheme } from "next-themes";
import { useVault } from "@/components/providers/vault-provider";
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
import { Button } from "@/components/ui/button";
import { initials } from "@/lib/utils";

interface TopbarProps {
  onOpenSidebar: () => void;
  onOpenSearch: () => void;
  onOpenAddResource: () => void;
}

export function Topbar({ onOpenSidebar, onOpenSearch, onOpenAddResource }: TopbarProps) {
  const { profile, user, signOut } = useVault();
  const router = useRouter();

  const displayName = profile?.display_name ?? profile?.username ?? "Account";
  const email = user?.email ?? "";

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-line bg-background/80 px-4 backdrop-blur-xl">
      <button
        onClick={onOpenSidebar}
        aria-label="Open navigation menu"
        className="flex size-9 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-elevated hover:text-fg lg:hidden"
      >
        <Menu className="size-4.5" />
      </button>

      <button
        onClick={onOpenSearch}
        className="group hidden h-9 w-full max-w-md items-center gap-2 rounded-lg border border-line bg-surface px-3 text-sm text-subtle shadow-sm transition-colors hover:border-line-strong sm:flex"
        aria-label="Open search"
      >
        <Search className="size-3.5" />
        Search your vault…
        <kbd className="ml-auto rounded border border-line bg-elevated px-1 font-mono text-[10px]">⌘K</kbd>
      </button>

      <button
        onClick={onOpenSearch}
        aria-label="Search"
        className="flex size-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-elevated hover:text-fg sm:hidden"
      >
        <Search className="size-4.5" />
      </button>

      <div className="ml-auto flex items-center gap-2">
        <Button variant="primary" size="sm" onClick={onOpenAddResource} className="hidden md:inline-flex">
          <Plus />
          Add Resource
        </Button>
        <button
          onClick={onOpenAddResource}
          aria-label="Add resource"
          className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-b from-accent to-accent-strong text-white shadow-[0_2px_8px_-2px_var(--accent-glow)] transition-all hover:brightness-110 active:scale-95 md:hidden"
        >
          <Plus className="size-4" />
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              aria-label="Open account menu"
              className="flex size-8 items-center justify-center rounded-full bg-gradient-to-b from-accent to-accent-strong text-xs font-semibold text-white outline-none ring-offset-2 ring-offset-background transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              {initials(displayName)}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel className="normal-case">
              <p className="truncate text-sm font-medium text-fg">{displayName}</p>
              <p className="truncate text-xs font-normal text-subtle">{email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => router.push("/dashboard/settings")}>
              <UserRound />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => router.push("/dashboard/settings?section=appearance")}>
              <Settings />
              Settings
            </DropdownMenuItem>
            <ThemeMenuItems />
            <DropdownMenuSeparator />
            <DropdownMenuItem destructive onSelect={() => void signOut()}>
              <LogOut />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

function ThemeMenuItems() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <SunMoon />
        Theme
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent>
        {(["light", "dark", "system"] as const).map((option) => (
          <DropdownMenuItem
            key={option}
            onSelect={() => setTheme(option)}
            className={theme === option ? "text-accent" : undefined}
          >
            {option.charAt(0).toUpperCase() + option.slice(1)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}
