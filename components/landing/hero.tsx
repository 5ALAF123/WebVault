"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronRight, PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashboardMock } from "@/components/landing/dashboard-mock";

export function Hero() {
  const reduced = useReducedMotion();

  return (
    <section className="relative overflow-hidden pt-32 pb-16 sm:pt-40 sm:pb-24">
      <div className="grid-pattern pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black_20%,transparent_75%)]" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-100 w-200 max-w-full -translate-x-1/2 rounded-full bg-accent/15 blur-[120px]"
        style={reduced ? undefined : { animation: "pulseGlow 7s ease-in-out infinite" }}
      />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-3xl text-center"
        >
          <Link
            href="/signup"
            className="group inline-flex items-center gap-2 rounded-full border border-line bg-surface py-1 pl-1 pr-3 text-xs text-muted shadow-card transition-colors hover:text-fg"
          >
            <span className="rounded-full bg-accent/15 px-2 py-0.5 font-medium text-accent">New</span>
            Your personal internet library awaits
            <ChevronRight className="size-3 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <h1 className="mt-6 text-balance text-4xl font-semibold leading-[1.08] tracking-tight text-fg sm:text-6xl">
            Your entire internet,{" "}
            <span className="text-gradient">organized.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted sm:text-lg">
            WebVault turns scattered bookmarks and useful links into an intelligent personal
            resource library — automatically enriched, organized, and searchable.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button size="lg" variant="primary" asChild className="w-full sm:w-auto">
              <Link href="/signup">
                Start Building Your Vault
                <ArrowRight />
              </Link>
            </Button>
            <Button size="lg" variant="secondary" asChild className="w-full sm:w-auto">
              <a href="#demo">
                <PlayCircle />
                Explore Demo
              </a>
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 48 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto mt-14 max-w-5xl sm:mt-20"
        >
          <div
            aria-hidden="true"
            className="absolute -inset-x-8 top-8 h-full rounded-b-[40px] bg-accent/10 blur-3xl"
          />
          <div className="relative [perspective:1600px]">
            <motion.div
              style={
                reduced
                  ? undefined
                  : { rotateX: "10deg", transformStyle: "preserve-3d", animation: "floatY 9s ease-in-out infinite" }
              }
              initial={reduced ? false : { rotateX: 16 }}
              animate={reduced ? undefined : { rotateX: 10 }}
              transition={{ duration: 1, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <DashboardMock />
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
