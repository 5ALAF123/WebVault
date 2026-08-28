import { NextResponse, type NextRequest } from "next/server";
import { fetchMetadata } from "@/lib/metadata/fetch-metadata";
import { generateAIDescription } from "@/lib/ai/generate-description";
import { metadataRequestSchema } from "@/lib/validations";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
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
