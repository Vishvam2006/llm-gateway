import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { chatCompletionSchema } from "../schemas/chat.schema.js";
import { getProvider } from "../providers/factory.js";

const router = Router();

router.post("/chat/completions", authenticate, async (req, res) => {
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
    const provider = getProvider();
    const payload = validation.data;

    // Handle streaming requests
    if (payload.stream === true) {
      if (!provider.createChatCompletionStream) {
        return res.status(501).json({
          error: {
            message: "Streaming is not supported by this provider",
            type: "unsupported_feature",
          },
        });
      }

      const controller = new AbortController();

      const onClose = () => {
        if (!res.writableEnded) {
          controller.abort();
        }
      };

      res.on("close", onClose);

      try {
        const result = await provider.createChatCompletionStream(
          payload,
          controller.signal,
        );

        if (result.status < 200 || result.status >= 300) {
          const errorBody = result.body
            ? await new Response(result.body).text()
            : "";

          return res.status(result.status).send(errorBody);
        }

        if (!result.body) {
          return res.status(502).json({
            error: {
              message: "Provider returned an empty stream",
              type: "provider_error",
            },
          });
        }

        res.status(result.status);
        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");
        res.setHeader("X-Accel-Buffering", "no");

        const reader = result.body.getReader();

        try {
          while (true) {
            const { done, value } = await reader.read();

            if (done) break;
            if (res.destroyed) break;

            const canContinue = res.write(Buffer.from(value));

            if (!canContinue) {
              await new Promise<void>((resolve) => {
                const cleanup = () => {
                  res.off("drain", onDrain);
                  res.off("close", onClose);
                };

                const onDrain = () => {
                  cleanup();
                  resolve();
                };

                const onClose = () => {
                  cleanup();
                  resolve();
                };

                res.once("drain", onDrain);
                res.once("close", onClose);
              });
            }

            if (res.destroyed) break;
          }
        } finally {
          reader.releaseLock();
        }

        if (!res.destroyed) {
          res.end();
        }

        return;
      } finally {
        res.off("close", onClose);
      }
    }

    // Handle normal non-streaming requests
    const result = await provider.createChatCompletion(payload);

    return res.status(result.status).json(result.data);
  } catch (error) {
    console.error("Provider error:", error);

    if (res.headersSent || res.destroyed) {
      return res.destroy();
    }

    return res.status(502).json({
      error: {
        message: "Failed to communicate with LLM provider",
        type: "provider_error",
      },
    });
  }
});

export default router;
