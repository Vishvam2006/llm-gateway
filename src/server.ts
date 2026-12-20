import "dotenv/config";
import express from "express";
import chatRoutes from "./routes/chat.js";

const app = express();

// Parse incoming JSON requests
app.use(express.json({ limit: "1mb" }));

// Health check
app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "llm-gateway",
    timestamp: new Date().toISOString(),
  });
});

// Register API routes
app.use("/v1", chatRoutes);

// Start server
const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`LLM Gateway running on port ${PORT}`);
});
