import type { ChatCompletionRequest } from "../schemas/chat.schema.js";

export interface ProviderResponse {
  status: number;
  data: unknown;
}

export interface ProviderStreamResponse {
  status: number;
  body: ReadableStream<Uint8Array> | null;
}

export interface LLMProvider {
  createChatCompletion(
    payload: ChatCompletionRequest,
    signal?: AbortSignal,
  ): Promise<ProviderResponse>;

  createChatCompletionStream?(
    payload: ChatCompletionRequest,
    signal?: AbortSignal,
  ): Promise<ProviderStreamResponse>;
}
