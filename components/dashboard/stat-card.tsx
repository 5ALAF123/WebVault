"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Folder, Heart, Layers, Sparkles, Globe, type LucideIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { DashboardStats } from "@/types/database";

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = React.useState(0);
  const previous = React.useRef(0);

  React.useEffect(() => {
    const from = previous.current;
    previous.current = value;
    let frame: number;
    const start = performance.now();
    const duration = 700;
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + (value - from) * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <span>{display.toLocaleString()}</span>;
}

const STAT_CONFIGS: {
  key: keyof DashboardStats;
  label: string;
  icon: LucideIcon;
  accentClass: string;
}[] = [
  { key: "totalResources", label: "Total Resources", icon: Globe, accentClass: "text-sky-300 bg-sky-500/15" },
  { key: "favorites", label: "Favorites", icon: Heart, accentClass: "text-red-300 bg-red-500/15" },
  { key: "collections", label: "Collections", icon: Folder, accentClass: "text-violet-300 bg-violet-500/15" },
  { key: "tags", label: "Tags", icon: Layers, accentClass: "text-emerald-300 bg-emerald-500/15" },
  { key: "thisWeek", label: "Added This Week", icon: Sparkles, accentClass: "text-amber-300 bg-amber-500/15" },
];

export function StatsGrid({ stats, loading }: { stats: DashboardStats; loading: boolean }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="rounded-2xl border border-line bg-surface p-4 shadow-card">
            <Skeleton className="size-8 rounded-lg" />
            <Skeleton className="mt-3 h-7 w-14" />
            <Skeleton className="mt-2 h-3 w-20" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
      {STAT_CONFIGS.map((config, index) => (
        <motion.div
          key={config.key}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
          whileHover={{ y: -2 }}
          className="rounded-2xl border border-line bg-surface p-4 shadow-card transition-colors hover:border-line-strong"
        >
          <span className={`flex size-8 items-center justify-center rounded-lg ${config.accentClass}`}>
            <config.icon className="size-4" />
          </span>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-fg">
            <AnimatedNumber value={stats[config.key]} />
          </p>
          <p className="mt-0.5 truncate text-xs text-muted">{config.label}</p>
        </motion.div>
      ))}
    </div>
  );
}
