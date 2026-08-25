import type { ResourceType } from "@/types/database";

export interface DemoResource {
  id: string;
  title: string;
  url: string;
  description: string | null;
  domain: string;
  resource_type: ResourceType;
  is_favorite: boolean;
  tags: string[];
  collection?: string;
}

export const DEMO_RESOURCES: DemoResource[] = [
  {
    id: "demo-1",
    title: "shadcn-ui/ui",
    url: "https://github.com/shadcn-ui/ui",
    description:
      "Beautifully designed components that you can copy and paste into your apps. Accessible. Customizable. Open source.",
    domain: "github.com",
    resource_type: "github_repo",
    is_favorite: true,
    tags: ["react", "ui", "components"],
    collection: "Web Development",
  },
  {
    id: "demo-2",
    title: "React Documentation — Quick Start",
    url: "https://react.dev/learn",
    description:
      "The official React documentation. Learn modern React from first principles with interactive examples.",
    domain: "react.dev",
    resource_type: "documentation",
    is_favorite: true,
    tags: ["react", "learning"],
    collection: "Learning",
  },
  {
    id: "demo-3",
    title: "v0 — Generative UI by Vercel",
    url: "https://v0.dev",
    description:
      "Generate production-ready UI code from simple text prompts. Powered by AI, built for React and Tailwind.",
    domain: "v0.dev",
    resource_type: "ai_tool",
    is_favorite: false,
    tags: ["ai", "design"],
    collection: "AI Tools",
  },
  {
    id: "demo-4",
    title: "Build a Full-Stack App with Next.js — Tutorial",
    url: "https://youtube.com/watch?v=demo-tutorial",
    description:
      "A complete walkthrough of building, deploying, and scaling a full-stack application with the App Router.",
    domain: "youtube.com",
    resource_type: "youtube_video",
    is_favorite: false,
    tags: ["nextjs", "video", "learning"],
    collection: "Learning",
  },
  {
    id: "demo-5",
    title: "Godly — Astronomically good web design",
    url: "https://godly.website",
    description:
      "A curated gallery of exceptional websites for design inspiration. Updated weekly with the best of the web.",
    domain: "godly.website",
    resource_type: "design_inspiration",
    is_favorite: true,
    tags: ["inspiration", "design"],
    collection: "Design Inspiration",
  },
  {
    id: "demo-6",
    title: "Why Your Bookmarks Are Broken — And How to Fix Them",
    url: "https://example-blog.com/bookmarks-are-broken",
    description:
      "An essay on digital clutter, the illusion of saving things for later, and building a system you actually revisit.",
    domain: "example-blog.com",
    resource_type: "article",
    is_favorite: false,
    tags: ["reading", "productivity"],
    collection: "Reading List",
  },
];

export const DEMO_COLLECTIONS = [
  { name: "AI Tools", icon: "bot", count: 24, color: "text-emerald-300 bg-emerald-500/15" },
  { name: "Web Development", icon: "code", count: 41, color: "text-violet-300 bg-violet-500/15" },
  { name: "Design Inspiration", icon: "compass", count: 18, color: "text-pink-300 bg-pink-500/15" },
  { name: "Learning", icon: "graduation", count: 32, color: "text-amber-300 bg-amber-500/15" },
];
