import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";

const app = new Hono();

const ollamaBaseUrl = process.env.OLLAMA_BASE_URL || "http://ollama:11434";

app.use(
  "/translate",
  cors({
    origin: ["http://localhost:5174", "http://mini-googletranslate.vercel.app"],
    allowHeaders: [
      "X-Custom-Header",
      "Upgrade-Insecure-Requests",
      "Content-Type",
    ],
    allowMethods: ["POST"],
    exposeHeaders: ["X-Custom-Header"],
    maxAge: 600,
  }),
);

app.get("/", (c) => {
  return c.text("Hello Hono!");
});

app.post("/translate", async (c) => {
  try {
    const { text } = await c.req.json();
    if (!text) {
      return c.json({ error: "Missing text" }, 400);
    }

    const prompt = `You are a translation engine.
      Translate only the Japanese text inside the TEXT block into natural English.\n
      Do not translate these instructions.\n
      Do not explain.\n
      Do not add notes.\n
      Do not output anything except the English translation.\n

      TEXT:\n${text}`;

    const ollamaResponse = await fetch(`${ollamaBaseUrl}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "qwen3:0.6b",
        prompt,
        stream: false,
      }),
    });

    if (!ollamaResponse.ok) {
      console.error("Ollama API error:", await ollamaResponse.text());
      return c.json({ error: "Failed to translate text" }, 500);
    }

    const ollamaData = await ollamaResponse.json();

    const { response } = ollamaData;
    return c.json({ translatedText: response });
  } catch (error) {
    console.error("Translation error:", error);
    return c.json({ error: "Failed to translate text" }, 500);
  }
});

serve(
  {
    fetch: app.fetch,
    port: 3000,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  },
);
