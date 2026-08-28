import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { fetchMetadata } from "@/lib/metadata/fetch-metadata";
import { generateAIDescription } from "@/lib/ai/generate-description";
import { metadataRequestSchema } from "@/lib/validations";

export const runtime = "nodejs";

const RATE_LIMIT = new Map<string, { count: number; reset: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = RATE_LIMIT.get(ip);
  if (!entry || now > entry.reset) {
    RATE_LIMIT.set(ip, { count: 1, reset: now + 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 20;
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to fetch metadata." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = metadataRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Provide a valid http(s) URL to fetch metadata for." },
      { status: 400 }
    );
  }

  try {
    const metadata = await fetchMetadata(parsed.data.url);
    const { textSnippet, ...rest } = metadata;

    const shouldUseAI = !rest.description || rest.description.length < 80;
    if (shouldUseAI) {
      const aiResult = await generateAIDescription({
        title: rest.title,
        domain: rest.domain,
        url: rest.url,
        description: rest.description,
        textSnippet,
        resourceType: rest.resource_type,
      });
      if (aiResult?.description) {
        return NextResponse.json({
          ...rest,
          description: aiResult.description,
          suggestedTags: aiResult.tags,
          aiGenerated: true,
        });
      }
      if (aiResult?.tags?.length) {
        return NextResponse.json({ ...rest, suggestedTags: aiResult.tags, aiGenerated: true });
      }
    }

    return NextResponse.json(rest);
  } catch {
    return NextResponse.json(
      { error: "Metadata could not be retrieved." },
      { status: 502 }
    );
  }
}
