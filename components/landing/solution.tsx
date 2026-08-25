"use client";

import {
  Bot,
  FolderPlus,
  MousePointerClick,
  ScanSearch,
  Sparkles,
  Tags,
} from "lucide-react";
import { Reveal, SectionHeading } from "@/components/landing/reveal";

const SOLUTIONS = [
  {
    icon: ScanSearch,
    title: "Paste a link — WebVault does the rest",
    description:
      "Metadata, favicons, previews and the resource type are detected automatically the moment you save.",
  },
  {
    icon: Tags,
    title: "Smart organization",
    description:
      "Tags, collections and favorites give every resource a place. Nothing is ever more than two clicks away.",
  },
  {
    icon: MousePointerClick,
    title: "Find anything instantly",
    description:
      "Blazing-fast search across titles, notes, domains and tags — with a command palette that feels instant.",
  },
];

export function Solution() {
  return (
    <section className="border-y border-line bg-surface/40 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="The solution"
          title="A vault that organizes itself"
          description="WebVault combines bookmarks, collections and intelligent metadata so your library maintains itself."
        />
        <div className="mt-12 grid items-start gap-10 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            {SOLUTIONS.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.08}>
                <div className="flex gap-4">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent [&_svg]:size-5">
                    <item.icon />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-fg">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{item.description}</p>
                  </div>
                </div>
              </Reveal>
            ))}
            <Reveal delay={0.3}>
              <div className="flex items-center gap-3 rounded-2xl border border-line bg-background p-4 pl-5 shadow-card">
                <Sparkles className="size-4 shrink-0 text-accent" />
                <p className="text-sm text-muted">
                  Every save is enriched in milliseconds. You just keep collecting.
                </p>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.15}>
            <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
              <div className="flex items-center gap-1.5 pb-4">
                <span className="size-2.5 rounded-full bg-red-400/70" />
                <span className="size-2.5 rounded-full bg-amber-400/70" />
                <span className="size-2.5 rounded-full bg-emerald-400/70" />
                <span className="ml-3 truncate font-mono text-xs text-subtle">webvault.app/dashboard</span>
              </div>
              <div className="rounded-xl border border-line bg-elevated p-3">
                <div className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2.5">
                  <FolderPlus className="size-4 shrink-0 text-accent" />
                  <span className="font-mono text-xs text-muted">
                    github.com/vercel/next.js
                  </span>
                  <span className="ml-auto flex items-center gap-1 rounded border border-emerald-500/25 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300">
                    <Bot className="size-3" /> Detected
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 px-1 text-xs">
                  <span className="text-subtle">Type</span>
                  <span className="font-medium text-fg">GitHub Repository</span>
                  <span className="text-subtle">Title</span>
                  <span className="truncate font-medium text-fg">vercel/next.js · The React Framework</span>
                  <span className="text-subtle">Domain</span>
                  <span className="text-fg">github.com</span>
                  <span className="text-subtle">Favicon</span>
                  <span className="flex items-center gap-1.5 text-fg">
                    <span className="size-3 rounded-sm bg-violet-500/60" /> Detected
                  </span>
                  <span className="text-subtle">Preview</span>
                  <span className="flex items-center gap-1.5 text-fg">
                    <span className="h-2 w-16 rounded-full bg-gradient-to-r from-violet-500/50 to-sky-500/50" /> Found
                  </span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
