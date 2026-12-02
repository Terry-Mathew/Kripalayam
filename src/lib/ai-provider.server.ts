import { createOpenAI } from "@ai-sdk/openai";

// WaveSpeed's OpenAI-compatible LLM endpoint. The key comes from WAVESPEED_API_KEY on the server
// and is passed in by the caller; it is never sent to the browser or logged.
export const LLM_BASE_URL = "https://llm.wavespeed.ai/v1";

export function createAiProvider(apiKey: string) {
  return createOpenAI({ apiKey, baseURL: LLM_BASE_URL });
}
