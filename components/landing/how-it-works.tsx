"use client";

import { FolderInput, Search, Upload } from "lucide-react";
import { Reveal, SectionHeading } from "@/components/landing/reveal";

const STEPS = [
  {
    number: "01",
    icon: Upload,
    title: "Save",
    description:
      "Paste any URL into WebVault. Metadata, previews and resource type are detected automatically.",
  },
  {
    number: "02",
    icon: FolderInput,
    title: "Organize",
    description:
      "Drop it into a collection, add tags and attach notes. Or let smart defaults do it for you.",
  },
  {
    number: "03",
    icon: Search,
    title: "Find",
    description:
      "Search, filter and rediscover anything in seconds — from any device, forever.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 border-y border-line bg-surface/40 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="How it works"
          title="Three steps. That's it."
          description="A workflow so simple you'll actually stick with it."
        />
        <div className="relative mt-14 grid gap-10 sm:grid-cols-3 sm:gap-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[16%] right-[16%] top-7 hidden h-px bg-gradient-to-r from-line via-accent/40 to-line sm:block"
          />
          {STEPS.map((step, index) => (
            <Reveal key={step.number} delay={index * 0.12}>
              <div className="relative flex flex-col items-center text-center">
                <div className="relative z-10 flex size-14 items-center justify-center rounded-2xl border border-line bg-background shadow-card [&_svg]:size-6 [&_svg]:text-accent">
                  <step.icon />
                  <span className="absolute -right-1.5 -top-1.5 rounded-full border border-line bg-elevated px-1.5 py-px font-mono text-[10px] font-semibold text-muted">
                    {step.number}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-semibold text-fg">{step.title}</h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">{step.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
