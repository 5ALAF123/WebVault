"use client";

import * as React from "react";
import { motion, useInView } from "framer-motion";
import {
  BookOpen,
  Code2,
  Compass,
  Folder,
  Globe,
  GraduationCap,
  Heart,
  Layers,
  LayoutGrid,
  Search,
  Settings,
  Sparkles,
  Star,
} from "lucide-react";
import { DEMO_RESOURCES } from "@/lib/demo-data";
import { typeMeta, type TypeMeta } from "@/lib/constants";
import { cn } from "@/lib/utils";

function Counter({ value }: { value: number }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [display, setDisplay] = React.useState(0);

  React.useEffect(() => {
    if (!inView) return;
    let frame: number;
    const start = performance.now();
    const duration = 900;
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, value]);

  return <span ref={ref}>{display.toLocaleString()}</span>;
}

const DEMO_TYPE_ICONS: Record<string, TypeMeta> = {
  github_repo: typeMeta("github_repo"),
  documentation: typeMeta("documentation"),
  ai_tool: typeMeta("ai_tool"),
  youtube_video: typeMeta("youtube_video"),
  design_inspiration: typeMeta("design_inspiration"),
  article: typeMeta("article"),
};

const SIDEBAR_MAIN = [
  { icon: LayoutGrid, label: "Overview", active: false },
  { icon: Globe, label: "All Resources", active: true },
  { icon: Star, label: "Favorites", active: false },
];

const SIDEBAR_TAGS = ["ai", "react", "design", "learning"];

export function DashboardMock({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "overflow-hidden rounded-xl border border-line bg-surface shadow-pop",
        className
      )}
    >
      <div className="flex min-h-105 text-[11px] leading-relaxed">
        <div className="hidden w-44 shrink-0 flex-col border-r border-line bg-surface p-3 sm:flex">
          <div className="flex items-center gap-2 px-1 pb-3">
            <span className="flex size-6 items-center justify-center rounded-md bg-gradient-to-b from-accent to-accent-strong text-white">
              <Layers className="size-3.5" />
            </span>
            <span className="font-semibold text-fg">
              Web<span className="text-accent">Vault</span>
            </span>
          </div>
          <p className="px-2 pb-1 text-[10px] font-medium uppercase tracking-wider text-subtle">Main</p>
          <div className="flex flex-col gap-0.5">
            {SIDEBAR_MAIN.map((item) => (
              <span
                key={item.label}
                className={cn(
                  "flex items-center gap-2 rounded-md px-2 py-1.5 font-medium",
                  item.active ? "bg-elevated text-fg" : "text-muted"
                )}
              >
                <item.icon className="size-3.5" />
                {item.label}
              </span>
            ))}
          </div>
          <p className="mt-4 px-2 pb-1 text-[10px] font-medium uppercase tracking-wider text-subtle">Tags</p>
          <div className="flex flex-wrap gap-1 px-1">
            {SIDEBAR_TAGS.map((tag) => (
              <span key={tag} className="rounded border border-line px-1.5 py-0.5 text-muted">
                #{tag}
              </span>
            ))}
          </div>
          <div className="mt-auto flex items-center gap-2 rounded-md px-2 py-1.5 text-muted">
            <Settings className="size-3.5" />
            Settings
          </div>
        </div>
        <div className="min-w-0 flex-1 bg-background/60">
          <div className="flex h-11 items-center gap-2 border-b border-line px-3">
            <span className="flex h-7 w-full max-w-56 items-center gap-1.5 rounded-md border border-line bg-surface px-2 text-subtle">
              <Search className="size-3" />
              Search your vault…
              <span className="ml-auto hidden rounded border border-line px-1 font-mono text-[9px] sm:inline">⌘K</span>
            </span>
            <span className="ml-auto flex size-6 items-center justify-center rounded-full bg-gradient-to-b from-emerald-400 to-teal-500 font-semibold text-white">
              A
            </span>
          </div>
          <div className="space-y-3 p-3">
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
              {[
                { label: "Resources", value: 248, icon: Globe },
                { label: "Favorites", value: 36, icon: Heart },
                { label: "Collections", value: 8, icon: Folder },
                { label: "This week", value: 12, icon: Sparkles },
              ].map((stat) => (
                <div key={stat.label} className="rounded-lg border border-line bg-surface p-2.5">
                  <div className="flex items-center gap-1.5 text-subtle">
                    <stat.icon className="size-3" />
                    <span className="truncate">{stat.label}</span>
                  </div>
                  <p className="mt-1 text-base font-semibold tracking-tight text-fg">
                    <Counter value={stat.value} />
                  </p>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
              {DEMO_RESOURCES.slice(0, 6).map((resource, index) => {
                const meta =
                  DEMO_TYPE_ICONS[resource.resource_type] ?? DEMO_TYPE_ICONS.article;
                const Icon =
                  resource.resource_type === "github_repo"
                    ? Code2
                    : resource.resource_type === "design_inspiration"
                      ? Compass
                      : resource.resource_type === "documentation"
                        ? BookOpen
                        : resource.resource_type === "tutorial"
                          ? GraduationCap
                          : resource.resource_type === "website"
                            ? Globe
                            : meta.icon;
                return (
                  <motion.div
                    key={resource.id}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.15 + index * 0.07, duration: 0.45, ease: "easeOut" }}
                    className="group/card relative overflow-hidden rounded-lg border border-line bg-surface p-2.5 transition-colors hover:border-line-strong"
                  >
                    <div className="flex items-start gap-2">
                      <span className={cn("mt-0.5 flex size-5 shrink-0 items-center justify-center rounded", meta.iconClass)}>
                        <Icon className="size-3" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-fg">{resource.title}</p>
                        <p className="truncate text-subtle">{resource.domain}</p>
                        <p className="mt-1 line-clamp-2 text-muted">{resource.description}</p>
                      </div>
                      {resource.is_favorite ? (
                        <Heart className="size-3 shrink-0 fill-red-400 text-red-400" />
                      ) : null}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-1">
                      {resource.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className="rounded border border-line px-1 py-px text-[9px] text-muted">
                          #{tag}
                        </span>
                      ))}
                      <span className={cn("ml-auto rounded border px-1 py-px text-[9px] font-medium", meta.chipClass)}>
                        {meta.shortLabel}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
