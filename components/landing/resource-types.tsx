"use client";

import { motion } from "framer-motion";
import {
  ArrowDown,
  BookOpen,
  Bot,
  Code2,
  FileText,
  Globe,
  MonitorPlay,
} from "lucide-react";
import { Reveal, SectionHeading } from "@/components/landing/reveal";
import { typeMeta } from "@/lib/constants";
import { cn } from "@/lib/utils";

const TYPES = [
  { example: "GitHub", url: "github.com/user/project", icon: Code2 },
  { example: "YouTube", url: "youtube.com/watch?v=…", icon: MonitorPlay },
  { example: "Docs", url: "docs.example.com/api", icon: BookOpen },
  { example: "AI Tool", url: "chat.openai.com", icon: Bot },
  { example: "Article", url: "blog.example.com/post", icon: FileText },
  { example: "Website", url: "example.com", icon: Globe },
];

export function ResourceTypes() {
  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Resource types"
          title="Every kind of link, understood"
          description="WebVault detects what you saved and gives it the right identity automatically."
        />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TYPES.map((item, index) => {
            const meta = typeMeta(
              item.icon === Code2
                ? "github_repo"
                : item.icon === MonitorPlay
                  ? "youtube_video"
                  : item.icon === BookOpen
                    ? "documentation"
                    : item.icon === Bot
                      ? "ai_tool"
                      : item.icon === FileText
                        ? "article"
                        : "website"
            );
            return (
              <Reveal key={item.example} delay={(index % 3) * 0.07}>
                <motion.div
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2 }}
                  className="flex h-full items-center gap-4 rounded-2xl border border-line bg-surface p-5 shadow-card"
                >
                  <div
                    className={cn(
                      "flex size-11 shrink-0 items-center justify-center rounded-xl [&_svg]:size-5",
                      meta.iconClass
                    )}
                  >
                    <item.icon />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-fg">{meta.label}</p>
                    <p className="truncate font-mono text-xs text-subtle">{item.url}</p>
                  </div>
                  <ArrowDown className="hidden size-4 shrink-0 rotate-[-90deg] text-subtle sm:block" aria-hidden="true" />
                </motion.div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
