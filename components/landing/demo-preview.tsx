"use client";

import { DashboardMock } from "@/components/landing/dashboard-mock";
import { Reveal, SectionHeading } from "@/components/landing/reveal";

export function DemoPreview() {
  return (
    <section id="demo" className="scroll-mt-20 border-y border-line bg-surface/40 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Interactive demo"
          title="This is what your vault could look like"
          description="A realistic preview of the WebVault dashboard — stats, collections, tags and resources working together."
        />
        <Reveal delay={0.1} className="mt-12">
          <div className="relative mx-auto max-w-5xl">
            <div
              aria-hidden="true"
              className="absolute -inset-x-10 top-10 h-full rounded-b-[40px] bg-accent/8 blur-3xl"
            />
            <DashboardMock />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
