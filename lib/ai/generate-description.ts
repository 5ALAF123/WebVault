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

export async function generateAIDescription(input: AIDescriptionInput): Promise<string | null> {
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
            content:
              "You write short, factual descriptions for saved web links. Reply with only the description text.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.6,
        max_tokens: 120,
      }),
    });

    if (!response.ok) return null;

    const payload = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const text = payload.choices?.[0]?.message?.content?.trim() ?? "";
    if (!text || text.length < 10) return null;
    return text.replace(/^["']|["']$/g, "").slice(0, 320);
  } catch {
    return null;
  }
}
