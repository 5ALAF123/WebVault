"use client";

import {
  BarChart3,
  FolderTree,
  LayoutGrid,
  NotebookPen,
  Search,
  Sparkles,
  Star,
  Tags,
} from "lucide-react";
import { Reveal, SectionHeading } from "@/components/landing/reveal";

const FEATURES = [
  {
    icon: LayoutGrid,
    title: "Smart Organization",
    description:
      "Every resource is automatically typed and classified the moment it's saved.",
  },
  {
    icon: Search,
    title: "Powerful Search",
    description:
      "Search across titles, descriptions, notes, domains and tags from one place.",
  },
  {
    icon: FolderTree,
    title: "Collections",
    description:
      "Group related resources into beautiful collections for projects and topics.",
  },
  {
    icon: Sparkles,
    title: "Automatic Metadata",
    description:
      "Titles, descriptions, favicons and preview images fetched for you securely server-side.",
  },
  {
    icon: Tags,
    title: "Tags",
    description:
      "A consistent color-coded tag system that stays clean even at hundreds of links.",
  },
  {
    icon: NotebookPen,
    title: "Notes",
    description:
      "Attach your future self a reminder to every resource you save.",
  },
  {
    icon: Star,
    title: "Favorites",
    description:
      "Star the essentials and get a dedicated page of everything you reach for often.",
  },
  {
    icon: BarChart3,
    title: "Analytics",
    description:
      "See what you save, what you revisit and how your vault grows over time.",
  },
];

export function Features() {
  return (
    <section id="features" className="scroll-mt-20 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Features"
          title="Everything a modern vault needs"
          description="Thoughtfully built features that work together — not a pile of checkboxes."
        />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature, index) => (
            <Reveal key={feature.title} delay={(index % 4) * 0.06}>
              <div className="group relative h-full overflow-hidden rounded-2xl border border-line bg-surface p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-pop">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-10 size-28 rounded-full bg-accent/0 blur-2xl transition-colors duration-300 group-hover:bg-accent/10"
                />
                <div className="flex size-9 items-center justify-center rounded-lg border border-line bg-elevated text-accent [&_svg]:size-4">
                  <feature.icon />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-fg">{feature.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{feature.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
