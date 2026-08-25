import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url.replace(/^https?:\/\//, "").split("/")[0] ?? url;
  }
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: new Date(iso).getFullYear() === new Date().getFullYear() ? undefined : "numeric",
  });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function timeAgo(iso: string): string {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 45) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks}w ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

const TAG_PALETTE = [
  "violet",
  "blue",
  "emerald",
  "amber",
  "rose",
  "cyan",
  "orange",
  "lime",
  "fuchsia",
  "teal",
  "indigo",
  "red",
] as const;

export type TagColorKey = (typeof TAG_PALETTE)[number];

export const TAG_COLORS: Record<TagColorKey, { chip: string; dot: string; active: string }> = {
  violet: {
    chip: "bg-violet-500/10 text-violet-400 border-violet-500/20 hover:bg-violet-500/20",
    dot: "bg-violet-400",
    active: "bg-violet-500 text-white border-violet-500",
  },
  blue: {
    chip: "bg-blue-500/10 text-blue-400 border-blue-500/20 hover:bg-blue-500/20",
    dot: "bg-blue-400",
    active: "bg-blue-500 text-white border-blue-500",
  },
  emerald: {
    chip: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20",
    dot: "bg-emerald-400",
    active: "bg-emerald-500 text-white border-emerald-500",
  },
  amber: {
    chip: "bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20",
    dot: "bg-amber-400",
    active: "bg-amber-500 text-white border-amber-500",
  },
  rose: {
    chip: "bg-rose-500/10 text-rose-400 border-rose-500/20 hover:bg-rose-500/20",
    dot: "bg-rose-400",
    active: "bg-rose-500 text-white border-rose-500",
  },
  cyan: {
    chip: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20 hover:bg-cyan-500/20",
    dot: "bg-cyan-400",
    active: "bg-cyan-500 text-white border-cyan-500",
  },
  orange: {
    chip: "bg-orange-500/10 text-orange-400 border-orange-500/20 hover:bg-orange-500/20",
    dot: "bg-orange-400",
    active: "bg-orange-500 text-white border-orange-500",
  },
  lime: {
    chip: "bg-lime-500/10 text-lime-400 border-lime-500/20 hover:bg-lime-500/20",
    dot: "bg-lime-400",
    active: "bg-lime-500 text-white border-lime-500",
  },
  fuchsia: {
    chip: "bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/20 hover:bg-fuchsia-500/20",
    dot: "bg-fuchsia-400",
    active: "bg-fuchsia-500 text-white border-fuchsia-500",
  },
  teal: {
    chip: "bg-teal-500/10 text-teal-400 border-teal-500/20 hover:bg-teal-500/20",
    dot: "bg-teal-400",
    active: "bg-teal-500 text-white border-teal-500",
  },
  indigo: {
    chip: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20 hover:bg-indigo-500/20",
    dot: "bg-indigo-400",
    active: "bg-indigo-500 text-white border-indigo-500",
  },
  red: {
    chip: "bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20",
    dot: "bg-red-400",
    active: "bg-red-500 text-white border-red-500",
  },
};

export function tagColor(name: string): TagColorKey {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return TAG_PALETTE[hash % TAG_PALETTE.length];
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  if (parts.length === 0) return "?";
  return parts.map((p) => p[0]?.toUpperCase() ?? "").join("") || "?";
}

export function truncate(str: string, max: number): string {
  if (str.length <= max) return str;
  return str.slice(0, max - 1).trimEnd() + "\u2026";
}

export function startOfWeek(date = new Date()): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = (day + 6) % 7;
  d.setDate(d.getDate() - diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function prettifyUrlTitle(url: string): string {
  try {
    const parsed = new URL(url);
    const slug = parsed.pathname.split("/").filter(Boolean).pop();
    if (!slug || slug === "") {
      return getDomain(url)
        .split(".")[0]
        .replace(/^\w/, (c) => c.toUpperCase());
    }
    const cleaned = decodeURIComponent(slug)
      .replace(/\.(html?|php|aspx?)$/i, "")
      .replace(/[-_+]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return cleaned.replace(/\b\w/g, (c) => c.toUpperCase()).slice(0, 120) || getDomain(url);
  } catch {
    return url.slice(0, 80);
  }
}

export function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function isValidUrl(input: string): boolean {
  try {
    const u = new URL(normalizeUrl(input));
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export function pluralize(count: number, singular: string, plural?: string): string {
  return count === 1 ? singular : (plural ?? `${singular}s`);
}
