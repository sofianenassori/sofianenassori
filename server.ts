import "dotenv/config";
import express from "express";
import fs from "fs";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Modality, type LiveServerMessage } from "@google/genai";
import { WebSocketServer, WebSocket } from "ws";
import { buildSosoSystemInstruction, type SupportedLang } from "./server/sosoPrompt.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_LANGS = new Set<SupportedLang>(["fr", "en", "es", "ar", "ko"]);
const ALLOWED_VOICES = new Set(["Charon", "Orus", "Fenrir", "Puck"]);

function normalizeLang(value: unknown): SupportedLang {
  if (typeof value === "string" && ALLOWED_LANGS.has(value as SupportedLang)) {
    return value as SupportedLang;
  }
  return "fr";
}

function normalizeVoice(value: unknown): string {
  if (typeof value === "string" && ALLOWED_VOICES.has(value)) {
    return value;
  }
  return "Charon";
}

// Standard Gemini client for text fallback/chat
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Dedicated v1beta Live API client (required for BidiGenerateContent / gemini-4-live)
const liveAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  // Text-based conversation endpoint using gemini-4-hydrogen
  app.post("/api/chat", async (req, res) => {
    const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    const lang = normalizeLang(req.body?.lang);
    const history = Array.isArray(req.body?.history) ? req.body.history : [];

    if (!message) {
      res.status(400).json({ error: "Message is required." });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: "GEMINI_API_KEY is not configured on the server." });
      return;
    }

    try {
      const formattedHistory = history
        .slice(-10)
        .filter(
          (item: unknown): item is { role: "user" | "assistant"; text: string } =>
            typeof item === "object" &&
            item !== null &&
            "role" in item &&
            "text" in item &&
            typeof (item as { text: unknown }).text === "string"
        )
        .map((item: { role: "user" | "assistant"; text: string }) => ({
          role: item.role === "assistant" ? "model" : "user",
          parts: [{ text: item.text }],
        }));

      const contents = [
        ...formattedHistory,
        { role: "user", parts: [{ text: message }] },
      ];

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents,
        config: {
          systemInstruction: buildSosoSystemInstruction(lang),
        },
      });

      res.json({ text: response.text ?? "" });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to generate response.";
      console.error("Chat API error:", err);
      res.status(500).json({ error: errorMessage });
    }
  });

  // Serve Vite middleware in development or built static assets in production
  if (process.env.NODE_ENV === "production") {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  const server = http.createServer(app);

  // WebSocket bridge for Gemini Live API (gemini-4-live)
  const wss = new WebSocketServer({ server, path: "/api/live" });

  wss.on("connection", async (clientWs, req) => {
    const url = new URL(req.url ?? "/api/live", `http://${req.headers.host ?? "localhost"}`);
    const lang = normalizeLang(url.searchParams.get("lang"));
    const voiceName = normalizeVoice(url.searchParams.get("voice"));

    if (!process.env.GEMINI_API_KEY) {
      clientWs.send(
        JSON.stringify({
          type: "error",
          message: "GEMINI_API_KEY is not configured on the server.",
        })
      );
      clientWs.close();
      return;
    }

    let session: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;
    let isClosing = false;

    const sendSafe = (payload: Record<string, unknown>) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    try {
      session = await liveAi.live.connect({
        model: "gemini-4-live",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName,
              },
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: buildSosoSystemInstruction(lang),
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;

            if (content?.inputTranscription?.text) {
              sendSafe({
                type: "inputTranscript",
                text: content.inputTranscription.text,
              });
            }

            if (content?.outputTranscription?.text) {
              sendSafe({
                type: "outputTranscript",
                text: content.outputTranscription.text,
              });
            }

            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                sendSafe({
                  type: "audio",
                  data: part.inlineData.data,
                });
              }
            }

            if (content?.interrupted) {
              sendSafe({ type: "interrupted" });
            }

            if (content?.turnComplete) {
              sendSafe({ type: "turnComplete" });
            }
          },
          onerror: (event: unknown) => {
            const msg =
              event instanceof Error
                ? event.message
                : typeof event === "object" && event !== null && "message" in event
                  ? String((event as { message: unknown }).message)
                  : "Live API connection error.";
            console.error("Gemini Live error:", event);
            sendSafe({ type: "error", message: msg });
          },
          onclose: () => {
            if (!isClosing) {
              sendSafe({ type: "closed" });
              if (clientWs.readyState === WebSocket.OPEN) {
                clientWs.close();
              }
            }
          },
        },
      });

      sendSafe({ type: "ready", voice: voiceName, lang });
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to connect to Gemini Live API.";
      console.error("Failed to initialize Gemini Live session:", err);
      sendSafe({ type: "error", message: errorMessage });
      clientWs.close();
      return;
    }

    clientWs.on("message", (raw) => {
      if (!session) return;
      try {
        const msg = JSON.parse(raw.toString()) as {
          type?: string;
          data?: string;
          text?: string;
          lang?: string;
        };

        if (msg.type === "audio" && typeof msg.data === "string" && msg.data.length > 0) {
          session.sendRealtimeInput({
            audio: {
              data: msg.data,
              mimeType: "audio/pcm;rate=16000",
            },
          });
        } else if (msg.type === "text" && typeof msg.text === "string" && msg.text.trim()) {
          session.sendRealtimeInput({
            text: msg.text.trim(),
          });
        } else if (msg.type === "language" && msg.lang) {
          const nextLang = normalizeLang(msg.lang);
          session.sendContextUpdate({
            systemInstruction: buildSosoSystemInstruction(nextLang),
          });
        }
      } catch (err) {
        console.error("Error forwarding WebSocket message:", err);
      }
    });

    clientWs.on("close", () => {
      isClosing = true;
      if (session) {
        try {
          session.close();
        } catch {
          // Ignore close errors if already closed
        }
      }
    });
  });

  // Confirm public/assets path exists on startup for sanity
  const pdfPath = path.resolve(
    __dirname,
    "public/assets/aistudio/CV_Sofiane_NASSORI_EN__3__c941011c.pdf"
  );
  if (!fs.existsSync(pdfPath)) {
    console.warn("CV PDF not found at expected path:", pdfPath);
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
