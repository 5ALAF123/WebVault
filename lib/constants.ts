import {
  BookOpen,
  Bot,
  Code2,
  Compass,
  FileText,
  Folder,
  GraduationCap,
  Globe,
  Layers,
  Wrench,
  MonitorPlay,
  type LucideIcon,
} from "lucide-react";
import type { CollectionRow, ResourceType } from "@/types/database";

export const PAGE_SIZE = 24;

export interface TypeMeta {
  value: ResourceType;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  chipClass: string;
  iconClass: string;
}

export const RESOURCE_TYPES: Record<ResourceType, TypeMeta> = {
  website: {
    value: "website",
    label: "Website",
    shortLabel: "Site",
    icon: Globe,
    chipClass: "bg-sky-500/10 text-sky-300 border-sky-500/20",
    iconClass: "text-sky-300 bg-sky-500/15",
  },
  article: {
    value: "article",
    label: "Article",
    shortLabel: "Article",
    icon: FileText,
    chipClass: "bg-orange-500/10 text-orange-300 border-orange-500/20",
    iconClass: "text-orange-300 bg-orange-500/15",
  },
  github_repo: {
    value: "github_repo",
    label: "GitHub Repository",
    shortLabel: "GitHub",
    icon: Code2,
    chipClass: "bg-violet-500/10 text-violet-300 border-violet-500/20",
    iconClass: "text-violet-300 bg-violet-500/15",
  },
  youtube_video: {
    value: "youtube_video",
    label: "YouTube Video",
    shortLabel: "YouTube",
    icon: MonitorPlay,
    chipClass: "bg-red-500/10 text-red-300 border-red-500/20",
    iconClass: "text-red-300 bg-red-500/15",
  },
  documentation: {
    value: "documentation",
    label: "Documentation",
    shortLabel: "Docs",
    icon: BookOpen,
    chipClass: "bg-blue-500/10 text-blue-300 border-blue-500/20",
    iconClass: "text-blue-300 bg-blue-500/15",
  },
  ai_tool: {
    value: "ai_tool",
    label: "AI Tool",
    shortLabel: "AI",
    icon: Bot,
    chipClass: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
    iconClass: "text-emerald-300 bg-emerald-500/15",
  },
  design_inspiration: {
    value: "design_inspiration",
    label: "Design Inspiration",
    shortLabel: "Design",
    icon: Compass,
    chipClass: "bg-pink-500/10 text-pink-300 border-pink-500/20",
    iconClass: "text-pink-300 bg-pink-500/15",
  },
  tutorial: {
    value: "tutorial",
    label: "Tutorial",
    shortLabel: "Tutorial",
    icon: GraduationCap,
    chipClass: "bg-amber-500/10 text-amber-300 border-amber-500/20",
    iconClass: "text-amber-300 bg-amber-500/15",
  },
  tool: {
    value: "tool",
    label: "Tool",
    shortLabel: "Tool",
    icon: Wrench,
    chipClass: "bg-teal-500/10 text-teal-300 border-teal-500/20",
    iconClass: "text-teal-300 bg-teal-500/15",
  },
  other: {
    value: "other",
    label: "Other",
    shortLabel: "Other",
    icon: Layers,
    chipClass: "bg-zinc-500/10 text-zinc-300 border-zinc-500/20",
    iconClass: "text-zinc-300 bg-zinc-500/15",
  },
};

export const RESOURCE_TYPE_LIST = Object.values(RESOURCE_TYPES);

export function typeMeta(type: ResourceType): TypeMeta {
  return RESOURCE_TYPES[type] ?? RESOURCE_TYPES.other;
}

export const COLLECTION_ICONS: { value: string; icon: LucideIcon; label: string }[] = [
  { value: "folder", icon: Folder, label: "Folder" },
  { value: "code", icon: Code2, label: "Code" },
  { value: "book", icon: BookOpen, label: "Book" },
  { value: "bot", icon: Bot, label: "AI" },
  { value: "youtube", icon: MonitorPlay, label: "Video" },
  { value: "compass", icon: Compass, label: "Inspiration" },
  { value: "graduation", icon: GraduationCap, label: "Learning" },
  { value: "layers", icon: Layers, label: "Stack" },
  { value: "globe", icon: Globe, label: "Web" },
  { value: "file", icon: FileText, label: "Reading" },
];

export function collectionIcon(icon: string): LucideIcon {
  return COLLECTION_ICONS.find((i) => i.value === icon)?.icon ?? Folder;
}

export function collectionIconColor(index: number): string {
  const palette = [
    "text-violet-300 bg-violet-500/15",
    "text-sky-300 bg-sky-500/15",
    "text-emerald-300 bg-emerald-500/15",
    "text-amber-300 bg-amber-500/15",
    "text-rose-300 bg-rose-500/15",
    "text-cyan-300 bg-cyan-500/15",
  ];
  return palette[index % palette.length];
}

export function collectionIconFor(collection: Pick<CollectionRow, "icon">): LucideIcon {
  return COLLECTION_ICONS.find((i) => i.value === collection.icon)?.icon ?? Folder;
}

export const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "recently_opened", label: "Recently opened" },
  { value: "alphabetical", label: "Alphabetical" },
];

export const APP_NAME = "WebVault";
export const APP_TAGLINE = "Your entire internet, organized.";
