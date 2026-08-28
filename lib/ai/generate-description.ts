const AI_TIMEOUT_MS = 6000;

interface AIDescriptionInput {
  title: string;
  domain: string;
  url: string;
  description: string | null;
  textSnippet: string | null;
  resourceType: string;
}

function buildPrompt(input: AIDescriptionInput): string {
  return [
    "You are a concise web-resource describer for a personal bookmark vault.",
    "Write 1-2 neutral sentences, max 160 characters, plain text, no quotes, no hashtags, no marketing hype.",
    "Also suggest 2-4 short lowercase tags (single words, comma-separated) that categorize the page.",
    "Reply as JSON: {\"description\": \"...\", \"tags\": [\"tag1\",\"tag2\"]}",
    "Focus on what the page actually is and why someone saved it.",
    "",
    `Title: ${input.title}`,
    `Domain: ${input.domain}`,
    `URL: ${input.url}`,
    `Detected type: ${input.resourceType}`,
    `Existing description: ${input.description ?? "none"}`,
    `Page excerpt: ${input.textSnippet ? input.textSnippet.slice(0, 1200) : "none"}`,
  ].join("\n");
}

export interface AIDescriptionResult {
  description: string | null;
  tags: string[];
}

export async function generateAIDescription(input: AIDescriptionInput): Promise<AIDescriptionResult | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const prompt = buildPrompt(input);

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      signal: AbortSignal.timeout(AI_TIMEOUT_MS),
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You write short, factual descriptions and tags for saved web links. Reply as JSON only.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.6,
        max_tokens: 180,
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) return null;

    const payload = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const raw = payload.choices?.[0]?.message?.content?.trim() ?? "";
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as { description?: string; tags?: string[] };
      const description = parsed.description?.trim().slice(0, 320) ?? null;
      const tags = Array.isArray(parsed.tags)
        ? parsed.tags.map((t) => t.toLowerCase().trim().slice(0, 32)).filter(Boolean).slice(0, 4)
        : [];
      if (!description || description.length < 10) return tags.length ? { description: null, tags } : null;
      return { description, tags };
    } catch {
      const text = raw.replace(/^["']|["']$/g, "").slice(0, 320);
      return text.length >= 10 ? { description: text, tags: [] } : null;
    }
  } catch {
    return null;
  }
}

export async function generateAIDescriptionLegacy(input: AIDescriptionInput): Promise<string | null> {
  const result = await generateAIDescription(input);
  return result?.description ?? null;
}
