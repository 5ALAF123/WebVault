import { NextResponse, type NextRequest } from "next/server";
import { fetchMetadata } from "@/lib/metadata/fetch-metadata";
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
    return NextResponse.json(metadata);
  } catch {
    return NextResponse.json(
      { error: "Metadata could not be retrieved." },
      { status: 502 }
    );
  }
}
