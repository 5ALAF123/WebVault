"use client";

import { BookmarkX, FolderSearch, MapPinOff, Layers } from "lucide-react";
import { Reveal, SectionHeading } from "@/components/landing/reveal";

const PROBLEMS = [
  {
    icon: BookmarkX,
    title: "Bookmarks become chaos",
    description:
      "Hundreds of unsorted links buried in folders you never open again. The more you save, the less you find.",
  },
  {
    icon: FolderSearch,
    title: "Useful links get lost",
    description:
      "That perfect tutorial or reference disappears the moment you close the tab — gone until you need it most.",
  },
  {
    icon: MapPinOff,
    title: "You forget where you found it",
    description:
      "\u201CWhere did I see that tool?\u201D Searching your browser history is not a system. It's archaeology.",
  },
  {
    icon: Layers,
    title: "Collections are unmaintainable",
    description:
      "Manual organizing takes discipline nobody has. Without automation, every system eventually collapses.",
  },
];

export function Problem() {
  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="The problem"
          title="Your links deserve better than a graveyard"
          description="Every day you discover things worth keeping. And every day, traditional bookmarking fails to keep them findable."
        />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PROBLEMS.map((problem, index) => (
            <Reveal key={problem.title} delay={index * 0.07}>
              <div className="group h-full rounded-2xl border border-line bg-surface p-5 shadow-card transition-colors hover:border-line-strong">
                <div className="flex size-9 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10 text-red-400 [&_svg]:size-4">
                  <problem.icon />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-fg">{problem.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{problem.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
