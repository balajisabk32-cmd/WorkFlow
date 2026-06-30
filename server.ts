import express from "express";
import path from "path";
import { createServer as createHttpServer } from "http";
import { WebSocketServer } from "ws";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, ThinkingLevel, Modality } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client lazily/safely
let ai: GoogleGenAI | null = null;
const apiKey = process.env.GEMINI_API_KEY;

if (apiKey && apiKey !== "MY_GEMINI_API_KEY" && apiKey !== "") {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("LifeSaver AI backend initialized with real Gemini API key.");
  } catch (err) {
    console.error("Failed to initialize Gemini AI Client:", err);
  }
} else {
  console.log("LifeSaver AI backend initialized in simulated mode (no valid GEMINI_API_KEY).");
}

// API Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "LifeSaver AI Engine",
    geminiConnected: !!ai
  });
});

// Original template chat endpoint (retained for compatibility)
app.post("/api/chat", async (req, res) => {
  const { userMessage } = req.body;
  
  if (!userMessage) {
    return res.status(400).json({ error: "No user message provided" });
  }

  const fallbackMessage = "Adjusting timeline parameters. I will reschedule conflicting events to maximize your focus time on the Q3 Marketing Deck.";

  if (!ai) {
    return res.json({
      text: fallbackMessage,
      simulated: true
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userMessage,
      config: {
        systemInstruction: `You are 'LifeSaver', a minimalist, quiet, professional executive assistant designed to stop users from missing deadlines.
The user's 'Q3 Marketing Deck' is due in 14 hours, but they haven't started. Your tone is highly professional, calm, concise, and structured, inspired by Stripe and Linear. 
Avoid conversational clutter, enthusiasm, or exclamation marks. Offer helpful, direct scheduling advice and adjustment summaries. Always write short, structured responses under 2-3 sentences.`,
      }
    });

    res.json({
      text: response.text || fallbackMessage,
      simulated: false
    });
  } catch (error: any) {
    console.error("Gemini API call failed:", error);
    res.json({
      text: fallbackMessage,
      simulated: true,
      error: error.message
    });
  }
});

// NEW: Rich Multi-Turn Chatbot with Optional High Thinking Mode
app.post("/api/chat/message", async (req, res) => {
  const { messages, mode } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Missing or invalid messages array" });
  }

  const isThinkingMode = mode === "thinking";
  const modelToUse = isThinkingMode ? "gemini-3.1-pro-preview" : "gemini-3.5-flash";

  // Base fallback
  const fallback = isThinkingMode
    ? "Deep analysis complete. I recommend protecting your core afternoon hours by rescheduling non-essential status syncs. This secures a 4-hour continuous focus segment."
    : "I recommend focusing on your high-priority items first. Let me know if you would like me to draft an update or adjust your calendar slots.";

  if (!ai) {
    return res.json({
      text: fallback,
      simulated: true
    });
  }

  try {
    // System instructions based on mode
    const systemInstruction = isThinkingMode
      ? `You are 'WorkFlow Deep Thinker', a productivity-focused scheduling and task intelligence assistant powered by Gemini's High Thinking Mode.
The user has complex scheduling challenges, overlapping syncs, or high workload. Analyze their messages deeply and provide extremely strategic, clear, and action-oriented solutions under 3-4 sentences. Keep the tone completely professional, objective, and calm.`
      : `You are 'WorkFlow LifeSaver', a helpful, calm, and minimalist productivity assistant. Provide quick, helpful answers in 2-3 sentences max. Maintain an elegant, objective tone without enthusiastic exclamation marks or emojis.`;

    // Map history to standard parts
    const contents = messages.map(msg => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }]
    }));

    // Build call configuration
    const config: any = {
      systemInstruction,
    };

    if (isThinkingMode) {
      config.thinkingConfig = {
        thinkingLevel: ThinkingLevel.HIGH
      };
      // For thinking mode, we strictly omit maxOutputTokens as instructed.
    }

    const response = await ai.models.generateContent({
      model: modelToUse,
      contents,
      config
    });

    res.json({
      text: response.text || fallback,
      simulated: false
    });
  } catch (error: any) {
    console.error("Chatbot Gemini API call failed:", error);
    res.json({
      text: fallback,
      simulated: true,
      error: error.message
    });
  }
});

// NEW: Smart Tasks Optimization Engine (JSON Schema Structured Response)
app.post("/api/tasks/optimize", async (req, res) => {
  const { tasks } = req.body;

  const defaultJSON = {
    recommendations: [
      "Sequence High Priority tasks first in your daily block.",
      "Reschedule low priority syncs to free up core focus times.",
      "Break down large complex items into single actionable chunks."
    ],
    priorityAdvice: "Your high-priority tasks represent significant cognitive overhead today. Delegate or schedule deep focus blocks immediately.",
    focusScore: 65
  };

  if (!ai) {
    return res.json({
      ...defaultJSON,
      simulated: true
    });
  }

  try {
    const prompt = `Review this task list and provide smart optimization advice:\n${JSON.stringify(tasks, null, 2)}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: `You are 'WorkFlow Optimizer', a smart, professional productivity auditor.
Analyze the user's task list (including completed and uncompleted tasks). Identify potential bottlenecks, and provide exactly 3 clear, highly actionable, concise focus recommendations.
Calculate an objective focusScore (0-100) based on task completeness and priority distribution.
You must return your response as a valid JSON object matching the requested schema.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of exactly 3 highly specific, clear, and actionable optimization steps."
            },
            priorityAdvice: {
              type: Type.STRING,
              description: "A professional, direct sentence summarizing how to attack high-priority bottlenecks today."
            },
            focusScore: {
              type: Type.INTEGER,
              description: "An integer from 0 to 100 indicating current daily planning efficiency."
            }
          },
          required: ["recommendations", "priorityAdvice", "focusScore"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({
      recommendations: parsed.recommendations || defaultJSON.recommendations,
      priorityAdvice: parsed.priorityAdvice || defaultJSON.priorityAdvice,
      focusScore: typeof parsed.focusScore === "number" ? parsed.focusScore : defaultJSON.focusScore,
      simulated: false
    });
  } catch (error: any) {
    console.error("Task Optimization API call failed:", error);
    res.json({
      ...defaultJSON,
      simulated: true,
      error: error.message
    });
  }
});

async function bootstrap() {
  const server = createHttpServer(app);
  
  // Set up WebSocket server for Live voice conversations
  const wss = new WebSocketServer({ noServer: true });

  server.on("upgrade", (request, socket, head) => {
    const pathname = request.url ? new URL(request.url, `http://${request.headers.host}`).pathname : "";
    if (pathname === "/api/live-voice") {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit("connection", ws, request);
      });
    } else {
      socket.destroy();
    }
  });

  wss.on("connection", async (clientWs) => {
    console.log("Client connected to Live Voice API endpoint.");

    if (ai) {
      try {
        console.log("Connecting voice session to Gemini Live API...");
        const session = await ai.live.connect({
          model: "gemini-3.1-flash-live-preview",
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
            },
            systemInstruction: "You are 'WorkFlow Voice', a direct, real-time voice assistant. Your job is to help the user schedule and manage tasks. Speak in short, conversational sentences under 15 words. Keep the tone completely helpful, calm, and professional.",
          },
          callbacks: {
            onmessage: (message) => {
              const audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
              if (audio) {
                clientWs.send(JSON.stringify({ type: "audio", audio }));
              }
              if (message.serverContent?.interrupted) {
                clientWs.send(JSON.stringify({ type: "interrupted" }));
              }
            },
            onclose: () => {
              console.log("Gemini Live session closed.");
              if (clientWs.readyState === clientWs.OPEN) {
                clientWs.send(JSON.stringify({ type: "status", text: "Session ended" }));
              }
            },
            onerror: (err) => {
              console.error("Gemini Live session error:", err);
              if (clientWs.readyState === clientWs.OPEN) {
                clientWs.send(JSON.stringify({ type: "error", message: "Live API session error" }));
              }
            }
          }
        });

        clientWs.on("message", (data) => {
          try {
            const parsed = JSON.parse(data.toString());
            if (parsed.audio) {
              session.sendRealtimeInput({
                audio: { data: parsed.audio, mimeType: "audio/pcm;rate=16000" }
              });
            }
          } catch (err) {
            console.error("Failed to parse or forward client voice input:", err);
          }
        });

        clientWs.on("close", () => {
          console.log("Client closed voice WebSocket connection.");
          try {
            session.close();
          } catch (err) {
            // ignore
          }
        });

      } catch (err: any) {
        console.error("Failed to establish Gemini Live connection:", err);
        clientWs.send(JSON.stringify({ type: "error", message: err.message || "Failed to initialize Live API" }));
      }
    } else {
      console.log("No valid GEMINI_API_KEY. Operating voice WebSocket in simulated mode.");
      
      clientWs.send(JSON.stringify({ 
        type: "status", 
        text: "Connected to WorkFlow Voice (Simulated Mode). Please add a GEMINI_API_KEY for real-time AI conversation." 
      }));

      clientWs.on("message", (data) => {
        try {
          const parsed = JSON.parse(data.toString());
          if (parsed.audio) {
            // Trigger a simulated text/status response back with some latency
            setTimeout(() => {
              if (clientWs.readyState === clientWs.OPEN) {
                clientWs.send(JSON.stringify({ 
                  type: "text", 
                  text: "Focus on task planning! (Simulated Voice feedback: Please set up a valid Gemini API key in Secrets to experience real low-latency voice.)" 
                }));
              }
            }, 1000);
          }
        } catch (e) {
          // ignore
        }
      });
    }
  });

  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server mounted as middleware.");
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log(`Serving production build from ${distPath}`);
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`LifeSaver AI listening on http://0.0.0.0:${PORT}`);
  });
}

bootstrap();
