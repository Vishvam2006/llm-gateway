import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { chatCompletionSchema } from "../schemas/chat.schema.js";
import openAIProvider from "../providers/openai.js";

const router = Router();

router.post("/chat/completions", authenticate, async (req, res) => {
  // Validate incoming request
  const validation = chatCompletionSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      error: {
        message: "Invalid request body",
        type: "validation_error",
        details: validation.error.issues,
      },
    });
  }

  try {
    const result = await openAIProvider.createChatCompletion(validation.data);

    return res.status(result.status).json(result.data);
  } catch (error) {
    console.error("Provider error:", error);

    return res.status(502).json({
      error: {
        message: "Failed to communicate with LLM provider",
        type: "provider_error",
      },
    });
  }
});

export default router;
