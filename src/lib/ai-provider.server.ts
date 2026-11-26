import { createOpenAI } from "@ai-sdk/openai";

// Direct OpenAI provider. The key comes from OPENAI_API_KEY on the server and is passed in by the
// caller; it is never sent to the browser or logged.
export function createAiProvider(apiKey: string) {
  return createOpenAI({ apiKey });
}
