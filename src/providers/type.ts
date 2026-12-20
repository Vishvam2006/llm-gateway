import type { ChatCompletionRequest } from "../schemas/chat.schema.js";

export interface ProviderResponse {
  status: number;
  data: unknown;
}

export interface LLMProvider {
  createChatCompletion(
    payload: ChatCompletionRequest,
    signal?: AbortSignal,
  ): Promise<ProviderResponse>;
}
