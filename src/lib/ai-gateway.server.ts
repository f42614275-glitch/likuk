import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

export function createLovableAiGatewayProvider(apiKey: string) {
  return createOpenAICompatible({
    name: "lovable-ai-gateway",
    baseURL: "https://ai.gateway.lovable.dev/v1",
    headers: { "Lovable-API-Key": apiKey },
  });
}

export function requireLovableApiKey(): string {
  const key = process.env["LOVABLE_API_KEY"];
  if (!key) throw new Error("AI is not configured yet. Missing LOVABLE_API_KEY.");
  return key;
}

/** Direct Google Gemini provider using the user's own API key (OpenAI-compatible endpoint). */
export function createGeminiProvider(apiKey: string) {
  return createOpenAICompatible({
    name: "google-gemini",
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai",
    headers: { Authorization: `Bearer ${apiKey}` },
  });
}

export function getGeminiApiKey(): string | undefined {
  return process.env["GEMINI_API_KEY"] || undefined;
}

/** Strips markdown fences and parses the model's JSON output. */
export function parseModelJson<T = unknown>(raw: string): T {
  let cleaned = raw
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
  
  const start = cleaned.search(/[[{]/);
  const end = Math.max(cleaned.lastIndexOf("}"), cleaned.lastIndexOf("]"));
  let slice = start >= 0 && end > start ? cleaned.slice(start, end + 1) : cleaned;
  
  try {
    return JSON.parse(slice) as T;
  } catch (e) {
    // Handle single quotes by replacing them with double quotes (but be careful with apostrophes)
    // This is a best-effort attempt
    slice = slice
      .replace(/'/g, '"')  // Replace all single quotes with double quotes
      .replace(/,\s*}/g, "}") // Remove trailing commas before }
      .replace(/,\s*\]/g, "]"); // Remove trailing commas before ]
    
    try {
      return JSON.parse(slice) as T;
    } catch (retryError) {
      console.error("Failed to parse JSON response:", slice);
      throw new Error(`Invalid JSON from model at position ${(e as any).message}: ${slice.substring(Math.max(0, slice.length - 200))}`);
    }
  }
}