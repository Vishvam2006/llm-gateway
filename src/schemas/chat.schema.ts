import { z } from "zod";

export const chatCompletionSchema = z
  .object({
    model: z.string().min(1),

    messages: z
      .array(
        z
          .object({
            role: z.enum(["system", "user", "assistant"]),
            content: z.string(),
          })
          .strict(),
      )
      .min(1),

    temperature: z.number().min(0).max(2).optional(),

    stream : z.boolean().optional(),
  })
  .strict();

export type ChatCompletionRequest = z.infer<typeof chatCompletionSchema>;
