import type { LLMProvider } from "./type.js";

import ollamaProvider from "./ollama.js";
import openAIProvider from "./openai.js";

const providers: Record<string, LLMProvider> = {
  ollama: ollamaProvider,
  openai: openAIProvider,
};

export function getProvider(): LLMProvider {
  const providerName = process.env.LLM_PROVIDER || "ollama";

  const provider = providers[providerName];

  if (!provider) {
    throw new Error(`Unsupported LLM provider: ${providerName}`);
  }

  return provider;
}
