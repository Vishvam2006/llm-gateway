import type { ChatCompletionRequest } from "../schemas/chat.schema.js";
import type { LLMProvider } from "./type.js";

const DEFAULT_OLLAMA_BASE_URL = "http://localhost:11434/v1";

const ollamaProvider: LLMProvider = {
  async createChatCompletion(
    payload: ChatCompletionRequest,
    signal?: AbortSignal,
  ) {
    const baseURL = process.env.OLLAMA_BASE_URL || DEFAULT_OLLAMA_BASE_URL;

    const response = await fetch(`${baseURL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...payload,
        stream: false,
      }),
      signal,
    });

    const data: unknown = await response.json();

    return {
      status: response.status,
      data,
    };
  },

  async createChatCompletionStream(
    payload: ChatCompletionRequest,
    signal?: AbortSignal,
  ) {
    const baseURL = process.env.OLLAMA_BASE_URL || DEFAULT_OLLAMA_BASE_URL;

    const response = await fetch(`${baseURL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...payload,
        stream: true,
      }),
      signal,
    });

    return {
      status: response.status,
      body: response.body,
    };
  },
};

export default ollamaProvider;
