import type { ChatCompletionRequest } from "../schemas/chat.schema.js";
import type { LLMProvider } from "./type.js";

const openAIProvider: LLMProvider = {
  async createChatCompletion(
    payload: ChatCompletionRequest,
    signal?: AbortSignal,
  ) {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      throw new Error("OpenAI API key is not configured");
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
      signal,
    });

    const data: unknown = await response.json();
    return {
      status: response.status,
      data,
    };
  },
};

export async function createChatCompletion(
  payload: ChatCompletionRequest,
  signal?: AbortSignal,
) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("OpenAI API key is not configured");
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
    signal,
  });

  const data: unknown = await response.json();

  return {
    status: response.status,
    data,
  };
}


export default openAIProvider;