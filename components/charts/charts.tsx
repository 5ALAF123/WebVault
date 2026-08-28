"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as ReTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { typeMeta } from "@/lib/constants";
import type { ResourceType } from "@/types/database";

const PIE_COLORS = [
  "#818cf8",
  "#f472b6",
  "#34d399",
  "#fbbf24",
  "#38bdf8",
  "#fb923c",
  "#a3e635",
  "#2dd4bf",
];

interface TypeDistributionProps {
  data: { type: ResourceType; count: number }[];
}

export function TypeDistributionChart({ data }: TypeDistributionProps) {
  if (data.length === 0) {
    return <p className="py-10 text-center text-sm text-subtle">Save resources to see your distribution.</p>;
  }

  const chartData = data.map((entry) => ({
    name: typeMeta(entry.type).label,
    value: entry.count,
    color: PIE_COLORS[chartDataSafeIndex(entry.type)],
  }));

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="h-44 w-44 shrink-0" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              innerRadius={52}
              outerRadius={80}
              paddingAngle={3}
              strokeWidth={0}
              animationDuration={700}
            >
              {chartData.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Pie>
            <ReTooltip
              contentStyle={{
                backgroundColor: "var(--surface)",
                border: "1px solid var(--line)",
                borderRadius: "12px",
                fontSize: "12px",
                color: "var(--fg)",
              }}
              labelStyle={{ color: "var(--fg)" }}
              itemStyle={{ color: "var(--fg)" }}
              wrapperStyle={{ outline: "none" }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="grid w-full grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-1">
        {chartData.map((entry) => (
          <li key={entry.name} className="flex items-center gap-2 text-xs text-muted">
            <span className="size-2.5 rounded-full" style={{ background: entry.color }} />
            <span className="flex-1 truncate">{entry.name}</span>
            <span className="font-medium text-fg">{entry.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function chartDataSafeIndex(type: string): number {
  const order = ["github_repo", "youtube_video", "ai_tool", "article", "documentation", "design_inspiration", "website", "other"];
  const idx = order.indexOf(type);
  return (idx === -1 ? 7 : idx) % PIE_COLORS.length;
}

export function GrowthChart({ data }: { data: { date: string; count: number }[] }) {
  if (data.length === 0 || data.every((d) => d.count === 0)) {
    return <p className="py-10 text-center text-sm text-subtle">Your growth chart will appear as you save resources.</p>;
  }
  return (
    <div className="h-56 w-full" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="growthFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8b7cff" stopOpacity={0.45} />
              <stop offset="100%" stopColor="#8b7cff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: "var(--subtle)" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis tick={{ fontSize: 11, fill: "var(--subtle)" }} axisLine={false} tickLine={false} allowDecimals={false} />
          <ReTooltip
            contentStyle={{
              backgroundColor: "var(--surface)",
              border: "1px solid var(--line)",
              borderRadius: "12px",
              fontSize: "12px",
              color: "var(--fg)",
            }}
            labelStyle={{ color: "var(--fg)" }}
            itemStyle={{ color: "var(--fg)" }}
            wrapperStyle={{ outline: "none" }}
          />
          <Area
            type="monotone"
            dataKey="count"
            stroke="#8b7cff"
            strokeWidth={2}
            fill="url(#growthFill)"
            animationDuration={800}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DomainBars({ data }: { data: { domain: string; count: number }[] }) {
  if (data.length === 0) {
    return <p className="py-10 text-center text-sm text-subtle">No domains yet.</p>;
  }
  return (
    <ul className="flex flex-col gap-2.5">
      {data.slice(0, 6).map((item, index) => (
        <li key={item.domain} className="flex items-center gap-3">
          <span className="w-32 shrink-0 truncate text-xs text-muted">{item.domain}</span>
          <div className="h-5 flex-1 overflow-hidden rounded-md bg-elevated">
            <div
              className="h-full rounded-md transition-[width] duration-500"
              style={{
                width: `${(item.count / data[0].count) * 100}%`,
                background: `linear-gradient(90deg, ${PIE_COLORS[index % PIE_COLORS.length]}66, ${PIE_COLORS[index % PIE_COLORS.length]})`,
              }}
            />
          </div>
          <span className="w-6 shrink-0 text-right text-xs font-medium text-fg">{item.count}</span>
        </li>
      ))}
    </ul>
  );
}
