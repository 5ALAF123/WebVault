import type { MetadataResult } from "@/types/database";
import { detectResourceType } from "@/lib/metadata/detect-type";
import { getDomain, normalizeUrl, prettifyUrlTitle } from "@/lib/utils";

const FETCH_TIMEOUT_MS = 8000;
const MAX_HTML_BYTES = 400_000;
const USER_AGENT =
  "Mozilla/5.0 (compatible; WebVaultBot/1.0; +https://webvault.app/bot)";

const BLOCKED_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "0.0.0.0"]);

function isBlockedHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (BLOCKED_HOSTS.has(h)) return true;
  if (h.endsWith(".localhost")) return true;
  if (/^10\./.test(h)) return true;
  if (/^192\.168\./.test(h)) return true;
  if (/^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(h)) return true;
  if (h === "169.254.169.254" || h === "metadata.google.internal") return true;
  return false;
}

function decodeEntities(input: string): string {
  return input
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&apos;/gi, "'")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&nbsp;/gi, " ")
    .replace(/&#(\d+);/g, (_, code: string) => {
      const num = parseInt(code, 10);
      return Number.isFinite(num) && num > 31 && num < 65536 ? String.fromCharCode(num) : "";
    });
}

function clean(input: string | undefined | null, max = 300): string | null {
  if (!input) return null;
  const stripped = decodeEntities(
    input.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ")
  ).trim();
  if (!stripped || stripped.length === 0) return null;
  return stripped.slice(0, max);
}

function matchMeta(html: string, patterns: RegExp[]): string | null {
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) {
      const value = clean(match[1]);
      if (value) return value;
    }
  }
  return null;
}

function resolveUrl(candidate: string, base: string): string | null {
  try {
    const resolved = new URL(decodeEntities(candidate.trim()), base);
    if (resolved.protocol !== "http:" && resolved.protocol !== "https:") return null;
    return resolved.toString();
  } catch {
    return null;
  }
}

function extractFavicon(html: string, baseUrl: string): string | null {
  const linkPatterns = [
    /<link[^>]+rel=["'][^"']*apple-touch-icon[^"']*["'][^>]*>/i,
    /<link[^>]+rel=["'][^"']*icon[^"']*["'][^>]*>/i,
  ];
  for (const pattern of linkPatterns) {
    const tag = html.match(pattern)?.[0];
    if (!tag) continue;
    const href = tag.match(/href=["']([^"']+)["']/i)?.[1];
    if (href) {
      const resolved = resolveUrl(href, baseUrl);
      if (resolved) return resolved;
    }
  }
  try {
    const fallback = new URL("/favicon.ico", baseUrl);
    return fallback.toString();
  } catch {
    return null;
  }
}

function extractThumbnail(html: string, baseUrl: string): string | null {
  const candidates = [
    /<meta[^>]+property=["']og:image:secure_url["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+name=["']twitter:image(?::src)?["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image(?::src)?["']/i,
  ];
  for (const pattern of candidates) {
    const value = html.match(pattern)?.[1];
    if (value) {
      const resolved = resolveUrl(value, baseUrl);
      if (resolved) return resolved;
    }
  }
  return null;
}

function extractTextSnippet(html: string): string | null {
  const withoutScripts = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ");
  const bodyMatch = withoutScripts.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const source = bodyMatch ? bodyMatch[1] : withoutScripts;
  const text = decodeEntities(source.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()).slice(0, 2000);
  if (text.length < 80) return null;
  return text;
}

export function fallbackMetadata(rawUrl: string): MetadataResult {
  const url = normalizeUrl(rawUrl);
  let domain = getDomain(url);
  if (!domain.includes(".")) domain = domain || "unknown";
  return {
    url,
    title: prettifyUrlTitle(url),
    description: null,
    domain,
    favicon_url: domain !== "unknown" ? `https://${domain}/favicon.ico` : null,
    thumbnail_url: null,
    resource_type: detectResourceType(url),
  };
}

export interface FetchMetadataResult extends MetadataResult {
  textSnippet: string | null;
}

export async function fetchMetadata(rawUrl: string): Promise<FetchMetadataResult> {
  const fallback = fallbackMetadata(rawUrl);

  let target: URL;
  try {
    target = new URL(fallback.url);
  } catch {
    return { ...fallback, textSnippet: null };
  }
  if (target.protocol !== "http:" && target.protocol !== "https:") {
    return { ...fallback, textSnippet: null };
  }
  if (isBlockedHost(target.hostname)) {
    return { ...fallback, textSnippet: null };
  }

  let response: Response;
  try {
    response = await fetch(target.toString(), {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      cache: "no-store",
    });
  } catch {
    return { ...fallback, textSnippet: null };
  }

  const finalUrl = response.url || target.toString();
  if (!response.ok) {
    return { ...fallback, url: finalUrl, textSnippet: null };
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("html") && !contentType.includes("xml") && contentType !== "") {
    return { ...fallback, url: finalUrl, textSnippet: null };
  }

  let html: string;
  try {
    const buffer = await response.arrayBuffer();
    const sliced = buffer.byteLength > MAX_HTML_BYTES
      ? buffer.slice(0, MAX_HTML_BYTES)
      : buffer;
    html = new TextDecoder("utf-8", { fatal: false }).decode(sliced);
  } catch {
    return { ...fallback, url: finalUrl, textSnippet: null };
  }

  if (!html || html.length < 20) {
    return { ...fallback, url: finalUrl, textSnippet: null };
  }

  const head = html.slice(0, MAX_HTML_BYTES);

  const title =
    matchMeta(head, [
      /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']*)["']/i,
      /<meta[^>]+name=["']twitter:title["'][^>]+content=["']([^"']*)["']/i,
      /<title[^>]*>([\s\S]{0,500}?)<\/title>/i,
    ]) ??
    prettifyUrlTitle(finalUrl);

  const description =
    matchMeta(head, [
      /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i,
      /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']*)["']/i,
      /<meta[^>]+name=["']twitter:description["'][^>]+content=["']([^"']*)["']/i,
    ]) ?? null;

  return {
    url: finalUrl,
    title: title.slice(0, 200),
    description: description ? description.slice(0, 400) : null,
    domain: getDomain(finalUrl),
    favicon_url: extractFavicon(head, finalUrl),
    thumbnail_url: extractThumbnail(head, finalUrl),
    resource_type: detectResourceType(finalUrl),
    textSnippet: extractTextSnippet(html),
  };
}
