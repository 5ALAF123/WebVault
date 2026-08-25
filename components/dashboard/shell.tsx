"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, X } from "lucide-react";
import { VaultProvider, useVault } from "@/components/providers/vault-provider";
import { SidebarContent } from "@/components/dashboard/sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import { CommandPalette } from "@/components/dashboard/command-palette";
import { ResourceUIProvider } from "@/components/resources/resource-ui-provider";
import { LogoMark } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { cn } from "@/lib/utils";

function isMac(): boolean {
  if (typeof navigator === "undefined") return false;
  return /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent);
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <VaultProvider>
      <DashboardChrome>{children}</DashboardChrome>
    </VaultProvider>
  );
}

function DashboardChrome({ children }: { children: React.ReactNode }) {
  const { status } = useVault();
  const [collapsed, setCollapsed] = useLocalStorage("webvault-sidebar-collapsed", false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const [addOpen, setAddOpen] = React.useState(false);

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (status === "unconfigured") return <SetupNotice />;
  if (status === "loading") return <SplashScreen />;
  if (status === "anonymous") {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background px-4">
        <LogoMark />
        <p className="text-sm text-muted">Your session has ended.</p>
        <Button variant="primary" asChild>
          <Link href="/login">Sign in again</Link>
        </Button>
      </div>
    );
  }

  const shortcutLabel = isMac() ? "⌘K" : "Ctrl K";

  return (
    <ResourceUIProvider
      addModal={{ open: addOpen, setOpen: setAddOpen }}
    >
      <div className="flex min-h-dvh bg-background">
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-30 hidden border-r border-line bg-surface/60 backdrop-blur-sm transition-[width] duration-200 lg:block",
            collapsed ? "w-16" : "w-60"
          )}
        >
          <SidebarContent collapsed={collapsed} />
          <button
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="absolute -right-3.5 top-4 z-40 hidden size-7 items-center justify-center rounded-full border border-line bg-surface text-subtle shadow-card transition-all hover:text-fg lg:flex"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cn("size-3.5 transition-transform duration-200", !collapsed && "rotate-180")} aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </aside>

        <AnimatePresence>
          {drawerOpen ? (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] lg:hidden"
                onClick={() => setDrawerOpen(false)}
                aria-hidden="true"
              />
              <motion.aside
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-line bg-surface shadow-pop lg:hidden"
                role="dialog"
                aria-label="Navigation menu"
              >
                <button
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="absolute right-3 top-4 z-10 rounded-md p-1 text-subtle transition-colors hover:bg-elevated hover:text-fg"
                >
                  <X className="size-4" />
                </button>
                <SidebarContent
                  collapsed={false}
                  onNavigate={() => setDrawerOpen(false)}
                />
              </motion.aside>
            </>
          ) : null}
        </AnimatePresence>

        <div
          className={cn(
            "flex min-w-0 flex-1 flex-col transition-[padding] duration-200",
            collapsed ? "lg:pl-16" : "lg:pl-60"
          )}
        >
          <Topbar
            onOpenSidebar={() => setDrawerOpen(true)}
            onOpenSearch={() => setPaletteOpen(true)}
            onOpenAddResource={() => setAddOpen(true)}
          />
          <main className="min-w-0 flex-1 px-4 pb-10 pt-5 sm:px-6">{children}</main>
          <p className="sr-only">Keyboard shortcut for search: {shortcutLabel}</p>
        </div>

        <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
      </div>
    </ResourceUIProvider>
  );
}

function SplashScreen() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25 }}
        className="flex flex-col items-center gap-3"
      >
        <motion.div
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
        >
          <LogoMark className="size-11 rounded-xl" />
        </motion.div>
        <span className="text-xs text-subtle">Opening your vault…</span>
      </motion.div>
    </div>
  );
}

function SetupNotice() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4">
      <div className="max-w-md rounded-2xl border border-amber-500/25 bg-surface p-6 shadow-pop">
        <div className="flex items-center gap-2.5">
          <AlertTriangle className="size-5 text-amber-400" />
          <h1 className="text-base font-semibold text-fg">Connect Supabase to continue</h1>
        </div>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted marker:text-subtle">
          <li>
            Create a project at{" "}
            <a href="https://supabase.com" target="_blank" rel="noreferrer" className="text-accent hover:underline">
              supabase.com
            </a>
          </li>
          <li>
            Run the SQL from{" "}
            <code className="rounded border border-line bg-elevated px-1 font-mono text-xs text-fg">
              supabase/migrations/0001_init.sql
            </code>{" "}
            in the SQL editor
          </li>
          <li>Copy your project URL and anon key into .env.local</li>
          <li>Restart the dev server</li>
        </ol>
        <p className="mt-4 text-xs text-subtle">
          See the README for full setup instructions.
        </p>
      </div>
    </div>
  );
}
