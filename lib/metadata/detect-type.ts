import type { ResourceType } from "@/types/database";
import { getDomain } from "@/lib/utils";

interface TypeRule {
  test: (hostname: string, path: string, full: string) => boolean;
  type: ResourceType;
}

function hostMatches(hostname: string, patterns: string[]): boolean {
  return patterns.some(
    (p) => hostname === p || hostname.endsWith(`.${p}`)
  );
}

const RULES: TypeRule[] = [
  {
    type: "youtube_video",
    test: (h, p) =>
      hostMatches(h, ["youtube.com", "youtu.be", "youtube-nocookie.com"]) &&
      (p.startsWith("/watch") || p.startsWith("/shorts") || h === "youtu.be" || p.startsWith("/embed")),
  },
  {
    type: "github_repo",
    test: (h, p) =>
      hostMatches(h, ["github.com", "gist.github.com"]) &&
      /^\/[^/]+\/[^/]+/.test(p) &&
      !p.startsWith("/topics/") &&
      !p.startsWith("/features") &&
      !p.startsWith("/sponsors") &&
      !p.startsWith("/marketplace") &&
      !p.startsWith("/settings") &&
      !p.startsWith("/explore") &&
      !p.startsWith("/trending"),
  },
  {
    type: "documentation",
    test: (h, p) =>
      h.startsWith("docs.") ||
      h.startsWith("developer.") ||
      h.startsWith("developers.") ||
      h.endsWith(".dev/docs") ||
      /\/docs?(\/|$)/.test(p) ||
      /\/reference(\/|$)/.test(p) ||
      /\/api(-docs)?(\/|$)/.test(p),
  },
  {
    type: "ai_tool",
    test: (h, p) =>
      hostMatches(h, [
        "chat.openai.com", "chatgpt.com", "openai.com", "claude.ai", "anthropic.com",
        "gemini.google.com", "bard.google.com", "huggingface.co", "perplexity.ai",
        "midjourney.com", "runwayml.com", "elevenlabs.io", "copy.ai", "jasper.ai",
        "notion.so", "cursor.com", "cursor.sh", "v0.dev", "lovable.dev", "bolt.new",
        "poe.com", "character.ai", "leonardo.ai", "ideogram.ai", "sunos.com", "suno.ai",
      ]) || /\/ai(\/|$)/.test(p) && hostMatches(h, ["google.com"]),
  },
  {
    type: "design_inspiration",
    test: (h) =>
      hostMatches(h, [
        "dribbble.com", "behance.net", "figma.com", "awwwards.com", "mobbin.com",
        "godly.website", "pinterest.com", "land-book.com", "lapa.ninja",
        "onepagelove.com", "siteinspire.com", "coolors.co", "fontpair.co",
      ]),
  },
  {
    type: "article",
    test: (h, p) =>
      hostMatches(h, [
        "medium.com", "dev.to", "substack.com", "hashnode.com", "news.ycombinator.com",
        "arstechnica.com", "theverge.com", "techcrunch.com", "smashingmagazine.com",
        "css-tricks.com", "web.dev", "javascript.info",
      ]) || /\/blog(\/|$)|\/articles?(\/|$)|\/posts?\/|\/p\//.test(p),
  },
  {
    type: "tutorial",
    test: (h, p) => /\/tutorials?(\/|$)|\/courses?(\/|$)|\/learn(\/|$)|\/guide(\/|$)/.test(p) ||
      hostMatches(h, ["udemy.com", "coursera.org", "freecodecamp.org", "codecademy.com", "pluralsight.com", "egghead.io"]),
  },
  {
    type: "tool",
    test: (h) =>
      hostMatches(h, [
        "excalidraw.com", "codepen.io", "codesandbox.io", "stackblitz.com",
        "canva.com", "vercel.com", "netlify.com", "cloudflare.com",
      ]),
  },
];

export function detectResourceType(url: string): ResourceType {
  let parsed: URL;
  try {
    parsed = new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`);
  } catch {
    return "other";
  }
  const hostname = parsed.hostname.toLowerCase().replace(/^www\./, "");
  const path = parsed.pathname.toLowerCase();

  for (const rule of RULES) {
    if (rule.test(hostname, path, parsed.href.toLowerCase())) {
      return rule.type;
    }
  }

  if (/\.pdf$/i.test(path)) return "article";
  if (getDomain(url).length > 0) return "website";
  return "other";
}
